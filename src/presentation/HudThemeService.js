const STORAGE_KEY = "tet_hud_theme";
const VALID_THEMES = ["transparent", "classic"];

/**
 * Manages persisted HUD theme selection ("transparent" | "classic") for Quest & Minimap panels.
 */
export class HudThemeService {
  /** Returns the active HUD theme ("transparent" | "classic"). */
  static getTheme() {
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (VALID_THEMES.includes(saved)) return saved;
    } catch { /* ignore storage restrictions */ }
    return "transparent";
  }

  /** Applies the selected HUD theme class to document.body immediately. */
  static applyTheme(theme = this.getTheme()) {
    if (typeof document !== "undefined") {
      document.body?.classList?.toggle("hud-theme-classic", theme === "classic");
    }
  }

  /** Persists and live-applies a new HUD theme choice. */
  static setTheme(theme) {
    if (!VALID_THEMES.includes(theme)) return;
    try { if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, theme); } catch { /* ignore */ }
    this.applyTheme(theme);
  }
}
