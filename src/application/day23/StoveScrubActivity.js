import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Tactile 3D stove-scrubbing mini-game: attaches a folded 3D kitchen cloth to rightHand,
 * leans torso forward, scrubs dynamically across the stove with VRM update, and cleans grease.
 */
export class StoveScrubActivity {
  /** Initializes horizontal stove raycast plane and camera coordinates. */
  constructor() {
    this.isActive = false; this.phase = "approach"; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.stovePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.03); this.tmpPt = new THREE.Vector3();
    this.camGoal = new THREE.Vector3(6.15, 2.12, -3.55); this.lastPt = new THREE.Vector3(); this.cloth = null;
  }

  /** Walks smoothly in front of the stove, steps Mom away to the table, and starts scrubbing. */
  start({ camera, playerCtrl, momNpc = null, greasePatches, hudBanner, onComplete }) {
    if (this.isActive || !greasePatches?.length) return;
    Object.assign(this, { isActive: true, phase: "approach", momNpc, patches: greasePatches, camera, playerCtrl, hud: hudBanner, onComplete });
    if (momNpc) {
      momNpc.lockRoutine = true;
      const mp = momNpc.group.position;
      if (mp.x < 8.4 && mp.z < -3.6) mp.set(9.45, 0, -2.35);
      momNpc.assignTask(8.65, 0.15, 0, false, [[9.45, -1.85]], 0.46, { label: "đang chuẩn bị đồ bày mâm bên bàn ăn", anim: "arrange", prop: "bowl" });
    }
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.animState?.playClip("Walk", false, 0.9);
    this.hud.show(i18n.pick("🧽 Đang bước tới bếp chuẩn bị lau dọn…", "🧽 Walking to the kitchen stove…"), 0);
    this.moveFn = (e) => this.handleMove(e); window.addEventListener("pointermove", this.moveFn); window.addEventListener("pointerdown", this.moveFn); window.addEventListener("pointerdown", this.moveFn); window.addEventListener("pointerdown", this.moveFn);
  }

  /** Attaches a folded 3D sky-blue & cream kitchen cloth directly into the VRM right hand. */
  attachCloth() {
    const hand = this.playerCtrl.vrm.humanoid?.getRawBoneNode("rightHand");
    if (!hand) return;
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.11), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.85 })));
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.015, 0.09), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 }));
    fold.position.y = 0.02; g.add(fold); g.position.set(0.02, -0.05, 0.03);
    hand.add(g); this.cloth = g; this.clothParent = hand;
  }

  /** Projects cursor onto stove surface y = 1.03 and animates dynamic scrubbing arm + grease clean. */
  handleMove(e) {
    if (!this.isActive || this.phase !== "scrub") return;
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    if (!this.raycaster.ray.intersectPlane(this.stovePlane, this.tmpPt)) return;
    const stepLen = Math.min(0.45, this.lastPt.distanceTo(this.tmpPt)); this.lastPt.copy(this.tmpPt);
    if (stepLen < 0.005) return; else tetSfx.play("stove_scrub", 0.7, 170);
    let totalClean = 0;
    for (const p of this.patches) {
      if (p.userData.clean < 1 && Math.hypot(this.tmpPt.x - p.position.x, this.tmpPt.z - p.position.z) < 0.22) {
        p.userData.clean = Math.min(1, p.userData.clean + stepLen * 1.85);
        p.material.opacity = 0.72 * (1 - p.userData.clean); p.scale.setScalar(Math.max(0.01, 1 - p.userData.clean * 0.85));
        if (p.userData.clean >= 1) p.visible = false;
      }
      totalClean += p.userData.clean;
    }
    const rub = Math.sin(performance.now() * 0.024) * 0.25, swayX = Math.max(-0.35, Math.min(0.35, (this.tmpPt.x - 7.6) * 0.7));
    const b = (n, x, y, z) => this.playerCtrl.vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    b("rightUpperArm", 0.16, 1.02 + rub * 0.4, 0.58 - swayX * 0.45); b("rightLowerArm", 0, 0.85 + rub, 0);
    const pct = Math.round((totalClean / this.patches.length) * 100), leftCount = this.patches.filter((p) => p.userData.clean < 1).length;
    this.hud.show(leftCount ? i18n.pick(`🧽 Di chuột chà sạch vết dầu mỡ trên bếp (còn ${leftCount} vết)`, `🧽 Scrub your cursor across grease spots (${leftCount} left)`) : i18n.pick("✨ Bếp lửa đã sáng bóng sạch thơm!", "✨ The stove is sparkling clean!"), pct);
    if (leftCount === 0) { this.phase = "done"; setTimeout(() => this.finish(), 650); }
  }

  /** Walks player smoothly to stove front, poses scrubbing posture, and calls vrm.update(dt). */
  update(dt, camera) {
    if (!this.isActive) return;
    camera.position.lerp(this.camGoal, Math.min(1, dt * 4.2)); camera.lookAt(7.65, 1.04, -5.50);
    if (this.phase === "approach") {
      const pos = this.playerCtrl.vrm.scene.position, dx = 7.60 - pos.x, dz = -4.80 - pos.z, d = Math.hypot(dx, dz);
      if (d > 0.06) { const s = Math.min(d, 1.9 * dt); pos.x += (dx / d) * s; pos.z += (dz / d) * s; pos.y = 0; this.playerCtrl.turnToward(new THREE.Vector3(dx, 0, dz), 12, dt); this.playerCtrl.animState?.update(dt, 1.8, false); return; }
      this.playerCtrl.vrm.scene.rotation.set(0, Math.PI, 0); this.playerCtrl.animState?.playClip("Idle", false, 1.0); this.playerCtrl.animState?.mixer.update(0.2);
      const b = (n, x, y, z) => this.playerCtrl.vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
      b("spine", 0.22, 0, 0); b("chest", 0.14, 0, 0); b("head", 0.18, 0, 0);
      b("leftUpperArm", 0.15, -0.45, -1.05); b("rightUpperArm", 0.16, 1.02, 0.58); b("rightLowerArm", 0, 0.85, 0);
      this.attachCloth(); this.phase = "scrub"; this.lastPt.set(7.60, 1.03, -5.58);
      this.hud.show(i18n.pick("🧽 Di chuột qua lại trên mặt bếp để lau sạch 6 vết dầu mỡ!", "🧽 Scrub back and forth across the stove to clean all 6 grease spots!"), 0);
    }
    this.playerCtrl.vrm.update(dt);
  }

  /** Removes kitchen cloth prop, restores Idle, marks stove cleaned, and advances tet clock. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; window.removeEventListener("pointermove", this.moveFn); window.removeEventListener("pointerdown", this.moveFn); window.removeEventListener("pointerdown", this.moveFn); window.removeEventListener("pointerdown", this.moveFn);
    if (this.cloth && this.clothParent) this.clothParent.remove(this.cloth);
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    day23State.stoveCleaned = true; tetClockService.advanceTo(10 * 60);
    if (this.momNpc) { this.momNpc.lockRoutine = false; this.momNpc = null; }
    this.hud.hide(); this.playerCtrl.standUp(7.60, -4.55); this.onComplete?.();
  }
}
