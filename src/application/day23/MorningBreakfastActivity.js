import * as THREE from "three";
import { NameplateSpriteFactory } from "../../infrastructure/NameplateSpriteFactory.js";
import { FamilyRoutineController } from "../interior/FamilyRoutineController.js";
import { Day23StoryDialogues } from "../../domain/day23/Day23StoryDialogues.js";
import { Day23BreakfastTextureFactory } from "../../infrastructure/day23/Day23BreakfastTextureFactory.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Embodied Day 23 morning breakfast: routes family & player into dining chairs (Sitting.fbx),
 * serves sticky Xoi Gac with a 3D wooden paddle to all 4 bowls, then opens morning chat.
 */
export class MorningBreakfastActivity {
  /** Initializes raycaster, tabletop plane, paddle prop, and camera viewpoint. */
  constructor() {
    this.isActive = false; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.82); this.camGoal = new THREE.Vector3(7.70, 2.48, 4.55);
  }

  /** Walks player and all 4 family members to dining table chairs and spawns 3D wooden paddle. */
  start({ interiorScene, camera, playerCtrl, indoorNpcs, kitchenProps, dialogue, hudBanner, onPostBreakfast, onComplete }) {
    if (this.isActive || !kitchenProps?.breakfastBowls) return;
    Object.assign(this, { isActive: true, hasScoop: false, isDone: false, scene: interiorScene, camera, playerCtrl, npcs: indoorNpcs, props: kitchenProps, dialogue, hud: hudBanner, onPostBreakfast, onComplete });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    const px = playerCtrl.vrm?.scene.position.x ?? 7.7, pz = playerCtrl.vrm?.scene.position.z ?? 3.6;
    let route = [5.95, 9.45, 0.48, 2.52];
    if (pz > 3.05) {
      const sx = px >= 7.7 ? 8.38 : 7.02; route = [];
      if (px > 7.22 && px < 8.18 && pz < 3.85) route.push(new THREE.Vector3(px, 0, 3.88));
      route.push(new THREE.Vector3(sx, 0, Math.max(pz, 3.88)), new THREE.Vector3(sx, 0, 2.91), new THREE.Vector3(7.70, 0, 2.91));
    }
    playerCtrl.setPosture("sit", [7.70, 0, 3.38], Math.PI, route);
    [[8.15, 0.78, 0, null], [9.12, 1.80, -Math.PI / 2, [9.65, 0.2]], [6.28, 1.80, Math.PI / 2, [5.45, 0.4]], [7.25, 0.78, 0, null]].forEach(([sx, sz, yw, app], i) => {
      const npc = indoorNpcs[i]; if (!npc) return;
      if (npc.isSeated && Math.hypot(npc.group.position.x - sx, npc.group.position.z - sz) < 0.35) { npc.currentChoreLabel = "đang ăn sáng xôi gấc"; npc.currentChoreAnim = "idle"; npc.setChoreProp("none"); return; }
      const path = i === 0 ? [] : FamilyRoutineController.buildSafePath(npc.group.position.x, npc.group.position.z, { x: sx, z: sz, room: "kitchen", approach: app });
      npc.assignTask(sx, sz, yw, true, path, 0.46, { label: "đang ăn sáng xôi gấc", anim: "idle", prop: "none" });
    });

    this.propGroup = new THREE.Group(); this.propGroup.visible = false;
    this.paddle = new THREE.Group(); this.paddle.position.set(7.70, 0.85, 2.05);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.52 }), xTex = Day23BreakfastTextureFactory.getXoiGacGrainTexture();
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.015, 0.19, 8), wMat); h.rotation.x = Math.PI / 2; h.position.z = 0.12;
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.040, 0.010, 12), wMat); blade.scale.set(1.0, 1, 1.35);
    this.scoop = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 8), new THREE.MeshStandardMaterial({ map: xTex, bumpMap: xTex, bumpScale: 0.01, roughness: 0.28 }));
    this.scoop.scale.set(1.0, 0.65, 1.1); this.scoop.position.y = 0.020; this.scoop.visible = false; this.paddle.add(h, blade, this.scoop); this.propGroup.add(this.paddle);
    this.tags = new Map(kitchenProps.breakfastBowls.map((b) => { const tg = NameplateSpriteFactory.create(b.label); tg.scale.set(0.46, 0.12, 1); tg.position.set(b.x, 0.96, b.z); this.propGroup.add(tg); return [b.id, tg]; }));
    interiorScene.add(this.propGroup); this.hud.show(i18n.pick("🍚 Cả nhà đang ngồi vào bàn ăn sáng xôi gấc…", "🍚 Family gathering for morning Xoi Gac…"), 0);
    this.moveFn = (e) => this.handleMove(e); this.downFn = (e) => { this.handleMove(e); this.handleDown(); }; window.addEventListener("pointermove", this.moveFn); window.addEventListener("pointerdown", this.downFn);
  }

  /** Moves the wooden Xoi Gac paddle over the dining table. */
  handleMove(e) {
    if (!this.isActive || !this.propGroup.visible) return;
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.plane, hit)) this.paddle.position.set(Math.max(6.8, Math.min(8.6, hit.x)), 0.85, Math.max(1.1, Math.min(2.48, hit.z)));
  }

  /** Scoops Xoi Gac from center platter or serves one of the 4 porcelain bowls. */
  handleDown() {
    if (!this.isActive || this.isDone || !this.propGroup.visible) return;
    const px = this.paddle.position.x, pz = this.paddle.position.z; this.paddle.position.y = 0.78;
    if (!this.hasScoop && Math.hypot(px - 7.70, pz - 1.80) < 0.34) {
      this.hasScoop = true; this.scoop.visible = true; tetSfx.play("xoi_scoop");
      this.hud.show(i18n.pick("🍚 Đã xúc xôi gấc — Click múc vào 5 bát trên bàn!", "🍚 Scooped Xoi Gac — Click each bowl to serve!"), (this.props.breakfastBowls.filter((b) => b.served).length / 5) * 100); return;
    }
    const bowl = this.hasScoop ? this.props.breakfastBowls.find((b) => !b.served && Math.hypot(px - b.x, pz - b.z) < 0.32) : null;
    if (!bowl) return;
    bowl.served = true; bowl.scoop.visible = true; this.hasScoop = false; this.scoop.visible = false; tetSfx.play("chopstick_serve");
    const tg = this.tags.get(bowl.id); if (tg) NameplateSpriteFactory.updateSpriteText(tg, `✓ ${bowl.label}`);
    const cnt = this.props.breakfastBowls.filter((b) => b.served).length; this.props.xoiDome.scale.setScalar(Math.max(0.35, 1 - cnt * 0.12));
    this.hud.show(cnt < 5 ? i18n.pick(`🍚 Đã xới xôi (${cnt}/5 bát) — Múc tiếp ở đĩa giữa bàn!`, `🍚 Served ${cnt}/5 bowls — Scoop from center platter!`) : i18n.pick("✨ Cả nhà cùng thưởng thức đĩa xôi gấc nóng hổi!", "✨ Enjoying warm red sticky rice together!"), (cnt / 5) * 100);
    if (cnt >= 5) { this.isDone = true; this.propGroup.visible = false; setTimeout(() => { this.hud.hide(); this.dialogue.startDialogue(Day23StoryDialogues.getMorningBreakfastLines(this.playerCtrl.playerName || "con"), () => this.finish()); }, 1400); }
  }

  /** Frames the dining table and reveals the Xoi Gac paddle once everyone is seated. */
  update(dt, camera) {
    if (!this.isActive) return;
    if (!this.propGroup.visible && !this.isDone && this.playerCtrl.posture === "sit" && this.npcs.every((n) => n.isSeated)) {
      this.propGroup.visible = true; this.hud.show(i18n.pick("🍚 Click đĩa Xôi Gấc giữa bàn để múc rồi chia đều 5 bát (0/5)", "🍚 Click center Xoi Gac platter to scoop into 5 bowls (0/5)"), 0);
    }
    camera.position.lerp(this.camGoal, Math.min(1, dt * 3.8)); camera.lookAt(7.70, 0.92, 1.68);
    this.paddle.position.y += (0.85 - this.paddle.position.y) * Math.min(1, dt * 12);
  }

  /** Cleans up paddle prop, smoothly stands up from chair, and dispatches daytime chores. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; window.removeEventListener("pointermove", this.moveFn); window.removeEventListener("pointerdown", this.downFn);
    if (this.propGroup) this.scene.remove(this.propGroup); if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    day23State.breakfastDone = true; if (this.props.breakfast) this.props.breakfast.visible = false;
    this.npcs.forEach((n) => n.standFromTable()); this.onPostBreakfast?.(this.npcs, true);
    tetClockService.advanceTo(8 * 60 + 15); this.hud.hide(); this.playerCtrl.standUp(); this.onComplete?.();
  }
}
