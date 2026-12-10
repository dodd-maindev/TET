import * as THREE from "three";
import { VrmFireworkPoseLibrary } from "../../infrastructure/fireworks/VrmFireworkPoseLibrary.js";
import { FireworkCameraDirector } from "./FireworkCameraDirector.js";
import { NpcSmartDetourStepper } from "../npc/NpcSmartDetourStepper.js";
import { fireworkSfx } from "../../infrastructure/audio/FireworkSoundSynthesizer.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
const _lh = new THREE.Vector3(), _rh = new THREE.Vector3(), _mid = new THREE.Vector3();

/**
 * Steps the grounded 5-beat firework sequence: take out box in hands -> deep squat & place ->
 * squat to light right-side fuse -> stand cleanly up -> on-foot step-back -> sky-admiring finale.
 */
export class FireworkGroundRitualStepper {
  /** Locks the carried firework box onto the world midpoint of Alice's VRM hands during carry/drop. */
  static syncLauncherInHands(vrm, launcher, dropPos, blendToDrop = 0) {
    vrm.update(0.016); vrm.scene.updateMatrixWorld(true);
    vrm.humanoid?.getRawBoneNode("leftHand")?.getWorldPosition(_lh);
    vrm.humanoid?.getRawBoneNode("rightHand")?.getWorldPosition(_rh);
    _mid.copy(_lh).add(_rh).multiplyScalar(0.5); _mid.y -= 0.08;
    launcher.position.lerpVectors(_mid, dropPos, blendToDrop);
  }

  /** Advances the active ground phase and updates VRM pose, launcher, lighter, and retreat motion. */
  static step(d, dt) {
    const vrm = d.playerCtrl.vrm, pos = vrm.scene.position;
    if (d.phase === "take_out") {
      VrmFireworkPoseLibrary.applyTakeOutBox(vrm, smooth(d.t / 0.85), d.baseHipsY);
      this.syncLauncherInHands(vrm, d.launcher, d.dropPos, 0);
      if (d.t >= 0.90) { d.phase = "place"; d.t = 0; }
    } else if (d.phase === "place") {
      const u = smooth(d.t / 1.35);
      VrmFireworkPoseLibrary.applyCrouchPlace(vrm, u, d.baseHipsY);
      this.syncLauncherInHands(vrm, d.launcher, d.dropPos, smooth((u - 0.15) / 0.85));
      if (d.t >= 1.25 && !d.launcher.userData.placedSfx) { d.launcher.userData.placedSfx = true; tetSfx.play("altar_place"); }
      if (d.t >= 1.40) { d.phase = "ignite"; d.t = 0; d.lighter.visible = true; d.hud?.setPrompt(i18n.pick("🔥 Ngồi xuống châm ngòi pháo hoa… ([ESC] dừng)", "🔥 Squatting to light the firework fuse… ([ESC] stop)")); }
    } else if (d.phase === "ignite") {
      VrmFireworkPoseLibrary.applyIgniteFuse(vrm, 1, smooth(d.t / 0.95), d.baseHipsY);
      if (d.t >= 0.90 && !d.launcher.userData.fuseLit) { d.launcher.userData.fuseLit = true; d.launcher.userData.fuseTip.visible = true; fireworkSfx.playFuseFizz(3.2); }
      if (d.t >= 1.75) { d.phase = "stand_up"; d.t = 0; d.lighter.visible = false; }
    } else if (d.phase === "stand_up") {
      const u = smooth(d.t / 0.70);
      VrmFireworkPoseLibrary.applyIgniteFuse(vrm, 1 - u, Math.max(0, 1 - u * 2), d.baseHipsY);
      if (d.t >= 0.72) { VrmFireworkPoseLibrary.resetLegs(vrm, d.baseHipsY); d.phase = "step_back"; d.t = 0; }
    } else if (d.phase === "step_back") {
      const res = NpcSmartDetourStepper.stepToward(pos, d.stepGoal.x, d.stepGoal.z, 3.15, dt, d.collisionSystem, 0.36);
      pos.y = d.collisionSystem?.getGroundHeight(pos.x, pos.z) ?? pos.y;
      if (res.dist > 0.32 && d.t < 5.4) { d.playerCtrl.turnToward(new THREE.Vector3(res.steerX, 0, res.steerZ), 10, dt); d.playerCtrl.animState?.update(dt, 3.0, false); }
      else {
        d.playerCtrl.turnToward(new THREE.Vector3(d.dropPos.x - pos.x, 0, d.dropPos.z - pos.z), 12, dt);
        d.phase = "watch"; d.t = 0; d.launcher.userData.fuseTip.visible = false;
        const viewYaw = Math.atan2(d.dropPos.x - pos.x, d.dropPos.z - pos.z);
        d.choreo.start(d.itemId, d.launcher, viewYaw);
        d.hud?.setPrompt(i18n.pick("🎆 Ngắm pháo hoa rực sáng · Kéo chuột để xoay góc nhìn · [ESC] kết thúc", "🎆 Watch the fireworks · Drag to look around · [ESC] finish"));
      }
    } else if (d.phase === "watch") {
      d.playerCtrl.turnToward(new THREE.Vector3(d.dropPos.x - pos.x, 0, d.dropPos.z - pos.z), 8, dt);
      const isCheering = (d.itemId === "grand-finale" && d.choreo.elapsed > 14.5) || (d.itemId === "chrysanthemum" && d.choreo.elapsed > 12.5);
      VrmFireworkPoseLibrary.applyAdmireSky(vrm, d.t, FireworkCameraDirector.getProfile(d.itemId).skyPitch, isCheering ? 1 : 0, d.baseHipsY);
      if (d.choreo.update(dt)) d.stop();
    }
  }
}
