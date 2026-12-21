import { i18n } from "../infrastructure/i18n/LocalizationService.js";

/**
 * Builds virtual touch UI markup and wires debounced [F]/[Q], [E] door, and HUD multi-touch taps.
 */
export class MobileTouchActionHelper {
  /** Builds the AI-illustrated Tet virtual joystick and 3 thumb-arc action buttons HTML. */
  static buildControlsMarkup() {
    return `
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
      </div>`;
  }

  /** Binds instant debounced tap/click handling to #interact-prompt reading its live badge key. */
  static bindInteractPromptTap() {
    const promptEl = document.getElementById("interact-prompt");
    if (!promptEl) return;
    promptEl.style.pointerEvents = "auto"; promptEl.style.cursor = "pointer";
    let lastFire = 0;
    const triggerPrompt = (e) => {
      e?.preventDefault?.(); e?.stopPropagation?.();
      const now = Date.now();
      if (now - lastFire < 220) return;
      lastFire = now;
      const badge = promptEl.querySelector(".interact-key")?.textContent?.trim()?.toLowerCase();
      const key = badge === "h" ? "h" : badge === "q" ? "q" : "f";
      window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    };
    promptEl.addEventListener("touchstart", triggerPrompt, { passive: false });
    promptEl.addEventListener("click", triggerPrompt);
  }

  /** Enables instant multi-touch tap on HUD & doorway buttons even while holding the joystick. */
  static bindMultiTouchHudButtons() {
    const doorBtn = document.getElementById("door-prompt-button");
    if (doorBtn) {
      let lastDoorTap = 0;
      doorBtn.addEventListener("touchstart", (e) => {
        e.preventDefault(); e.stopPropagation();
        const now = Date.now();
        if (now - lastDoorTap < 220) return;
        lastDoorTap = now; doorBtn.click();
      }, { passive: false });
    }
    const hudIds = [
      "mobile-overview-btn", "quest-toggle-button", "collapse-minimap-button",
      "overview-button", "atmosphere-toggle-button", "hud-bag-btn",
      "hud-quest-btn", "hud-settings-btn", "hud-menu-btn",
    ];
    for (const id of hudIds) {
      const el = document.getElementById(id);
      if (el) el.addEventListener("touchstart", (e) => { e.preventDefault(); e.stopPropagation(); el.click(); }, { passive: false });
    }
  }
}
