import { TetBagDrawerRenderer } from "./TetBagDrawerRenderer.js";
import { TetSettingsDrawerRenderer } from "./TetSettingsDrawerRenderer.js";
import { HudThemeService } from "./HudThemeService.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";

/**
 * Controls the Vietnamese Tet bottom HUD bar (Bag, Quest Toggle, Audio/HUD Settings, Overview).
 */
export class TetHudBarPresenter {
  /** Binds bottom HUD bar controls, applies persisted HUD theme, and wires drawer panels. */
  constructor({ villageMusic, application, fpsMonitor = null }) {
    this.layer = document.getElementById("tet-hud-layer");
    this.drawer = document.getElementById("tet-quick-drawer");
    this.villageMusic = villageMusic;
    this.application = application;
    this.fpsMonitor = fpsMonitor;
    this.activeDrawer = null;
    HudThemeService.applyTheme();
    this.bindEvents();
  }

  /** Shows or hides the Tet HUD layer (hidden during intro & cinematic cutscenes). */
  setVisible(isVisible) {
    this.layer?.classList.toggle("hidden", !isVisible);
    if (!isVisible) this.closeDrawer();
  }

  /** Wires click handlers for Bag, Quest Toggle, Settings, and Overview circle buttons. */
  bindEvents() {
    document.getElementById("hud-bag-btn")?.addEventListener("click", () => this.toggleDrawer("bag"));
    document.getElementById("hud-quest-btn")?.addEventListener("click", () => { tetSfx.play("ui_drawer"); document.getElementById("quest-panel")?.classList.toggle("collapsed"); });
    document.getElementById("hud-settings-btn")?.addEventListener("click", () => this.toggleDrawer("settings"));
    document.getElementById("hud-menu-btn")?.addEventListener("click", () => { tetSfx.play("overview_whoosh"); this.closeDrawer(); this.application?.focusOverview(); });
  }

  /** Opens or closes the floating parchment drawer for Bag or Audio/HUD Settings. */
  toggleDrawer(kind) {
    tetSfx.play("ui_drawer");
    if (this.activeDrawer === kind) { this.closeDrawer(); return; }
    this.activeDrawer = kind;
    if (!this.drawer) return;
    this.drawer.classList.remove("hidden"); document.body?.classList?.add("has-drawer-open");
    if (kind === "bag") this.renderBag();
    else if (kind === "settings") this.renderSettings();
  }

  /** Hides the active quick drawer panel. */
  closeDrawer() {
    this.activeDrawer = null;
    this.drawer?.classList.add("hidden"); document.body?.classList?.remove("has-drawer-open");
  }

  /** Renders keepsakes, Day 23 photo album, and Firework Currency Shop inside the quick drawer. */
  renderBag() {
    TetBagDrawerRenderer.render(this.drawer, () => this.closeDrawer(), () => this.renderBag(), {
      isNight: Boolean(this.application?.isNightMode),
      onToggleNight: () => { tetSfx.play("ui_choice"); this.application?.toggleAtmosphere(); },
      onUseFirework: (id) => {
        const res = this.application?.startFireworkShow(id);
        if (res?.ok) { this.closeDrawer(); return; }
        const warn = document.getElementById("fw-warn-msg");
        if (warn) { warn.textContent = res?.reason || ""; warn.classList.remove("hidden"); }
      },
    });
  }

  /** Renders Audio, Language, Graphics Quality, HUD Style, Fullscreen, and FPS Limit settings. */
  renderSettings() {
    TetSettingsDrawerRenderer.render(this.drawer, {
      villageMusic: this.villageMusic, fpsMonitor: this.fpsMonitor,
      graphicsQuality: this.application?.graphicsQuality,
      onClose: () => this.closeDrawer(), onRerender: () => this.renderSettings(),
    });
  }
}
