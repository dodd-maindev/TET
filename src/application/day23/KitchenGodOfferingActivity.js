import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23StoryDialogues } from "../../domain/day23/Day23StoryDialogues.js";
import { Day23AltarScoringService } from "../../domain/day23/Day23AltarScoringService.js";
import { Day23AltarTrayBuilder } from "../../infrastructure/day23/Day23AltarTrayBuilder.js";
import { ALTAR_COORDS } from "../../infrastructure/interior/AncestralAltarBuilder.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
/** Arranges up to 4/6 feast + 3 core items on the table, carries tray to Ban Tho, bows & wishes. */
export class KitchenGodOfferingActivity {
  /** Initializes raycaster, drag plane, and dining-table / Ban Tho camera presets. */
  constructor() {
    this.isActive = false; this.phase = "place"; this.elapsed = 0; this.placeAnimT = -1; this.dragItem = null; this.evalResult = null; this.carryIdx = 0;
    this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2(); this.hitVec = new THREE.Vector3();
    this.tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.774);
    this.camTray = new THREE.Vector3(7.70, 2.58, 3.52); this.camAltar = new THREE.Vector3(-1.45, 2.04, -2.55);
  }
  /** Opens dining-table arrangement by smoothly walking to & sitting on the chair (no teleport). */
  start({ interiorScene, camera, playerCtrl, altarGroup, offeringItems, trayMeta, dialogue, hudBanner, onComplete }) {
    if (this.isActive || !offeringItems?.length) return;
    const p = playerCtrl.vrm?.scene.position, route = Day23AltarScoringService.buildChairRoute(p?.x ?? 7.7, p?.z ?? 2.9);
    playerCtrl.setPosture?.("sit", [7.70, 0, 3.38], Math.PI, route);
    const readyNow = playerCtrl.posture === "sit" || !playerCtrl.setPosture;
    Object.assign(this, { isActive: true, phase: readyNow ? "place" : "approach_sit", elapsed: 0, placeAnimT: -1, placeStepT: -1, dragItem: null, downPoint: null, evalResult: null, carryIdx: 0, altarGroup, items: offeringItems, trayMeta, scene: interiorScene, camera, playerCtrl, dialogue, hud: hudBanner, onComplete });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false; playerCtrl.velocity?.set?.(0, 0, 0);
    if (readyNow) this.syncHud(); else this.hud?.show(i18n.pick("🪑 Đang bước tới ghế ngồi bày mâm lễ Ông Táo…", "🪑 Walking to chair to arrange Kitchen Gods offerings…"), 0);
    this.downFn = (e) => this.onDown(e); this.moveFn = (e) => this.onMove(e); this.upFn = (e) => this.onUp(e); this.keyFn = (e) => { if (e.key === "Enter") this.confirmArrangement(); };
    window.addEventListener("pointerdown", this.downFn); window.addEventListener("pointermove", this.moveFn); window.addEventListener("pointerup", this.upFn); window.addEventListener("keydown", this.keyFn);
  }
  /** Projects pointer onto table plane and picks/drops dishes. */
  rayTable(e) { this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); this.raycaster.setFromCamera(this.mouse, this.camera); return this.raycaster.ray.intersectPlane(this.tablePlane, this.hitVec) ? { x: this.hitVec.x - this.trayMeta.center.x, z: this.hitVec.z - this.trayMeta.center.z } : null; }
  /** Picks up any clicked 3D dish or drops a currently held dish onto the chosen position. */
  onDown(e) {
    if (!this.isActive || this.phase !== "place" || e.target?.id === "altar-confirm-btn") return;
    if (this.dragItem) { const pt = this.rayTable(e); if (pt) this.dropItem(this.dragItem, pt.x, pt.z); this.dragItem = null; return; }
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); this.raycaster.setFromCamera(this.mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.items.map((x) => x.mesh), true);
    const item = hits[0] && this.items.find((x) => x.id === hits[0].object.userData.itemId);
    if (item) { this.dragItem = item; this.downPoint = { x: e.clientX, y: e.clientY }; item.mesh.position.y = 0.16; tetSfx.play("ui_click"); }
  }
  /** Smoothly moves the grabbed dish across the dining table above the tray. */
  onMove(e) { if (!this.isActive || !this.dragItem) return; const pt = this.rayTable(e); if (pt) this.dragItem.mesh.position.set(Math.max(-0.88, Math.min(0.88, pt.x)), 0.16, Math.max(-0.48, Math.min(0.58, pt.z))); }
  /** Releases dragged dish; keeps held for click-to-drop if pointer barely moved. */
  onUp(e) { if (this.isActive && this.dragItem && (!this.downPoint || Math.hypot(e.clientX - this.downPoint.x, e.clientY - this.downPoint.y) >= 6)) { const pt = this.rayTable(e) || { x: this.dragItem.mesh.position.x, z: this.dragItem.mesh.position.z }; this.dropItem(this.dragItem, pt.x, pt.z); this.dragItem = null; } }
  /** Drops any dish by id at (lx, lz), enforcing max 4/6 feast items while allowing rim overflow to score 0. */
  placeItemAt(id, lx, lz) { const item = this.items?.find((x) => x.id === id); if (item) this.dropItem(item, lx, lz); }
  dropItem(item, lx, lz) {
    let warn = null;
    if (Math.hypot(lx, lz) <= (this.trayMeta.outerRadius || 0.50)) {
      if (!item.placed && item.category === "feast" && this.items.filter((x) => x.placed && x.category === "feast").length >= 4) {
        item.mesh.position.copy(item.homePos);
        warn = i18n.pick("⚠️ Mâm cỗ chỉ chọn tối đa 4/6 món! Nhấc bớt 1 món ra để đổi nhé.", "⚠️ Pick at most 4/6 feast dishes! Remove one first to swap.");
      } else { item.mesh.position.set(lx, 0.034, lz); item.placed = true; this.placeAnimT = 0; tetSfx.play("altar_place"); }
    } else { item.mesh.position.copy(item.homePos); item.placed = false; }
    this.syncHud(warn);
  }
  /** Updates HUD counter and toggles confirm button once at least 3 offerings sit on the tray. */
  syncHud(warn = null) {
    const f = this.items.filter((x) => x.placed && x.category === "feast").length, c = this.items.filter((x) => x.placed && x.category === "core").length;
    this.hud.show(warn || i18n.pick(`🍡 Cỗ mặn: ${f}/4 · Lễ cơ bản: ${c}/3 — Đặt gọn trong mép mâm nhé!`, `🍡 Feast: ${f}/4 · Core Ritual: ${c}/3 — Keep all items inside the rim!`), Math.min(65, ((f + c) / 7) * 65));
    Day23AltarTrayBuilder.syncConfirmButton(f + c >= 3, () => this.confirmArrangement());
  }
  /** Evaluates feast score, saves tray layout, hides unplaced dishes, and begins carrying to Ban Tho. */
  confirmArrangement() {
    if (!this.isActive || this.phase !== "place" || this.items.filter((x) => x.placed).length < 3) return;
    this.evalResult = Day23AltarScoringService.evaluate(this.items, this.trayMeta.innerRadius || 0.425);
    if (this.evalResult.fireworkPoints > 0) tetClockService.awardBonus("d23-altar-feast", this.evalResult.fireworkPoints, "Bày mâm cỗ Ông Táo tinh tế", "Exquisite Kitchen Gods Altar");
    day23State.altarLayout = this.items.filter((x) => x.placed).map((x) => ({ id: x.id, x: x.mesh.position.x, z: x.mesh.position.z }));
    this.items.forEach((x) => { if (!x.placed) x.mesh.visible = false; });
    Day23AltarTrayBuilder.syncConfirmButton(false); this.carryIdx = 0; this.placeStepT = -1;
    if (this.playerCtrl.posture === "sit" && this.playerCtrl.standUp) { this.playerCtrl.standUp(); this.phase = this.playerCtrl.posture === "stand_up" ? "stand_up" : "carry"; } else this.phase = "carry";
    if (this.phase === "carry") this.playerCtrl.posture = "busy_3d";
  }
  /** Animates walking to sit, placing dishes, standing up smoothly, carrying tray, bowing & Wish. */
  update(dt, camera) {
    if (!this.isActive) return;
    const vrm = this.playerCtrl.vrm;
    if (this.phase === "approach_sit" || this.phase === "stand_up" || this.phase === "place") {
      camera.position.lerp(this.camTray, Math.min(1, dt * 3.6)); camera.lookAt(7.70, 0.78, 1.78);
      if (this.phase === "approach_sit" && this.playerCtrl.posture === "sit") { this.phase = "place"; this.syncHud(); }
      else if (this.phase === "stand_up" && this.playerCtrl.posture === "stand") { this.playerCtrl.posture = "busy_3d"; this.phase = "carry"; this.carryIdx = 0; }
      else if (this.phase === "place" && this.placeAnimT >= 0) { this.placeAnimT += dt; Day23AltarTrayBuilder.animateVrm(vrm, "place", this.placeAnimT, 0); if (this.placeAnimT >= 0.45) this.placeAnimT = -1; vrm.update(dt); }
      return;
    }
    if (this.phase === "carry") { this.hud.show(i18n.pick("🙏 Đang bê mâm cỗ Ông Táo lên đặt trang trọng trên Ban Thờ Gia Tiên…", "🙏 Carrying the offering tray to the Ancestral Altar…"), 55); if (Day23AltarScoringService.stepCarryTray(this, dt, camera)) { this.phase = "bow"; this.elapsed = 0; tetSfx.play("incense_light"); } return; }
    if (this.phase !== "bow") return;
    camera.position.lerp(this.camAltar, Math.min(1, dt * 3.5)); camera.lookAt(0.28, 1.32, -5.28); this.elapsed += dt;
    Day23AltarTrayBuilder.animateVrm(vrm, "bow", -1, this.elapsed); vrm.update(dt);
    this.hud.show(this.evalResult ? i18n.pick(this.evalResult.summaryVi, this.evalResult.summaryEn) : i18n.pick("🙏 Thành kính khấn tiễn Táo Quân…", "🙏 Bowing respectfully…"), 65 + Math.min(35, (this.elapsed / 4.5) * 35));
    if (this.elapsed >= 4.5) { this.phase = "wish"; this.hud.hide(); this.dialogue.startDialogue(Day23StoryDialogues.getWishDialogue(this.playerCtrl.playerName, (w) => { day23State.selectedWish = w; }), () => this.finish()); }
  }
  /** Completes the offering quest at Ban Tho, advances clock, and restores player control. */
  finish() {
    if (!this.isActive) return; this.isActive = false; Day23AltarTrayBuilder.syncConfirmButton(false);
    window.removeEventListener("pointerdown", this.downFn); window.removeEventListener("pointermove", this.moveFn); window.removeEventListener("pointerup", this.upFn); window.removeEventListener("keydown", this.keyFn);
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true; day23State.kitchenAltarDone = true; tetClockService.advanceTo(10 * 60 + 45); this.hud.hide(); this.playerCtrl.standUp(0.0, ALTAR_COORDS.BOW_STAND_Z); this.onComplete?.();
  }
}
