import { FullscreenService } from "../infrastructure/FullscreenService.js";
import { TouchCameraLookController } from "./TouchCameraLookController.js";
import { i18n } from "../infrastructure/i18n/LocalizationService.js";

/**
 * Renders and drives the Tet-themed Virtual Joystick and Mobile Action Buttons (Jump, Sprint, Overview)
 * on touch devices, while delegating touch camera orbiting to TouchCameraLookController.
 */
export class MobileControlsPresenter {
  /** Detects touch devices, mounts mobile controls DOM, and binds multi-touch listeners. */
  constructor({ application, tetHudLayer }) {
    this.application = application;
    this.tetHudLayer = tetHudLayer;
    this.joyTouchId = null; this.sprintTouchId = null; this.sprintHeld = false; this.overviewActive = false; this.joyMaxR = 44;

    this.bindInteractPromptTap();
    if (!FullscreenService.isTouchDevice()) return;
    document.body.classList.add("is-mobile-touch");
    this.mountControls();
    this.bindJoystick();
    this.bindActionButtons();
    new TouchCameraLookController(application, (id) => id === this.joyTouchId || id === this.sprintTouchId);
  }

  /** Makes the [F] interact prompt pill directly tappable on touch screens and desktop. */
  bindInteractPromptTap() {
    const promptEl = document.getElementById("interact-prompt");
    if (!promptEl) return;
    promptEl.style.pointerEvents = "auto"; promptEl.style.cursor = "pointer";
    promptEl.addEventListener("click", () => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "f", bubbles: true }));
    });
  }

  /** Creates the AI-illustrated Tet virtual joystick and diagonal thumb-arc action buttons. */
  mountControls() {
    const wrap = document.createElement("div");
    wrap.id = "mobile-controls-layer"; wrap.className = "mobile-controls-layer";
    wrap.innerHTML = `
      <div id="mobile-joystick-base" class="mobile-joystick-base">
        <img class="mobile-joy-art" src="/images/ui/mobile-joystick-base.png" alt="" draggable="false" />
        <div id="mobile-joystick-knob" class="mobile-joystick-knob">
          <img class="mobile-knob-art" src="/images/ui/mobile-joystick-knob.png" alt="" draggable="false" />
        </div>
      </div>
      <div class="mobile-action-arc">
        <button type="button" id="mobile-overview-btn" class="mobile-act-btn arc-overview" aria-label="Overview">
          <img src="/images/ui/mobile-btn-overview.png" alt="" draggable="false" />
          <span>${i18n.pick("Toàn cảnh", "Map")}</span>
        </button>
        <button type="button" id="mobile-sprint-btn" class="mobile-act-btn arc-sprint" aria-label="Sprint">
          <img src="/images/ui/mobile-btn-sprint.png" alt="" draggable="false" />
          <span>${i18n.pick("Chạy", "Run")}</span>
        </button>
        <button type="button" id="mobile-jump-btn" class="mobile-act-btn arc-jump" aria-label="Jump">
          <img src="/images/ui/mobile-btn-jump.png" alt="" draggable="false" />
          <span>${i18n.pick("Nhảy", "Jump")}</span>
        </button>
      </div>
    `;
    (this.tetHudLayer || document.body).appendChild(wrap);
    this.joyBase = document.getElementById("mobile-joystick-base");
    this.joyKnob = document.getElementById("mobile-joystick-knob");
    this.sprintBtn = document.getElementById("mobile-sprint-btn");
    this.overviewBtn = document.getElementById("mobile-overview-btn");
    this.jumpBtn = document.getElementById("mobile-jump-btn");
  }

  /** Tracks left-thumb joystick drags and forwards smooth analog axes to PlayerInputHandler. */
  bindJoystick() {
    const updateStick = (touch) => {
      const rect = this.joyBase.getBoundingClientRect();
      const dx = touch.clientX - (rect.left + rect.width / 2), dy = touch.clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy), clamped = Math.min(this.joyMaxR, dist);
      const nx = dist > 0.01 ? (dx / dist) * (clamped / this.joyMaxR) : 0;
      const ny = dist > 0.01 ? (dy / dist) * (clamped / this.joyMaxR) : 0;
      this.joyKnob.style.transform = `translate(${nx * this.joyMaxR}px, ${ny * this.joyMaxR}px)`;
      this.application?.playerController?.input?.setVirtualAxes(-ny, nx, this.sprintHeld);
    };
    this.joyBase.addEventListener("touchstart", (e) => {
      if (this.joyTouchId !== null) return;
      const t = e.changedTouches[0]; this.joyTouchId = t.identifier;
      this.joyBase.classList.add("active"); updateStick(t); e.preventDefault();
    }, { passive: false });
    window.addEventListener("touchmove", (e) => {
      for (const t of e.changedTouches) if (t.identifier === this.joyTouchId) { updateStick(t); return; }
    }, { passive: true });
    const endJoy = (e) => {
      for (const t of e.changedTouches) if (t.identifier === this.joyTouchId) {
        this.joyTouchId = null; this.joyBase.classList.remove("active");
        this.joyKnob.style.transform = "translate(0px, 0px)";
        this.application?.playerController?.input?.setVirtualAxes(0, 0, false);
      }
    };
    window.addEventListener("touchend", endJoy); window.addEventListener("touchcancel", endJoy);
  }

  /** Wires multi-touch hold-to-sprint (works simultaneously with joystick), Jump, and Overview. */
  bindActionButtons() {
    const setSprint = (active) => {
      this.sprintHeld = active;
      this.sprintBtn?.classList.toggle("active", active);
      const inp = this.application?.playerController?.input;
      if (inp) inp.virtualAxes.isSprinting = active;
    };
    this.sprintBtn?.addEventListener("touchstart", (e) => {
      e.preventDefault(); e.stopPropagation();
      if (this.sprintTouchId === null && e.changedTouches.length) this.sprintTouchId = e.changedTouches[0].identifier;
      setSprint(true);
    }, { passive: false });
    const endSprint = (e) => {
      for (const t of e.changedTouches) if (t.identifier === this.sprintTouchId) { this.sprintTouchId = null; setSprint(false); }
    };
    window.addEventListener("touchend", endSprint);
    window.addEventListener("touchcancel", endSprint);
    this.sprintBtn?.addEventListener("mousedown", () => setSprint(true));
    window.addEventListener("mouseup", () => { if (this.sprintHeld && this.sprintTouchId === null) setSprint(false); });

    this.jumpBtn?.addEventListener("touchstart", (e) => { e.preventDefault(); e.stopPropagation(); this.application?.playerController?.handleJumpInput(); }, { passive: false });
    this.overviewBtn?.addEventListener("click", () => {
      this.overviewActive = !this.overviewActive; this.overviewBtn.classList.toggle("active", this.overviewActive);
      this.application?.playerController?.cameraRig?.setOverviewHold(this.overviewActive);
    });
    // Enable instant multi-touch tap on ALL HUD buttons even while left thumb is holding the joystick
    const multiTouchIds = [
      "mobile-overview-btn", "quest-toggle-button", "collapse-minimap-button",
      "overview-button", "atmosphere-toggle-button", "hud-bag-btn",
      "hud-quest-btn", "hud-settings-btn", "hud-menu-btn", "door-prompt-button", "interact-prompt",
    ];
    for (const id of multiTouchIds) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.addEventListener("touchstart", (e) => { e.preventDefault(); e.stopPropagation(); el.click(); }, { passive: false });
    }
  }
}
