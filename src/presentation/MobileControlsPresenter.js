import { FullscreenService } from "../infrastructure/FullscreenService.js";
import { TouchCameraLookController } from "./TouchCameraLookController.js";
import { MobileTouchActionHelper } from "./MobileTouchActionHelper.js";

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

    MobileTouchActionHelper.bindInteractPromptTap();
    if (!FullscreenService.isTouchDevice()) return;
    document.body.classList.add("is-mobile-touch");
    this.mountControls();
    this.bindJoystick();
    this.bindActionButtons();
    new TouchCameraLookController(application, (id) => id === this.joyTouchId || id === this.sprintTouchId);
  }

  /** Creates the AI-illustrated Tet virtual joystick and diagonal thumb-arc action buttons. */
  mountControls() {
    const wrap = document.createElement("div");
    wrap.id = "mobile-controls-layer"; wrap.className = "mobile-controls-layer";
    wrap.innerHTML = MobileTouchActionHelper.buildControlsMarkup();
    (this.tetHudLayer || document.body).appendChild(wrap);
    this.joyBase = document.getElementById("mobile-joystick-base");
    this.joyKnob = document.getElementById("mobile-joystick-knob");
    this.sprintBtn = document.getElementById("mobile-sprint-btn");
    this.overviewBtn = document.getElementById("mobile-overview-btn");
    this.jumpBtn = document.getElementById("mobile-jump-btn");
  }

  /** Tracks left-thumb joystick drags and forwards smooth analog axes to PlayerInputHandler. */
  bindJoystick() {
    const setJoyCenter = () => {
      const rect = this.joyBase.getBoundingClientRect();
      this.joyCx = rect.left + rect.width / 2; this.joyCy = rect.top + rect.height / 2;
    };
    const updateStick = (touch) => {
      const dx = touch.clientX - this.joyCx, dy = touch.clientY - this.joyCy;
      const dist = Math.hypot(dx, dy), clamped = Math.min(this.joyMaxR, dist);
      const nx = dist > 0.01 ? (dx / dist) * (clamped / this.joyMaxR) : 0;
      const ny = dist > 0.01 ? (dy / dist) * (clamped / this.joyMaxR) : 0;
      this.joyKnob.style.transform = `translate3d(${nx * this.joyMaxR}px, ${ny * this.joyMaxR}px, 0)`;
      this.application?.playerController?.input?.setVirtualAxes(-ny, nx, this.sprintHeld);
    };
    const hasTouch = (list, id) => id !== null && [...list].some((t) => t.identifier === id);
    this.joyBase.addEventListener("touchstart", (e) => {
      if (this.joyTouchId !== null && !hasTouch(e.touches, this.joyTouchId)) this.joyTouchId = null;
      if (this.joyTouchId !== null) return;
      const t = e.changedTouches[0]; this.joyTouchId = t.identifier;
      setJoyCenter(); this.joyBase.classList.add("active"); updateStick(t); e.preventDefault();
    }, { passive: false });
    window.addEventListener("touchmove", (e) => {
      for (const t of e.changedTouches) if (t.identifier === this.joyTouchId) { updateStick(t); return; }
    }, { passive: true });
    const endJoy = (e) => {
      if (this.joyTouchId === null) return;
      if (hasTouch(e.changedTouches, this.joyTouchId) || !hasTouch(e.touches, this.joyTouchId) || e.touches.length === 0) {
        this.joyTouchId = null; this.joyBase.classList.remove("active");
        this.joyKnob.style.transform = "translate3d(0px, 0px, 0)";
        this.application?.playerController?.input?.setVirtualAxes(0, 0, false);
      }
    };
    window.addEventListener("touchend", endJoy); window.addEventListener("touchcancel", endJoy);
  }

  /** Wires multi-touch hold-to-sprint (works simultaneously with joystick), Jump, and Overview. */
  bindActionButtons() {
    const hasTouch = (list, id) => id !== null && [...list].some((t) => t.identifier === id);
    const setSprint = (active) => {
      this.sprintHeld = active; this.sprintBtn?.classList.toggle("active", active);
      const inp = this.application?.playerController?.input;
      if (inp) inp.virtualAxes.isSprinting = active;
    };
    this.sprintBtn?.addEventListener("touchstart", (e) => {
      e.preventDefault(); e.stopPropagation();
      if (this.sprintTouchId !== null && !hasTouch(e.touches, this.sprintTouchId)) this.sprintTouchId = null;
      if (this.sprintTouchId === null && e.changedTouches.length) this.sprintTouchId = e.changedTouches[0].identifier;
      setSprint(true);
    }, { passive: false });
    const endSprint = (e) => { if (this.sprintTouchId !== null && (hasTouch(e.changedTouches, this.sprintTouchId) || !hasTouch(e.touches, this.sprintTouchId) || e.touches.length === 0)) { this.sprintTouchId = null; setSprint(false); } };
    window.addEventListener("touchend", endSprint); window.addEventListener("touchcancel", endSprint);
    this.sprintBtn?.addEventListener("mousedown", () => setSprint(true));
    window.addEventListener("mouseup", () => { if (this.sprintHeld && this.sprintTouchId === null) setSprint(false); });
    this.jumpBtn?.addEventListener("touchstart", (e) => { e.preventDefault(); e.stopPropagation(); this.application?.playerController?.handleJumpInput(); }, { passive: false });
    this.overviewBtn?.addEventListener("click", () => {
      this.overviewActive = !this.overviewActive; this.overviewBtn.classList.toggle("active", this.overviewActive);
      this.application?.playerController?.cameraRig?.setOverviewHold(this.overviewActive);
    });
    MobileTouchActionHelper.bindMultiTouchHudButtons();
  }
}
