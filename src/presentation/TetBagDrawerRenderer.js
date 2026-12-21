import { day24 } from "../domain/day24/Day24.js";
import { storyState } from "../domain/StoryState.js";
import { FireworkCatalog } from "../domain/FireworkCatalog.js";
import { day23State } from "../domain/day23/Day23StateService.js";
import { tetClockService } from "../application/TetClockAndFireworkService.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../infrastructure/i18n/LocalizationService.js";

const WISH_LABELS = {
  wish_health: ["Sức khỏe Ông Bà", "Grandparents' Health"],
  wish_peace: ["Bình an Bố Mẹ", "Parents' Peace"],
  wish_harmony: ["Gia đình thuận hòa", "Family Harmony"],
};

/**
 * Renders the 2-tab Tet Bag drawer content: Firework Shop (always 1-tap visible on mobile)
 * and Day 23 keepsakes + captured WebGL photos.
 */
export class TetBagDrawerRenderer {
  static activeTab = "fireworks";

  /** Builds the complete 2-tab HTML markup and binds close/tab/buy/light/atmosphere callbacks. */
  static render(drawer, onClose, onRefresh, handlers = {}) {
    const pts = tetClockService.points, fwItems = FireworkCatalog.getAll();
    const listHtml = fwItems.map((it) => {
      const owned = tetClockService.ownedFireworks.get(it.id) || 0;
      const badge = owned > 0 ? ` · <strong style="color:#15803d;">×${owned}</strong>` : "";
      const useBtn = owned > 0 ? `<button type="button" class="fw-use-btn" data-fw-use="${it.id}">🔥 ${i18n.pick("Đốt", "Light")}</button>` : "";
      return `<div class="fw-item-row"><img src="${it.icon}" alt="" /><div class="fw-item-info"><div class="fw-item-name">${it.name}${badge}</div><div class="fw-item-desc">${it.desc}</div></div><div class="fw-item-actions">${useBtn}<button type="button" class="fw-buy-btn" data-fw-buy="${it.id}" ${pts >= it.cost ? "" : "disabled"}>${it.cost} 🎆</button></div></div>`;
    }).join("");

    const keepsakes = [];
    if(day24.active){
      keepsakes.push(day23State.marketCash.toLocaleString("vi-VN")+" ₫");
      if(storyState.keepsakes.has("banh-chung")) keepsakes.push(i18n.pick("Bánh chưng","Rice cake"));
      if(day24.lostSlipper) keepsakes.push(i18n.pick("Một chiếc dép","One slipper"));
      if(day24.countdown) keepsakes.push(i18n.pick("⏱ Mùng 4 · Bán đồng hồ","⏱ Clock sale · Fourth day"));
    }
    if ((day23State.isDay23 || day24.active)) {
      if (day23State.hasCarp && !day23State.carpReleased) keepsakes.push(`🐟 ${i18n.pick("3 Cá Chép Đỏ", "3 Red Carp")}`);
      if (day23State.hasCrowns && !day23State.kitchenAltarDone) keepsakes.push(`👑 ${i18n.pick("Bộ 3 Mũ Hia", "3 Crowns")}`);
      if (day23State.hasFlowers && !day23State.kitchenAltarDone) keepsakes.push(`🌼 ${i18n.pick("Hoa Cúc & Trầu", "Marigold & Betel")}`);
      if (day23State.hasGrandmaFlower && !day23State.grandmaFlowerGiven) keepsakes.push(`💐 ${i18n.pick("Hoa Biếu Bà", "Flowers for Grandma")}`);
      if (day23State.printedMomPhoto) keepsakes.push(`🖼️ ${i18n.pick("Ảnh hai Mẹ con đã rửa", "Printed Photo with Mom")}`);
      if (day23State.calligraphyWord) keepsakes.push(`📜 ${i18n.pick("Chữ", "Scroll")}: ${day23State.calligraphyWord}`);
      if (day23State.selectedWish) keepsakes.push(`🙏 ${i18n.pick(...(WISH_LABELS[day23State.selectedWish] || ["Điều ước", "Wish"]))}`);
      if (day23State.pinwheelPicked && !day23State.pinwheelReturned) keepsakes.push(`🌀 ${i18n.pick("Chong Chóng Tre", "Pinwheel")}`);
    }
    const bagItemsHtml = keepsakes.length ? `<div class="tet-bag-grid">${keepsakes.map((k) => `<div class="tet-bag-item">${k}</div>`).join("")}</div>` : `<div class="tet-bag-empty">${i18n.pick("Hiện chưa có vật phẩm nhiệm vụ đang cầm.", "No active quest keepsakes right now.")}</div>`;
    const photosHtml = (day23State.isDay23 || day24.active) ? `
      <div class="tet-bag-section-title">📸 ${i18n.pick(`Album Ảnh 23 Tháng Chạp (${day23State.photos.length}/3)`, `Day 23 Photo Album (${day23State.photos.length}/3)`)}</div>
      <div class="tet-photo-grid">${day23State.photos.map((p) => `<div class="tet-photo-card"><img src="${p.dataUrl}" alt="" /><span>${i18n.pick(p.vi, p.en)}</span></div>`).join("") || `<div class="tet-bag-empty">${i18n.pick("Tìm 3 vòng vàng quanh làng để chụp ảnh!", "Visit 3 golden rings in the village to snap photos!")}</div>`}</div>` : "";

    const isFw = this.activeTab === "fireworks" || !this.activeTab;
    const nightLbl = handlers.isNight ? i18n.pick("☀️ Trời Ngày", "☀️ Day") : i18n.pick("🌙 Trời Đêm", "🌙 Night");
    const tabHtml = `<div class="tet-bag-tabs"><button type="button" class="tet-bag-tab ${isFw ? "active" : ""}" data-bag-tab="fireworks">🎆 ${i18n.pick("Pháo Hoa", "Fireworks")} (${pts})</button><button type="button" class="tet-bag-tab ${!isFw ? "active" : ""}" data-bag-tab="items">🎒 ${i18n.pick("Đồ & Ảnh", "Items & Photos")}</button></div>`;
    const rumors = day24.rumors ? '<button class="tet-bag-tab '+(this.activeTab==="rumors"?"active":"")+'" data-bag-tab="rumors">'+i18n.pick("Sổ Tin Đồn","Rumors")+'</button>' : "";
    const notes = [
      i18n.pick("C14a · Ngỗng chỉ nghe tiếng huýt sáo.","C14a · The goose only follows a whistle."),
      storyState.clues.has("C03") && i18n.pick("C03 · Ông ho hằng đêm.","C03 · Grandpa coughs every night."),
      storyState.clues.has("C05") && i18n.pick("C05 · Bác Cả tránh nhắc đến Chú Tư và quỹ đình.","C05 · Uncle Thịnh avoided Tư and the repair fund."),
      day24.countdown && i18n.pick("⏱ Mùng 4 · Lái buôn quay lại lấy đồng hồ.","⏱ On the fourth the dealer returns for the clock."),
    ].filter(Boolean).map(t=>'<p class="tet-bag-item">'+t+'</p>').join("");
    const bodyHtml = this.activeTab==="rumors" ? notes : isFw
      ? `<div class="fw-shop-header"><span>${i18n.pick("Quỹ Pháo Hoa Giao Thừa", "New Year's Eve Fireworks")}</span><div class="fw-header-right"><button type="button" class="fw-night-pill" id="fw-toggle-night">${nightLbl}</button><span class="fw-shop-bal"><img src="/images/ui/icon-firework-point.png" alt="" />${pts}</span></div></div><div id="fw-warn-msg" class="fw-warn-msg hidden"></div><div class="fw-shop-list">${listHtml}</div>`
      : `${bagItemsHtml}${photosHtml}`;

    drawer.innerHTML = `<div class="tet-drawer-title"><span>🎒 ${i18n.t("hud.bagTitle")}</span><button class="tet-drawer-close" id="drawer-x">✕</button></div>${tabHtml.replace("</div>",rumors+"</div>")}${bodyHtml}`;
    document.getElementById("drawer-x")?.addEventListener("click", onClose);
    drawer.querySelectorAll("[data-bag-tab]").forEach((b) => b.addEventListener("click", () => { tetSfx.play("ui_choice"); this.activeTab = b.getAttribute("data-bag-tab"); onRefresh(); }));
    document.getElementById("fw-toggle-night")?.addEventListener("click", () => { handlers.onToggleNight?.(); onRefresh(); });
    drawer.querySelectorAll("[data-fw-buy]").forEach((btn) => btn.addEventListener("click", () => { const item = fwItems.find((f) => f.id === btn.getAttribute("data-fw-buy")); if (item && tetClockService.buyFirework(item)) onRefresh(); }));
    drawer.querySelectorAll("[data-fw-use]").forEach((btn) => btn.addEventListener("click", () => handlers.onUseFirework?.(btn.getAttribute("data-fw-use"))));
  }
}
