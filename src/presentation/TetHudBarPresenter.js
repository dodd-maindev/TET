import { i18n } from "../infrastructure/i18n/LocalizationService.js";
import { FullscreenService } from "../infrastructure/FullscreenService.js";
import { TetBagDrawerRenderer } from "./TetBagDrawerRenderer.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";

/**
 * Controls the Vietnamese Tet bottom HUD bar (Bag, Quest Toggle, Audio/Language Settings, Overview).
 */
export class TetHudBarPresenter {
  /** Binds bottom HUD bar controls and quick drawer panel to gameplay systems. */
  constructor({ villageMusic, application, fpsMonitor = null }) {
    this.layer = document.getElementById("tet-hud-layer");
    this.drawer = document.getElementById("tet-quick-drawer");
    this.villageMusic = villageMusic;
    this.application = application;
    this.fpsMonitor = fpsMonitor;
    this.activeDrawer = null;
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

  /** Opens or closes the floating parchment drawer for Bag or Audio Settings. */
  toggleDrawer(kind) {
    tetSfx.play("ui_drawer");
    if (this.activeDrawer === kind) { this.closeDrawer(); return; }
    this.activeDrawer = kind;
    if (!this.drawer) return;
    this.drawer.classList.remove("hidden");
    if (kind === "bag") this.renderBag();
    else if (kind === "settings") this.renderSettings();
  }

  /** Hides the active quick drawer panel. */
  closeDrawer() {
    this.activeDrawer = null;
    this.drawer?.classList.add("hidden");
  }

  /** Renders keepsakes, Day 23 photo album, and Firework Currency Shop inside the quick drawer. */
  renderBag() {
    TetBagDrawerRenderer.render(this.drawer, () => this.closeDrawer(), () => this.renderBag());
  }

  /** Renders live music/SFX volume sliders, fullscreen toggle, and VI/EN language settings. */
  renderSettings() {
    const vol = Math.round((this.villageMusic?.targetVolume ?? this.villageMusic?.audio?.volume ?? 0.5) * 100);
    const sfxVol = Math.round(tetSfx.getMasterVolume() * 100);
    this.drawer.innerHTML = `
      <div class="tet-drawer-title"><span>⚙️ ${i18n.t("hud.settingsTitle")}</span><button class="tet-drawer-close" id="drawer-x">✕</button></div>
      <div class="tet-vol-row"><span>🌐 ${i18n.t("hud.lang")}</span>
        <div class="lang-switch-bar" style="margin:0;">
          <button type="button" class="lang-pill ${!i18n.isEn() ? "active" : ""}" id="set-lang-vi">Tiếng Việt</button>
          <button type="button" class="lang-pill ${i18n.isEn() ? "active" : ""}" id="set-lang-en">English</button>
        </div>
      </div>
      <div class="tet-vol-row"><span>🎵 ${i18n.t("hud.bgm")}</span><input id="bgm-vol-slider" type="range" min="0" max="100" value="${vol}" /><span id="bgm-vol-val">${vol}%</span></div>
      <div class="tet-vol-row"><span>🔊 ${i18n.t("hud.sfx")}</span><input id="sfx-vol-slider" type="range" min="0" max="100" value="${sfxVol}" /><span id="sfx-vol-val">${sfxVol}%</span></div>
      <div class="tet-vol-row"><span>⛶ ${i18n.pick("Toàn màn hình", "Fullscreen")}</span><button type="button" class="lang-pill active" id="set-fullscreen-btn">${FullscreenService.isFullscreen() ? i18n.pick("Thoát", "Exit") : i18n.pick("Mở toàn màn hình", "Enter Fullscreen")}</button></div>
      <div class="tet-vol-row"><span>📊 FPS</span><button type="button" class="lang-pill ${this.fpsMonitor?.isEnabled() ? "active" : ""}" id="set-fps-btn">${this.fpsMonitor?.isEnabled() ? i18n.pick("Đang bật", "On") : i18n.pick("Đang tắt", "Off")}</button></div>
      <div style="font-size:11.5px;color:#7c2d12;">${i18n.t("hud.tip")}</div>`;
    document.getElementById("drawer-x")?.addEventListener("click", () => { tetSfx.play("ui_click"); this.closeDrawer(); });
    document.getElementById("set-lang-vi")?.addEventListener("click", () => { tetSfx.play("ui_choice"); i18n.setLang("vi"); this.renderSettings(); });
    document.getElementById("set-lang-en")?.addEventListener("click", () => { tetSfx.play("ui_choice"); i18n.setLang("en"); this.renderSettings(); });
    document.getElementById("set-fullscreen-btn")?.addEventListener("click", async () => { tetSfx.play("ui_click"); await FullscreenService.toggleFullscreen(); this.renderSettings(); });
    document.getElementById("set-fps-btn")?.addEventListener("click", () => { tetSfx.play("ui_click"); this.fpsMonitor?.setEnabled(!this.fpsMonitor.isEnabled()); this.renderSettings(); });
    document.getElementById("bgm-vol-slider")?.addEventListener("input", (e) => { const v = Number(e.target.value), el = document.getElementById("bgm-vol-val"); if (el) el.textContent = `${v}%`; if (this.villageMusic?.setVolume) this.villageMusic.setVolume(v / 100); else if (this.villageMusic?.audio) this.villageMusic.audio.volume = v / 100; });
    document.getElementById("sfx-vol-slider")?.addEventListener("input", (e) => { const v = Number(e.target.value), el = document.getElementById("sfx-vol-val"); if (el) el.textContent = `${v}%`; tetSfx.setMasterVolume(v / 100); });
    document.getElementById("sfx-vol-slider")?.addEventListener("change", () => tetSfx.play("ui_choice"));
  }
}
