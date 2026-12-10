import * as THREE from "three";
import { FireworkPropFactory } from "../../infrastructure/fireworks/FireworkPropFactory.js";
import { FireworkBurstPatterns } from "../../infrastructure/fireworks/FireworkBurstPatterns.js";
import { VrmFireworkPoseLibrary } from "../../infrastructure/fireworks/VrmFireworkPoseLibrary.js";
import { FireworkCameraDirector } from "./FireworkCameraDirector.js";
import { FireworkShowChoreographer } from "./FireworkShowChoreographer.js";
import { FireworkPointerInputHelper } from "./FireworkPointerInputHelper.js";
import { FireworkGroundRitualStepper } from "./FireworkGroundRitualStepper.js";
import { fireworkSfx } from "../../infrastructure/audio/FireworkSoundSynthesizer.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const _tip = new THREE.Vector3(), _prevTip = new THREE.Vector3(), _fusePos = new THREE.Vector3();

/**
 * Orchestrates all 4 Vietnamese Tet firework experiences: interactive sparkler play and grounded
 * take-out -> deep squat placement -> fuse ignition -> stand-up retreat -> sky-framing admiration.
 */
export class FireworkShowDirector {
  /** Initializes particle pool link, camera director, choreographer, and pointer input helper. */
  constructor({ scene, playerController, collisionSystem, particles, hud = null }) {
    Object.assign(this, { scene, playerCtrl: playerController, collisionSystem, particles, hud, isActive: false, itemId: null, phase: "idle", t: 0, baseHipsY: 1.0226, cam: new FireworkCameraDirector(), choreo: new FireworkShowChoreographer(particles), launcher: null, sparkler: null, lighter: null, dropPos: new THREE.Vector3(), stepGoal: new THREE.Vector3() });
    this.pointer = new FireworkPointerInputHelper(this);
  }

  /** Starts holding a sparkler or the 5-beat take-out, squat, light, stand & watch ground flow. */
  start(itemId, camera = null) {
    if (this.isActive || !this.playerCtrl?.vrm?.scene) return false;
    this.cameraRef = camera || this.playerCtrl.cameraRig?.camera;
    const vrm = this.playerCtrl.vrm, p = vrm.scene.position, yaw = vrm.scene.rotation.y;
    this.baseHipsY = vrm.humanoid?.getNormalizedBoneNode("hips")?.position?.y || 1.0226;
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = false;
    this.playerCtrl.velocity.set(0, 0, 0); this.playerCtrl.posture = "busy_3d"; this.playerCtrl.cameraLockedByActivity = true;
    this.yaw = yaw; this.cam.reset(); this.pointer.reset(); this.isActive = true; this.itemId = itemId; this.t = 0;

    if (itemId === "sparkler") {
      this.phase = "sparkler"; this.sparkler = FireworkPropFactory.createSparklerProp();
      vrm.humanoid?.getRawBoneNode("rightHand")?.add(this.sparkler); this.sparkler.position.set(-0.07, -0.015, 0.01); this.sparkler.rotation.set(0, 0, Math.PI / 2);
      this.sparkler.userData.tip.getWorldPosition(_prevTip); fireworkSfx.setSparklerActive(true);
      this.hud?.setPrompt(i18n.pick("✨ Đang cầm pháo bông · Di chuột/chạm để vẫy sáng · [ESC] cất", "✨ Holding sparkler · Move pointer to wave · [ESC] finish")); return true;
    }
    const fx = Math.sin(yaw), fz = Math.cos(yaw), prof = FireworkCameraDirector.getProfile(itemId);
    this.dropPos.set(p.x + fx * 0.60, this.collisionSystem?.getGroundHeight(p.x + fx * 0.60, p.z + fz * 0.60) ?? p.y, p.z + fz * 0.60);
    this.collisionSystem?.resolvePosition(this.dropPos, 0.25);
    this.launcher = FireworkPropFactory.createLauncherById(itemId); this.launcher.position.copy(this.dropPos); this.launcher.rotation.y = yaw; this.scene.add(this.launcher);
    this.lighter = FireworkPropFactory.createLighterStickProp(); this.lighter.visible = false; vrm.humanoid?.getRawBoneNode("rightHand")?.add(this.lighter);
    this.lighter.position.set(-0.06, -0.01, 0.01); this.lighter.rotation.set(0, 0, Math.PI / 2);
    this.stepGoal.copy(FireworkCameraDirector.findRetreatSpot(this.dropPos, yaw, prof.stepBack, this.collisionSystem));
    this.phase = "take_out"; this.hud?.setPrompt(i18n.pick("🎆 Đang lấy pháo hoa ra đặt xuống sân… ([ESC] dừng)", "🎆 Taking out fireworks to place safely… ([ESC] stop)")); return true;
  }

  /** Updates sparkler burn/sparks or delegates grounded 5-beat firework sequence and cinema camera. */
  update(dt, camera) {
    if (!this.isActive || !this.playerCtrl?.vrm) return;
    this.t += dt; const vrm = this.playerCtrl.vrm, pos = vrm.scene.position;
    if (this.phase === "sparkler") {
      VrmFireworkPoseLibrary.applySparklerWave(vrm, this.t, this.pointer.x, this.pointer.y);
      const frac = Math.min(1, this.t / 22), ud = this.sparkler.userData;
      ud.coat.scale.y = Math.max(0.02, 1 - frac); ud.coat.position.y = 0.12 + 0.11 * (1 - frac); ud.tip.position.y = 0.12 + 0.22 * (1 - frac);
      vrm.update(dt); vrm.scene.updateMatrixWorld(true); ud.tip.getWorldPosition(_tip);
      FireworkBurstPatterns.emitSparklerSparks(this.particles, _tip, _prevTip, dt); _prevTip.copy(_tip);
      this.cam.update(camera, dt, { itemId: "sparkler", phase: "watch", playerPos: pos, launcherPos: pos, yaw: this.yaw, collisionSystem: this.collisionSystem });
      if (frac >= 1) this.stop();
      return;
    }
    FireworkGroundRitualStepper.step(this, dt);
    if (this.launcher?.userData?.fuseTip?.visible) { this.launcher.userData.fuseTip.getWorldPosition(_fusePos); FireworkBurstPatterns.emitFuseSparks(this.particles, _fusePos, dt); }
    vrm.update(dt);
    this.cam.update(camera, dt, { itemId: this.itemId, phase: this.phase, playerPos: pos, launcherPos: this.dropPos, yaw: this.yaw, collisionSystem: this.collisionSystem });
  }

  /** Restores standing hips/legs, cleans up props, restores 42-deg FOV, and returns player control. */
  stop() {
    if (!this.isActive) return;
    this.isActive = false; this.phase = "idle"; fireworkSfx.setSparklerActive(false);
    if (this.playerCtrl?.vrm) VrmFireworkPoseLibrary.resetLegs(this.playerCtrl.vrm, this.baseHipsY);
    if (this.sparkler) { this.sparkler.parent?.remove(this.sparkler); this.sparkler = null; }
    if (this.lighter) { this.lighter.parent?.remove(this.lighter); this.lighter = null; }
    if (this.launcher) { this.scene.remove(this.launcher); this.launcher = null; }
    this.cam.restore(this.cameraRef); this.hud?.setPrompt(null);
    if (!this.playerCtrl) return;
    this.playerCtrl.posture = "stand"; this.playerCtrl.cameraLockedByActivity = false;
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    this.playerCtrl.vrm?.expressionManager?.setValue("happy", 0); this.playerCtrl.animState?.playClip("Idle"); this.playerCtrl.cameraRig?.requestLock();
  }
}
