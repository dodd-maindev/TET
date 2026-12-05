import * as THREE from "three";
import { NpcPropFactory } from "../../infrastructure/npc/NpcPropFactory.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Embodied 3D Shrine sweeping: visible 3D straw broom sweeping across Mieu Lang courtyard
 * with player sweeping VRM motion, swirling fallen banyan leaves upward, then a polite bow.
 */
export class ShrineSweepActivity {
  /** Initializes horizontal yard raycaster, sweeping target coordinates, and camera pose. */
  constructor() {
    this.isActive = false; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.365); this.hitPt = new THREE.Vector3(50.4, 0.365, -47.9);
    this.camGoal = new THREE.Vector3(48.8, 3.65, -51.4); this.broom = null;
  }

  /** Poses player at shrine terrace edge, equips 3D straw broom, and starts sweeping. */
  start({ villageScene, camera, playerCtrl, leaves, staticBroom, hudBanner, onComplete }) {
    if (this.isActive || !leaves?.length) return;
    Object.assign(this, { isActive: true, scene: villageScene, camera, playerCtrl, leaves, staticBroom, hud: hudBanner, onComplete, bowStarted: false });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.cameraLockedByActivity = true;
    playerCtrl.vrm.scene.position.set(49.5, 0.35, -49.6); playerCtrl.vrm.scene.rotation.set(0, 0.30, 0);
    playerCtrl.animState?.playClip("Idle", false, 1.0); playerCtrl.animState?.mixer.update(0.2);
    if (staticBroom) staticBroom.visible = false;
    this.broom = NpcPropFactory.create("broom"); this.broom.scale.setScalar(1.18);
    this.broom.position.set(50.4, 0.94, -47.9); villageScene.add(this.broom);
    this.hud.show(i18n.pick("🧹 Di chuột đưa chổi quét sạch 12 lá đa rụng trên sân Miếu (0/12)", "🧹 Move cursor to sweep 12 fallen banyan leaves (0/12)"), 0);
    this.moveFn = (e) => this.handleMove(e); window.addEventListener("pointermove", this.moveFn); window.addEventListener("pointerdown", this.moveFn); window.addEventListener("pointerdown", this.moveFn); window.addEventListener("pointerdown", this.moveFn);
  }

  /** Projects cursor onto yard plane, moves 3D broom, and triggers leaf swirls within 0.46m. */
  handleMove(e) {
    if (!this.isActive || this.bowStarted) return;
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    if (!this.raycaster.ray.intersectPlane(this.plane, this.hitPt)) return;
    let cleared = 0;
    for (const lf of this.leaves) {
      if (!lf.userData.swept && Math.hypot(this.hitPt.x - lf.position.x, this.hitPt.z - lf.position.z) < 0.46) { lf.userData.swept = true; tetSfx.play("broom_sweep", 0.85, 130); }
      if (lf.userData.swept) cleared += 1;
    }
    this.hud.show(cleared < this.leaves.length ? i18n.pick(`🧹 Đang quét sạch sân Miếu Làng (${cleared}/${this.leaves.length} lá)`, `🧹 Sweeping the shrine terrace (${cleared}/${this.leaves.length} leaves)`) : i18n.pick("🙏 Sân Miếu sạch quang! Cúi đầu cầu bình an đầu xuân…", "🙏 Terrace spotless! Bowing respectfully for peace…"), (cleared / this.leaves.length) * 100);
    if (cleared >= this.leaves.length) {
      this.bowStarted = true; day23State.shrineSwept = true; this.broom.visible = false;
      this.playerCtrl.animState?.triggerBow();
      tetClockService.awardBonus("d23-shrine-sweep", 1, "Chăm chút Miếu Làng trang nghiêm", "Kept Village Shrine spotless");
      setTimeout(() => this.finish(), 1500);
    }
  }

  /** Animates 3D broom sweeping, VRM torso/arms, swirling leaves, and final bow. */
  update(dt, camera) {
    if (!this.isActive) return;
    const now = performance.now() * 0.008, vrm = this.playerCtrl.vrm;
    if (this.broom?.visible) {
      this.broom.position.lerp(new THREE.Vector3(this.hitPt.x, 0.96, this.hitPt.z), Math.min(1, dt * 14));
      this.broom.rotation.set(0.25, 0, Math.sin(now * 2) * 0.24);
    }
    for (const lf of this.leaves) {
      if (lf.userData.swept && lf.visible) { lf.position.y += dt * 1.4; lf.rotation.z += dt * 9; lf.scale.multiplyScalar(0.88); if (lf.scale.x < 0.08) lf.visible = false; }
    }
    if (this.bowStarted) { this.playerCtrl.animState?.update(dt, 0, false); }
    else {
      const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
      b("spine", 0.18, Math.sin(now) * 0.1, 0); b("leftUpperArm", 0.2, -0.7 + Math.sin(now) * 0.25, -1.0); b("rightUpperArm", 0.2, 0.7 - Math.sin(now) * 0.25, 1.0);
    }
    vrm.update(dt);
    camera.position.lerp(this.camGoal, Math.min(1, dt * 4)); camera.lookAt(50.6, 0.42, -47.8);
  }

  /** Cleans up broom mesh, restores standing broom & player control, and removes listeners. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; window.removeEventListener("pointermove", this.moveFn); window.removeEventListener("pointerdown", this.moveFn); window.removeEventListener("pointerdown", this.moveFn); window.removeEventListener("pointerdown", this.moveFn);
    if (this.broom) this.scene.remove(this.broom); if (this.staticBroom) this.staticBroom.visible = true;
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    this.hud.hide(); this.playerCtrl.standUp(); this.playerCtrl.cameraLockedByActivity = false;
    this.playerCtrl.cameraRig.allowPointerLock = true; this.playerCtrl.cameraRig.requestLock(); this.onComplete?.();
  }
}
