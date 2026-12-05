import * as THREE from "three";
import { NameplateSpriteFactory } from "../../infrastructure/NameplateSpriteFactory.js";
import { DinnerFeastConfig } from "../../domain/day22/DinnerFeastConfig.js";
import { FamilyRoutineController } from "./FamilyRoutineController.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

/**
 * Diegetic 3D Tet dinner mini-game: control 3D bamboo chopsticks over the feast table to serve family.
 */
export class ChopstickDinnerActivity {
  /** Initializes chopstick 3D raycasting state and dish/bowl definitions. */
  constructor() {
    this.isActive = false; this.isFinishing = false;
    this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.82);
    this.heldDish = null; this.servedSet = new Set(); this.bowlTags = new Map();
    this.dishes = DinnerFeastConfig.getDishes(); this.bowls = DinnerFeastConfig.getBowls();
  }

  /** Starts the 3D chopstick dinner activity around the steaming family table. */
  start({ interiorScene, camera, playerCtrl, indoorNpcs, hudBanner, subtitleSetter, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.isFinishing = false; this.heldDish = null; this.servedSet.clear(); this.servedOrder = []; this.bowlTags.clear();
    this.dishes = DinnerFeastConfig.getDishes(); this.bowls = DinnerFeastConfig.getBowls();
    this.scene = interiorScene; this.camera = camera; this.playerCtrl = playerCtrl;
    this.npcs = indoorNpcs; this.hud = hudBanner; this.setSub = subtitleSetter; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    const px = playerCtrl.vrm?.scene.position.x ?? 7.7, pz = playerCtrl.vrm?.scene.position.z ?? 3.6;
    let route = [5.95, 9.45, 0.48, 2.52];
    if (pz > 3.05) {
      const sideX = px >= 7.7 ? 8.38 : 7.02;
      route = [];
      if (px > 7.22 && px < 8.18 && pz < 3.85) route.push(new THREE.Vector3(px, 0, 3.88));
      route.push(new THREE.Vector3(sideX, 0, Math.max(pz, 3.88)), new THREE.Vector3(sideX, 0, 2.91), new THREE.Vector3(7.70, 0, 2.91));
    }
    playerCtrl.setPosture("sit", [7.70, 0, 3.38], Math.PI, route);
    const seats = [[8.15, 0.78, 0, null], [9.12, 1.80, -Math.PI / 2, [9.65, 0.2]], [6.28, 1.80, Math.PI / 2, [5.45, 0.4]], [7.25, 0.78, 0, null]];
    indoorNpcs.forEach((n, i) => {
      if (!seats[i]) return;
      const via = FamilyRoutineController.buildSafePath(n.group.position.x, n.group.position.z, { x: seats[i][0], z: seats[i][1], room: "kitchen", approach: seats[i][3] });
      n.assignTask(seats[i][0], seats[i][1], seats[i][2], true, via, 0.46, { label: "đang ăn cơm tối", anim: "idle", prop: "none" });
    });

    this.propGroup = new THREE.Group();
    const { chopsticks, morsel } = DinnerFeastConfig.createChopsticks();
    this.chopsticks = chopsticks; this.morsel = morsel; this.propGroup.add(this.chopsticks);
    for (const b of this.bowls) {
      const tag = NameplateSpriteFactory.create(b.label);
      tag.scale.set(0.52, 0.13, 1); tag.position.set(b.x, 0.98, b.z);
      this.propGroup.add(tag); this.bowlTags.set(b.id, tag);
    }
    this.propGroup.visible = false; interiorScene.add(this.propGroup);
    this.hud.show(i18n.pick("🥢 Cả nhà đang bước vào quây quần bên mâm cơm tối…", "🥢 The family is gathering around the Tet dinner table…"), 0);
    this.moveFn = (e) => this.handlePointerMove(e); this.clickFn = (e) => { this.handlePointerMove(e); this.handleClick(); };
    window.addEventListener("pointermove", this.moveFn); window.addEventListener("pointerdown", this.clickFn);
  }

  /** Projects mouse cursor onto the 3D tabletop plane to move the bamboo chopsticks smoothly. */
  handlePointerMove(e) {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.tablePlane, hit)) {
      this.chopsticks.position.set(Math.max(6.75, Math.min(8.65, hit.x)), 0.83, Math.max(1.12, Math.min(2.45, hit.z)));
    }
  }

  /** Picks up a 3D dish morsel or places it into a family member's bowl with clear progress tracking. */
  handleClick() {
    if (this.isFinishing || !this.propGroup?.visible) return;
    const cx = this.chopsticks.position.x, cz = this.chopsticks.position.z;
    this.chopsticks.position.y = 0.77;
    if (!this.heldDish) {
      const dish = this.dishes.find((d) => Math.hypot(cx - d.x, cz - d.z) < 0.28);
      if (dish) {
        tetSfx.play("chopstick_pick");
        this.heldDish = dish; this.morsel.material.color.setHex(dish.color); this.morsel.visible = true;
        const left = this.bowls.filter((b) => !this.servedSet.has(b.id)).map((b) => b.label).join(", ");
        this.hud.show(i18n.pick(`🥢 Đang gắp ${dish.name} — Click mời: ${left}`, `🥢 Holding ${dish.name} — Click to serve: ${left}`), (this.servedSet.size / 4) * 100);
      }
      return;
    }
    const bowl = this.bowls.find((b) => Math.hypot(cx - b.x, cz - b.z) < 0.30);
    if (!bowl) return;
    tetSfx.play("chopstick_serve");
    const piece = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), new THREE.MeshStandardMaterial({ color: this.heldDish.color }));
    piece.position.set(bowl.x, 0.81, bowl.z); this.propGroup.add(piece);
    this.heldDish = null; this.morsel.visible = false;
    if (!this.servedSet.has(bowl.id)) this.servedOrder.push(bowl.id);
    this.servedSet.add(bowl.id);
    const tag = this.bowlTags.get(bowl.id); if (tag) NameplateSpriteFactory.updateSpriteText(tag, `✓ ${bowl.label}`);
    const npc = this.npcs[bowl.npcIdx];
    if (npc) { npc.setTalking(true); setTimeout(() => npc.setTalking(false), 2400); }
    this.setSub(bowl.line);
    if (this.servedSet.size >= 4) {
      const eldersFirst = this.servedOrder.slice(0, 2).every((id) => id === "grandpa" || id === "grandma");
      if (eldersFirst) tetClockService.awardBonus("d22-dinner-etiquette", 1, "Lễ phép kính trên nhường dưới", "Respectful — served Elders first");
      tetClockService.advanceTo(20 * 60 + 20);
      this.isFinishing = true; this.hud.show(i18n.pick("✨ Cả nhà đã dùng bữa cơm Tết ấm cúng (4/4)!", "✨ Everyone enjoyed the warm Tet reunion dinner (4/4)!"), 100);
      setTimeout(() => this.finish(), 1600);
    } else {
      const left = this.bowls.filter((b) => !this.servedSet.has(b.id)).map((b) => b.label).join(", ");
      this.hud.show(i18n.pick(`🥢 Đã mời ${this.servedSet.size}/4 — còn: ${left}`, `🥢 Served ${this.servedSet.size}/4 — remaining: ${left}`), (this.servedSet.size / 4) * 100);
    }
  }

  /** Smoothly frames the family walking in & sitting around the 3D Tet dinner table. */
  update(dt, camera) {
    if (!this.isActive) return;
    if (!this.propGroup.visible && this.npcs.every((n) => n.isSeated) && this.playerCtrl.posture === "sit") {
      this.propGroup.visible = true; this.hud.show(i18n.pick("🥢 Cả nhà đã đông đủ — Click chọn món ăn rồi gắp mời Ông, Bà, Bố, Mẹ (0/4)", "🥢 Everyone is seated — Click a dish, then click a bowl to serve (0/4)"), 0);
    }
    camera.position.lerp(new THREE.Vector3(7.70, 2.52, 4.65), Math.min(1, dt * 3.8)); camera.lookAt(7.70, 0.94, 1.65);
    this.chopsticks.position.y += (0.83 - this.chopsticks.position.y) * Math.min(1, dt * 12);
  }

  /** Cleans up 3D chopsticks, lets family stand comfortably, and advances to the sleep quest. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; this.isFinishing = false;
    window.removeEventListener("pointermove", this.moveFn); window.removeEventListener("pointerdown", this.clickFn);
    if (this.propGroup) this.scene.remove(this.propGroup);
    this.npcs?.forEach((n) => n.standFromTable()); if (this.playerCtrl?.nameplate) this.playerCtrl.nameplate.visible = true;
    this.setSub(""); this.hud.hide(); this.playerCtrl.standUp(); this.onComplete?.();
  }
}
