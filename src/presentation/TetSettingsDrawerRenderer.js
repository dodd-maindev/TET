import { i18n } from "../infrastructure/i18n/LocalizationService.js";
import { FullscreenService } from "../infrastructure/FullscreenService.js";
import { HudThemeService } from "./HudThemeService.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";
import { ThirdPersonCameraFeelHelper } from "../application/ThirdPersonCameraFeelHelper.js";
import { GraphicsQualityConfig } from "../domain/GraphicsQualityConfig.js";

/** Renders bilingual Audio, Language, Graphics Quality, HUD Theme, Fullscreen, and FPS settings. */
export class TetSettingsDrawerRenderer {
  /** Populates Settings drawer DOM and attaches live control event listeners. */
  static render(drawer, { villageMusic, fpsMonitor, graphicsQuality, onClose, onRerender }) {
    if (!drawer) return;
    const vol = Math.round((villageMusic?.targetVolume ?? villageMusic?.audio?.volume ?? 0.5) * 100);
    const sfxVol = Math.round(tetSfx.getMasterVolume() * 100);
    const sensPct = Math.round(ThirdPersonCameraFeelHelper.getSensitivity() * 100);
    const curCap = fpsMonitor?.getFpsCap?.() ?? 0;
    const curTheme = HudThemeService.getTheme();
    const curQ = graphicsQuality?.getMode?.() || "auto";
    const resolvedQ = graphicsQuality?.getResolvedTier?.() || "medium";
    const tierNames = { low: i18n.t("hud.qLow"), medium: i18n.t("hud.qMed"), high: i18n.t("hud.qHigh") };
    const qButtons = [["auto", i18n.t("hud.qAuto")], ["low", tierNames.low], ["medium", tierNames.medium], ["high", tierNames.high]];
    const caps = [[30, "30"], [60, "60"], [90, "90"], [120, "120"], [0, i18n.pick("Không giới hạn", "Unlimited")]];
    const themes = [["transparent", i18n.pick("Trong suốt", "Transparent")], ["classic", i18n.pick("Cổ điển", "Classic")]];
    const gpuName = GraphicsQualityConfig.getGpuRendererName(graphicsQuality?.env?.renderer);
    const gpuTag = gpuName ? ` · GPU: ${gpuName}` : "";
    const qNote = curQ === "auto" ? i18n.pick(`Đang tự chọn: ${tierNames[resolvedQ]}`, `Auto active: ${tierNames[resolvedQ]}`)
      : curQ === "low" ? i18n.pick("Tắt bóng đổ · Giảm cỏ & tầm nhìn cho máy yếu", "No shadows · Lighter grass for max FPS")
        : curQ === "high" ? i18n.pick("Bóng mềm theo nhân vật · Hậu kỳ điện ảnh · 2.0x nét", "Dynamic soft shadows · Post-FX · Sharp HiDPI")
          : i18n.pick("Cân bằng sắc nét · Bóng tĩnh chuẩn 2048px", "Crisp balanced preset · Standard 2048px shadows");

    drawer.innerHTML = `
      <div class="tet-drawer-title"><span>⚙️ ${i18n.t("hud.settingsTitle")}</span><button class="tet-drawer-close" id="drawer-x">✕</button></div>
      <div class="tet-vol-row"><span>🌐 ${i18n.t("hud.lang")}</span>
        <div class="lang-switch-bar" style="margin:0;">
          <button type="button" class="lang-pill ${!i18n.isEn() ? "active" : ""}" id="set-lang-vi">Tiếng Việt</button>
          <button type="button" class="lang-pill ${i18n.isEn() ? "active" : ""}" id="set-lang-en">English</button>
        </div>
      </div>
      <div class="tet-vol-row"><span>🎵 ${i18n.t("hud.bgm")}</span><input id="bgm-vol-slider" type="range" min="0" max="100" value="${vol}" /><span id="bgm-vol-val">${vol}%</span></div>
      <div class="tet-vol-row"><span>🔊 ${i18n.t("hud.sfx")}</span><input id="sfx-vol-slider" type="range" min="0" max="100" value="${sfxVol}" /><span id="sfx-vol-val">${sfxVol}%</span></div>
      <div class="tet-vol-row"><span>🖱️ ${i18n.t("hud.mouseSens")}</span><input id="mouse-sens-slider" type="range" min="50" max="200" step="5" value="${sensPct}" /><span id="mouse-sens-val">${sensPct}%</span></div>
      <div class="tet-vol-row tet-fps-cap-row"><span>🎨 ${i18n.t("hud.graphics")}</span>
        <div class="fps-cap-bar">${qButtons.map(([k, lbl]) => `<button type="button" class="lang-pill ${curQ === k ? "active" : ""}" data-gfx-quality="${k}">${lbl}</button>`).join("")}</div>
      </div>
      <div style="font-size:11px;color:#9a3412;margin:-4px 0 4px;">${qNote}${gpuTag}</div>
      <div class="tet-vol-row"><span>🖼️ ${i18n.pick("Khung HUD", "HUD Style")}</span>
        <div class="lang-switch-bar" style="margin:0;">${themes.map(([k, lbl]) => `<button type="button" class="lang-pill ${curTheme === k ? "active" : ""}" data-hud-theme="${k}">${lbl}</button>`).join("")}</div>
      </div>
      <div class="tet-vol-row"><span>⛶ ${i18n.pick("Toàn màn hình", "Fullscreen")}</span><button type="button" class="lang-pill active" id="set-fullscreen-btn">${FullscreenService.isFullscreen() ? i18n.pick("Thoát", "Exit") : i18n.pick("Mở toàn màn hình", "Enter Fullscreen")}</button></div>
      <div class="tet-vol-row"><span>📊 FPS</span><button type="button" class="lang-pill ${fpsMonitor?.isEnabled() ? "active" : ""}" id="set-fps-btn">${fpsMonitor?.isEnabled() ? i18n.pick("Đang bật", "On") : i18n.pick("Đang tắt", "Off")}</button></div>
      <div class="tet-vol-row tet-fps-cap-row"><span>⚡ ${i18n.pick("Giới hạn FPS", "FPS Limit")}</span>
        <div class="fps-cap-bar">${caps.map(([v, lbl]) => `<button type="button" class="lang-pill ${curCap === v ? "active" : ""}" data-fps-cap="${v}">${lbl}</button>`).join("")}</div>
      </div>
      <div style="font-size:11.5px;color:#7c2d12;">${i18n.t("hud.tip")}</div>`;

    document.getElementById("drawer-x")?.addEventListener("click", () => { tetSfx.play("ui_click"); onClose?.(); });
    document.getElementById("set-lang-vi")?.addEventListener("click", () => { tetSfx.play("ui_choice"); i18n.setLang("vi"); onRerender?.(); });
    document.getElementById("set-lang-en")?.addEventListener("click", () => { tetSfx.play("ui_choice"); i18n.setLang("en"); onRerender?.(); });
    document.getElementById("set-fullscreen-btn")?.addEventListener("click", async () => { tetSfx.play("ui_click"); await FullscreenService.toggleFullscreen(); onRerender?.(); });
    document.getElementById("set-fps-btn")?.addEventListener("click", () => { tetSfx.play("ui_click"); fpsMonitor?.setEnabled(!fpsMonitor.isEnabled()); onRerender?.(); });
    drawer.querySelectorAll("[data-gfx-quality]").forEach((b) => b.addEventListener("click", () => { tetSfx.play("ui_choice"); graphicsQuality?.setMode?.(b.dataset.gfxQuality); onRerender?.(); }));
    drawer.querySelectorAll("[data-hud-theme]").forEach((b) => b.addEventListener("click", () => { tetSfx.play("ui_choice"); HudThemeService.setTheme(b.dataset.hudTheme); onRerender?.(); }));
    drawer.querySelectorAll("[data-fps-cap]").forEach((b) => b.addEventListener("click", () => { tetSfx.play("ui_choice"); fpsMonitor?.setFpsCap(Number(b.dataset.fpsCap)); onRerender?.(); }));
    document.getElementById("bgm-vol-slider")?.addEventListener("input", (e) => { const v = Number(e.target.value), el = document.getElementById("bgm-vol-val"); if (el) el.textContent = `${v}%`; if (villageMusic?.setVolume) villageMusic.setVolume(v / 100); else if (villageMusic?.audio) villageMusic.audio.volume = v / 100; });
    document.getElementById("sfx-vol-slider")?.addEventListener("input", (e) => { const v = Number(e.target.value), el = document.getElementById("sfx-vol-val"); if (el) el.textContent = `${v}%`; tetSfx.setMasterVolume(v / 100); });
    document.getElementById("sfx-vol-slider")?.addEventListener("change", () => tetSfx.play("ui_choice"));
    document.getElementById("mouse-sens-slider")?.addEventListener("input", (e) => { const v = Number(e.target.value), el = document.getElementById("mouse-sens-val"); if (el) el.textContent = `${v}%`; ThirdPersonCameraFeelHelper.setSensitivity(v / 100); });
  }
}
