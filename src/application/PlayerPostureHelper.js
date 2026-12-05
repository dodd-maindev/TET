import * as THREE from "three";
import { SeatPathfinder } from "./SeatPathfinder.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";

const UPRIGHT_QUAT = new THREE.Quaternion();
const BREATH_EULER = new THREE.Euler();

/**
 * Drives obstacle-safe walk-to-seat routing, upright Mixamo Sitting.fbx poses, and cozy bed sleep poses.
 */
export class PlayerPostureHelper {
  /** Starts a smooth obstacle-free walk-up + Mixamo Sitting.fbx transition (or cozy tucked-in sleep pose). */
  static beginPosture(ctrl, posture, [sx, sy, sz], yaw, box = null) {
    const vrm = ctrl.vrm;
    if (!vrm) return;
    ctrl.velocity.set(0, 0, 0);
    if (posture === "lie") {
      ctrl.posture = "lie";
      ctrl.animState?.mixer.stopAllAction(); if (ctrl.animState) ctrl.animState.currentAction = null;
      vrm.scene.position.set(sx, sy, sz); vrm.scene.rotation.set(-Math.PI / 2, yaw, 0);
      const b = (n, rx, ry, rz) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(rx, ry, rz);
      b("spine", 0.04, 0, 0); b("chest", 0.05, 0, 0); b("neck", 0.12, 0, 0); b("head", 0.18, 0.04, 0);
      b("leftUpperArm", 0.04, 0, -1.44); b("rightUpperArm", 0.04, 0, 1.44);
      b("leftLowerArm", 0, -0.15, 0); b("rightLowerArm", 0, 0.15, 0);
      b("leftUpperLeg", -0.06, 0, 0.04); b("rightUpperLeg", -0.06, 0, -0.04);
      b("leftLowerLeg", 0.12, 0, 0); b("rightLowerLeg", 0.12, 0, 0);
      b("leftFoot", 0.58, 0, 0); b("rightFoot", 0.58, 0, 0);
      return;
    }
    const fx = sx + Math.sin(yaw) * 0.47, fz = sz + Math.cos(yaw) * 0.47;
    const waypoints = Array.isArray(box) && box[0]?.isVector3
      ? box
      : SeatPathfinder.findPath(vrm.scene.position.x, vrm.scene.position.z, fx, fz, sy, box || [sx - 0.28, sx + 0.28, sz - 0.28, sz + 0.28]);
    ctrl.seatPlan = { waypoints, yaw, baseY: sy };
    ctrl.posture = "sit_approach";
  }

  /** Begins smooth reverse Sitting.fbx stand-up or immediate reset if target coords are given. */
  static beginStandUp(ctrl, nx, nz) {
    const vrm = ctrl.vrm;
    if (!vrm) return;
    ctrl.seatPlan = null;
    if (nx != null && nz != null) { ctrl.posture = "stand"; vrm.scene.rotation.x = 0; vrm.scene.position.set(nx, 0, nz); ctrl.animState?.playClip("Idle"); return; }
    if (ctrl.posture === "sit" && ctrl.animState?.playSitTransition(true)) { tetSfx.play("chair_sit", 0.75); ctrl.posture = "stand_up"; return; }
    ctrl.posture = "stand"; vrm.scene.rotation.x = 0;
    vrm.scene.position.y = ctrl.isIndoor ? 0 : (ctrl.collisionSystem?.getGroundHeight(vrm.scene.position.x, vrm.scene.position.z) || 0);
    ctrl.animState?.playClip("Idle");
  }

  /** Advances seat walk-up, removes Mixamo's sideways head tilt once seated, and updates reverse stand-up. */
  static updatePosture(ctrl, dt) {
    const vrm = ctrl.vrm, pos = vrm.scene.position;
    if (ctrl.posture === "sit_approach" && ctrl.seatPlan) {
      if (ctrl.seatPlan.waypoints.length > 0) {
        const target = ctrl.seatPlan.waypoints[0], dx = target.x - pos.x, dz = target.z - pos.z, dist = Math.hypot(dx, dz);
        if (dist > 0.06) {
          const step = Math.min(dist, 2.15 * dt); pos.x += (dx / dist) * step; pos.z += (dz / dist) * step; pos.y = ctrl.seatPlan.baseY;
          ctrl.turnToward(new THREE.Vector3(dx, 0, dz), 14, dt); ctrl.animState?.update(dt, 2.0, false); return;
        }
        ctrl.seatPlan.waypoints.shift(); if (ctrl.seatPlan.waypoints.length > 0) return;
      }
      const diff = Math.atan2(Math.sin(ctrl.seatPlan.yaw - vrm.scene.rotation.y), Math.cos(ctrl.seatPlan.yaw - vrm.scene.rotation.y));
      if (Math.abs(diff) > 0.07) { vrm.scene.rotation.y += diff * Math.min(1, dt * 14); ctrl.animState?.update(dt, 0, false); return; }
      vrm.scene.rotation.y = ctrl.seatPlan.yaw; ctrl.posture = "sit"; tetSfx.play("chair_sit", 0.75); ctrl.animState?.playSitTransition(false); return;
    }
    if (ctrl.posture === "stand_up") {
      ctrl.animState?.mixer.update(dt);
      const sitAct = ctrl.animState?.actions.get("Sit");
      if (!sitAct || sitAct.time <= 0.16) { ctrl.posture = "stand"; ctrl.animState?.playClip("Idle"); }
      return;
    }
    if (ctrl.posture === "sit") {
      ctrl.animState?.mixer.update(dt);
      const sitTime = ctrl.animState?.actions.get("Sit")?.time || 0;
      const straighten = Math.min(1, Math.max(0, (sitTime - 1.9) / 0.85));
      if (straighten > 0) {
        // Compensate Mixamo Sitting.fbx backward hips tilt (-18.4 deg) so torso & head sit upright
        for (const [boneName, pitch] of [["spine", 0.22], ["chest", 0.14], ["neck", 0.0], ["head", 0.02 + Math.sin(ctrl.elapsed * 1.4) * 0.015]]) {
          const node = vrm.humanoid?.getNormalizedBoneNode(boneName);
          if (node) { BREATH_EULER.set(pitch, 0, 0); node.quaternion.slerp(UPRIGHT_QUAT.setFromEuler(BREATH_EULER), straighten); }
        }
      }
    }
  }

  /** Applies a calm 2.3s Vietnamese polite bow with clasped hands when Mixamo Bow FBX is not present. */
  static applyProceduralBow(vrm, t) {
    if (!vrm || t < 0 || t >= 2.3) return false;
    const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
    const w = t < 0.75 ? smooth(t / 0.75) : t < 1.45 ? 1 : 1 - smooth((t - 1.45) / 0.85);
    const poses = [["spine", 0.26, 0, 0], ["chest", 0.24, 0, 0], ["neck", 0.14, 0, 0], ["head", 0.16, 0, 0], ["leftUpperArm", 0.16, -0.46, -1.16], ["rightUpperArm", 0.16, 0.46, 1.16], ["leftLowerArm", 0, -0.78, 0], ["rightLowerArm", 0, 0.78, 0]];
    for (const [name, rx, ry, rz] of poses) { const node = vrm.humanoid?.getNormalizedBoneNode(name); if (node) { BREATH_EULER.set(rx, ry, rz); node.quaternion.slerp(UPRIGHT_QUAT.setFromEuler(BREATH_EULER), w); } }
    return true;
  }
}
