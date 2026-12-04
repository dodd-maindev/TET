/**
 * Controls the Vietnamese Tet bottom HUD bar (Bag, Quest Toggle, Audio Settings, Overview) and blossom frame.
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

  /** Renders the player's Tet inventory items inside the quick drawer. */
  renderBag() {
    const grid = this.items.map((it) => `<div class="tet-bag-item">${it.icon} ${it.name} ×${it.qty}</div>`).join("");
    this.drawer.innerHTML = `
      <div class="tet-drawer-title"><span>🎒 Ba lô hành trang Tết</span><button class="tet-drawer-close" id="drawer-x">✕</button></div>
      <div class="tet-bag-grid">${grid}</div>
    `;
    document.getElementById("drawer-x")?.addEventListener("click", () => this.closeDrawer());
  }

  /** Renders live music volume and mute settings bound directly to VillageMusicController. */
  renderSettings() {
    const vol = Math.round((this.villageMusic?.audio?.volume ?? 0.5) * 100);
    this.drawer.innerHTML = `
      <div class="tet-drawer-title"><span>⚙️ Cài đặt âm thanh</span><button class="tet-drawer-close" id="drawer-x">✕</button></div>
      <div class="tet-vol-row"><span>🎵 Nhạc nền</span><input id="bgm-vol-slider" type="range" min="0" max="100" value="${vol}" /><span id="bgm-vol-val">${vol}%</span></div>
      <div style="font-size:11.5px;color:#7c2d12;">Mẹo: Nhấn <b>Chuột phải</b> để bật/tắt khóa chuột xoay góc nhìn, giữ <b>V</b> để xem toàn cảnh Làng Tết.</div>
    `;
    document.getElementById("drawer-x")?.addEventListener("click", () => this.closeDrawer());
    document.getElementById("bgm-vol-slider")?.addEventListener("input", (e) => {
      const v = Number(e.target.value);
      const valEl = document.getElementById("bgm-vol-val"); if (valEl) valEl.textContent = `${v}%`;
      if (this.villageMusic?.audio) this.villageMusic.audio.volume = v / 100;
    });
  }
}
