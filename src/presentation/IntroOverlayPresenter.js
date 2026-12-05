/**
 * Manages the cinematic intro overlay: title card, letterbox bars, subtitles, music toast, and fade.
 */
export class IntroOverlayPresenter {
  /** Binds DOM elements for the intro overlay and main HUD minimap. */
  constructor() {
    this.overlay = document.getElementById("intro-overlay");
    this.titleScreen = document.getElementById("intro-title-screen");
    this.startBtn = document.getElementById("start-intro-button");
    this.nameInput = document.getElementById("player-name-input");
    this.skipBtn = document.getElementById("skip-intro-button");
    this.debugVillageBtn = document.getElementById("debug-village-button");
    this.subtitleEl = document.getElementById("intro-subtitle");
    this.musicToast = document.getElementById("music-toast");
    this.fadeEl = document.getElementById("intro-fade");
    this.minimapPanel = document.getElementById("minimap-panel");
    this.questPanel = document.getElementById("quest-panel");
  }

  /** Connects Start, Enter-key, Skip, and Debug Direct Village callbacks and restores saved player name. */
  bindEvents(onStart, onSkip, onDebugVillage) {
    this.minimapPanel.style.display = "none";
    const saved = localStorage.getItem("tet_player_name");
    if (saved && this.nameInput) this.nameInput.value = saved;
    const submitStart = () => { this.persistPlayerName(); onStart(this.getPlayerName()); };
    this.startBtn.addEventListener("click", submitStart);
    this.nameInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") submitStart(); });
    this.skipBtn.addEventListener("click", () => { this.persistPlayerName(); onSkip(this.getPlayerName()); });
    this.debugVillageBtn?.addEventListener("click", () => { this.persistPlayerName(); onDebugVillage?.(this.getPlayerName()); });
  }

  /** Returns the trimmed player name or a warm default Vietnamese name. */
  getPlayerName() { return (this.nameInput?.value || "").trim() || "Người Con Xa Quê"; }

  /** Saves the entered player name to localStorage for future sessions. */
  persistPlayerName() {
    const val = (this.nameInput?.value || "").trim();
    if (val) localStorage.setItem("tet_player_name", val);
  }

  /** Hides the opening title card once the user starts the cutscene. */
  hideTitleScreen() { this.titleScreen.classList.add("hidden"); }

  /** Updates the cinematic subtitle text. */
  setSubtitle(text) { this.subtitleEl.textContent = text; }

  /** Shows the mini music-playing indicator when "Đi Để Trở Về" starts. */
  showMusicToast() { this.musicToast.classList.remove("hidden"); }

  /** Controls the dark transition curtain opacity (0 to 1). */
  setFadeOpacity(opacity) { this.fadeEl.style.opacity = String(opacity); }

  /** Hides all intro UI elements and reveals the Tet Village minimap & quest HUD. */
  hideAll() {
    this.overlay.classList.add("hidden");
    this.minimapPanel.style.display = "flex";
    this.questPanel?.classList.remove("hidden");
  }
}
