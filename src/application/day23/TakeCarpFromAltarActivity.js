import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { ALTAR_COORDS } from "../../infrastructure/interior/AncestralAltarBuilder.js";
import { Day23AltarTrayBuilder } from "../../infrastructure/day23/Day23AltarTrayBuilder.js";
import { PlayerCarryPropHelper } from "../PlayerCarryPropHelper.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const smooth = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * c * (c * (c * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Embodied 3D animation for walking up to Ban Tho Gia Tien, reaching both hands to the exact
 * world position of the red carp basin on the offering tray, and smoothly lifting it to carry.
 */
export class TakeCarpFromAltarActivity {
  /** Initializes reach/lift timers, target vectors, and detached animated carry basin. */
  constructor() { this.isActive = false; this.phase = "idle"; this.t = 0; this.basinPos = new THREE.Vector3(); this.carryPos = new THREE.Vector3(); this.tempBasin = null; }

  /** Starts walking smoothly to the exact carp basin spot on Ban Tho before lifting it down. */
  start({ interiorScene, camera, playerCtrl, carpItem, hudBanner }) {
    if (this.isActive || !playerCtrl?.vrm || !carpItem?.mesh) return;
    carpItem.mesh.updateWorldMatrix(true, false);
    carpItem.mesh.getWorldPosition(this.basinPos);
    const standX = THREE.MathUtils.clamp(this.basinPos.x, -1.25, 1.35), standZ = ALTAR_COORDS.BOW_STAND_Z;
    this.carryPos.set(standX, 1.075, standZ - 0.34);
    Object.assign(this, { isActive: true, phase: "walk", t: 0, scene: interiorScene, camera, playerCtrl, carpItem, hud: hudBanner, standX, standZ, swapped: false });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.cameraLockedByActivity = true;
    hudBanner?.show(i18n.pick("🐟 Đang tiến lại gần Ban Thờ thỉnh chậu cá chép đỏ xuống…", "🐟 Stepping up to the Altar to lift the red carp basin…"), 20);
  }

  /** Applies smooth FK reach-to-altar blending into the exact two-handed PlayerCarryPropHelper grip. */
  applyArmPose(vrm, reachW, carryW) {
    const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    const lU = [lerp(0.18 * reachW, 0.026, carryW), lerp(-1.35 * reachW, -0.692, carryW), lerp(-0.36 * reachW, -1.010, carryW)];
    const rU = [lerp(0.18 * reachW, 0.026, carryW), lerp(1.35 * reachW, 0.692, carryW), lerp(0.36 * reachW, 1.010, carryW)];
    b("spine", 0.16 * reachW * (1 - carryW), 0, 0);
    b("leftUpperArm", lU[0], lU[1], lU[2]); b("rightUpperArm", rU[0], rU[1], rU[2]);
    b("leftLowerArm", 0, lerp(-0.22 * reachW, -1.018, carryW), 0); b("rightLowerArm", 0, lerp(0.22 * reachW, 1.018, carryW), 0);
    b("leftHand", 0, 0, -0.16 * (reachW + carryW)); b("rightHand", 0, 0, 0.16 * (reachW + carryW));
  }

  /** Drives walk -> reach to exact basin coords -> lift back to chest carry -> seamless handoff. */
  update(dt, camera) {
    if (!this.isActive) return;
    const vrm = this.playerCtrl.vrm, pos = vrm.scene.position;
    camera.position.lerp(new THREE.Vector3(this.standX + 1.38, 1.78, -3.18), Math.min(1, dt * 3.8));
    camera.lookAt(this.basinPos.x, 1.24, this.basinPos.z + 0.12);
    if (this.phase === "walk") {
      const dx = this.standX - pos.x, dz = this.standZ - pos.z, d = Math.hypot(dx, dz);
      if (d > 0.09) {
        const s = Math.min(d, 2.0 * dt); pos.x += (dx / d) * s; pos.z += (dz / d) * s;
        this.playerCtrl.turnToward(new THREE.Vector3(dx, 0, dz), 9, dt); this.playerCtrl.animState?.update(dt, 1.4, false);
        vrm.update(dt); return;
      }
      pos.set(this.standX, 0, this.standZ); this.playerCtrl.animState?.playClip("Idle", false, 1.0);
      this.phase = "reach"; this.t = 0; vrm.update(dt); return;
    }
    this.t += dt;
    const yaw = Math.atan2(this.basinPos.x - this.standX, this.basinPos.z - this.standZ);
    vrm.scene.rotation.y += Math.atan2(Math.sin(yaw - vrm.scene.rotation.y), Math.cos(yaw - vrm.scene.rotation.y)) * Math.min(1, dt * 8);
    this.playerCtrl.animState?.playClip("Idle", false, 1.0);
    if (this.phase === "reach") {
      const u = smooth(this.t / 0.72);
      this.applyArmPose(vrm, u, 0);
      if (this.t >= 0.72) {
        this.carpItem.mesh.visible = false; tetSfx.play("water_slosh");
        this.tempBasin = Day23AltarTrayBuilder.createCarpBasin();
        this.tempBasin.position.copy(this.basinPos); this.tempBasin.scale.setScalar(ALTAR_COORDS.TRAY_SCALE);
        this.scene.add(this.tempBasin); this.phase = "lift"; this.t = 0;
      }
    } else if (this.phase === "lift") {
      const u = smooth(this.t / 0.88);
      this.applyArmPose(vrm, 1, u);
      if (this.tempBasin) {
        this.tempBasin.position.lerpVectors(this.basinPos, this.carryPos, u);
        this.tempBasin.position.y += Math.sin(u * Math.PI) * 0.14;
        this.tempBasin.scale.setScalar(lerp(ALTAR_COORDS.TRAY_SCALE, 1.45, u));
      }
      this.hud?.show(i18n.pick("🐟 Đang nhẹ nhàng nhấc chậu cá chép đỏ xuống bưng bằng hai tay…", "🐟 Lifting the red carp basin gently into both hands…"), 55 + u * 45);
      if (this.t >= 0.88) this.finish();
    }
    vrm.update(dt);
  }

  /** Completes the pickup seamlessly into PlayerCarryPropHelper with zero pop. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; this.phase = "idle";
    if (this.tempBasin) { this.scene.remove(this.tempBasin); this.tempBasin = null; }
    day23State.carpPickedFromAltar = true;
    this.playerCtrl.posture = "stand"; this.playerCtrl.cameraLockedByActivity = false;
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    PlayerCarryPropHelper.syncCarpBasinCarry(this.playerCtrl, 0, 0);
    this.hud?.show(i18n.pick("🐟 Đã bưng chậu cá chép đỏ từ Ban Thờ! Mang ra Bến Sông thả tiễn Ông Táo trước 12:00 nhé.", "🐟 Holding the red carp basin from the altar! Bring it to the River Dock before 12:00."), 100);
    setTimeout(() => this.hud?.hide(), 2800);
  }
}
