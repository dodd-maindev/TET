import { i18n } from "../infrastructure/i18n/LocalizationService.js";
import { FullscreenService } from "../infrastructure/FullscreenService.js";
import { FireworkCatalog } from "../domain/FireworkCatalog.js";
import { tetClockService } from "../application/TetClockAndFireworkService.js";

/**
 * Controls the Vietnamese Tet bottom HUD bar (Bag, Quest Toggle, Audio/Language Settings, Overview).
 */
export class TetHudBarPresenter {
  /** Binds bottom HUD bar controls and quick drawer panel to gameplay systems. */
  constructor({ villageMusic, application }) {
    this.layer = document.getElementById("tet-hud-layer");
    this.drawer = document.getElementById("tet-quick-drawer");
    this.villageMusic = villageMusic;
    this.application = application;
    this.activeDrawer = null;
    this.items = [
      { icon: "🧳", name: "Vali đồ Tết", qty: "1" },
      { icon: "🎁", name: "Quà biếu Ông Bà", qty: "1" },
      { icon: "🧧", name: "Bao lì xì đỏ", qty: "5" },
      { icon: "📱", name: "Điện thoại", qty: "1" },
    ];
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
    document.getElementById("hud-quest-btn")?.addEventListener("click", () => {
      document.getElementById("quest-panel")?.classList.toggle("collapsed");
    });
    document.getElementById("hud-settings-btn")?.addEventListener("click", () => this.toggleDrawer("settings"));
    document.getElementById("hud-menu-btn")?.addEventListener("click", () => {
      this.closeDrawer(); this.application?.focusOverview();
    });
  }

  /** Opens or closes the floating parchment drawer for Bag or Audio Settings. */
  toggleDrawer(kind) {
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

  /** Renders the player's Tet inventory and Firework Currency Shop/Collection inside the quick drawer. */
  renderBag() {
    const pts = tetClockService.points;
    const fwItems = FireworkCatalog.getAll();
    const listHtml = fwItems.map((it) => {
      const owned = tetClockService.ownedFireworks.get(it.id) || 0;
      const canBuy = pts >= it.cost;
      const badge = owned > 0 ? ` · <strong style="color:#15803d;">×${owned}</strong>` : "";
      return `
        <div class="fw-item-row">
          <img src="${it.icon}" alt="" />
          <div class="fw-item-info">
            <div class="fw-item-name">${it.name}${badge}</div>
            <div class="fw-item-desc">${it.desc}</div>
          </div>
          <button type="button" class="fw-buy-btn" data-fw-buy="${it.id}" ${canBuy ? "" : "disabled"}>${it.cost} 🎆</button>
        </div>`;
    }).join("");
    this.drawer.innerHTML = `
      <div class="tet-drawer-title"><span>🎒 ${i18n.t("hud.bagTitle")}</span><button class="tet-drawer-close" id="drawer-x">✕</button></div>
      <div class="fw-shop-header">
        <span>${i18n.pick("Quỹ Pháo Hoa Giao Thừa", "New Year's Eve Fireworks")}</span>
        <span class="fw-shop-bal"><img src="/images/ui/icon-firework-point.png" alt="" />${pts}</span>
      </div>
      <div class="fw-shop-list">${listHtml}</div>
    `;
    document.getElementById("drawer-x")?.addEventListener("click", () => this.closeDrawer());
    this.drawer.querySelectorAll("[data-fw-buy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = fwItems.find((f) => f.id === btn.getAttribute("data-fw-buy"));
        if (item && tetClockService.buyFirework(item)) this.renderBag();
      });
    });
  }

  /** Renders live music volume and VI/EN language settings inside the quick drawer. */
  renderSettings() {
    const vol = Math.round((this.villageMusic?.audio?.volume ?? 0.5) * 100);
    this.drawer.innerHTML = `
      <div class="tet-drawer-title"><span>⚙️ ${i18n.t("hud.settingsTitle")}</span><button class="tet-drawer-close" id="drawer-x">✕</button></div>
      <div class="tet-vol-row"><span>🌐 ${i18n.t("hud.lang")}</span>
        <div class="lang-switch-bar" style="margin:0;">
          <button type="button" class="lang-pill ${!i18n.isEn() ? "active" : ""}" id="set-lang-vi">Tiếng Việt</button>
          <button type="button" class="lang-pill ${i18n.isEn() ? "active" : ""}" id="set-lang-en">English</button>
        </div>
      </div>
      <div class="tet-vol-row"><span>🎵 ${i18n.t("hud.bgm")}</span><input id="bgm-vol-slider" type="range" min="0" max="100" value="${vol}" /><span id="bgm-vol-val">${vol}%</span></div>
      <div class="tet-vol-row"><span>⛶ ${i18n.pick("Toàn màn hình", "Fullscreen")}</span><button type="button" class="lang-pill active" id="set-fullscreen-btn">${FullscreenService.isFullscreen() ? i18n.pick("Thoát", "Exit") : i18n.pick("Mở toàn màn hình", "Enter Fullscreen")}</button></div>
      <div style="font-size:11.5px;color:#7c2d12;">${i18n.t("hud.tip")}</div>
    `;
    document.getElementById("drawer-x")?.addEventListener("click", () => this.closeDrawer());
    document.getElementById("set-lang-vi")?.addEventListener("click", () => { i18n.setLang("vi"); this.renderSettings(); });
    document.getElementById("set-lang-en")?.addEventListener("click", () => { i18n.setLang("en"); this.renderSettings(); });
    document.getElementById("set-fullscreen-btn")?.addEventListener("click", async () => { await FullscreenService.toggleFullscreen(); this.renderSettings(); });
    document.getElementById("bgm-vol-slider")?.addEventListener("input", (e) => {
      const v = Number(e.target.value);
      const valEl = document.getElementById("bgm-vol-val"); if (valEl) valEl.textContent = `${v}%`;
      if (this.villageMusic?.audio) this.villageMusic.audio.volume = v / 100;
    });
  }
}
