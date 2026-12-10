/**
 * Sleek floating HUD pill & cinematic letterbox/subtitle presenter for in-world 3D activities.
 */
export class Day22MiniGamePresenter {
  /** Binds the floating progress pill and reuses the cinematic intro letterbox/subtitle overlay. */
  constructor() {
    this.modal = document.getElementById("minigame-modal");
    this.card = document.getElementById("minigame-card");
    this.introOverlay = document.getElementById("intro-overlay");
    this.titleScreen = document.getElementById("intro-title-screen");
    this.skipBtn = document.getElementById("skip-intro-button");
    this.musicToast = document.getElementById("music-toast");
    this.subtitleEl = document.getElementById("intro-subtitle");
    this.fadeEl = document.getElementById("intro-fade");
    this.questPanel = document.getElementById("quest-panel");
    this.minimapPanel = document.getElementById("minimap-panel");
    this.tetHudLayer = document.getElementById("tet-hud-layer");
  }

  /** Shows or updates the top-center 3D activity progress pill and optional tappable action button. */
  show(label, progressPercent = 0, actionBtn = null) {
    if (!this.modal || !this.card) return;
    this.modal.classList.remove("hidden");
    document.body?.classList?.add("has-minigame-hud");
    this.card.classList.toggle("has-action", Boolean(actionBtn?.label));
    const btnHtml = actionBtn?.label ? `<button type="button" id="minigame-action-btn" class="minigame-action-btn">${actionBtn.label}</button>` : "";
    this.card.innerHTML = `
      <span class="activity-label">${label}</span>
      <div class="minigame-progress-track"><div class="minigame-progress-fill" style="width:${Math.min(100, Math.max(0, progressPercent))}%"></div></div>
      ${btnHtml}
    `;
    if (actionBtn?.onClick) {
      const btn = document.getElementById("minigame-action-btn");
      btn?.addEventListener("touchstart", (e) => { e.preventDefault(); e.stopPropagation(); actionBtn.onClick(); }, { passive: false });
      btn?.addEventListener("click", (e) => { e.stopPropagation(); actionBtn.onClick(); });
    }
  }

  /** Hides the floating activity progress pill. */
  hide() {
    this.modal?.classList.add("hidden");
    document.body?.classList?.remove("has-minigame-hud");
    this.card?.classList?.remove("has-action");
  }

  /** Toggles cinema letterbox bars & hides HUD panels during self-playing 3D story cutscenes. */
  setCinematicMode(enabled) {
    if (!this.introOverlay) return;
    this.titleScreen?.classList.add("hidden");
    if (this.skipBtn) this.skipBtn.style.display = enabled ? "none" : "";
    this.musicToast?.classList.add("hidden");
    if (this.fadeEl) this.fadeEl.style.opacity = "0";
    this.introOverlay.classList.toggle("hidden", !enabled);
    if (this.questPanel) this.questPanel.classList.toggle("hidden", enabled);
    if (this.minimapPanel) this.minimapPanel.style.display = enabled ? "none" : "flex";
    if (this.tetHudLayer) this.tetHudLayer.classList.toggle("hidden", enabled);
  }

  /** Sets subtitle text at the bottom without forcing cinema letterbox bars during gameplay. */
  setSubtitle(text) {
    if (!this.subtitleEl) return;
    if (text && this.introOverlay?.classList.contains("hidden")) {
      this.titleScreen?.classList.add("hidden");
      this.musicToast?.classList.add("hidden");
      if (this.fadeEl) this.fadeEl.style.opacity = "0";
      if (this.skipBtn) this.skipBtn.style.display = "none";
      this.introOverlay.classList.remove("hidden");
    } else if (!text && this.minimapPanel?.style.display !== "none") {
      this.introOverlay?.classList.add("hidden");
    }
    this.subtitleEl.textContent = text || "";
  }

  /** Controls smooth fade-to-black curtain opacity (0 to 1) for 3D cutscenes. */
  setFade(opacity) { if (this.fadeEl) this.fadeEl.style.opacity = String(opacity); }
}
