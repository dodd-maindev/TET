import * as THREE from "three";
import { NpcSmoothLocomotionHelper } from "./NpcSmoothLocomotionHelper.js";

/**
 * Computes continuous walk-to-idle limb blending, turn-in-place footstep arcs, vertical bounce,
 * pelvis twist, and turn banking so NPCs walk and pivot naturally like the player.
 */
export class NpcOrganicGaitHelper {
  /** Advances continuous gait blend, walkPhase, head turn look, and torso/hip offsets for one frame. */
  static update(npc, isWalking) {
    const p = npc.group.position;
    const g = npc._gait || (npc._gait = { walkBlend: 0, turnBlend: 0, activeBlend: 0, bobY: 0, swayX: 0, pitchLean: 0, torsoTwist: 0, bankRoll: 0 });
    const rawDt = npc._prevAnimElapsed == null ? (npc._lastDt || 1 / 60) : (npc.elapsed - npc._prevAnimElapsed);
    const dt = rawDt > 1e-5 ? Math.min(0.05, rawDt) : 0;
    if (dt > 0) { npc._lastDt = dt; npc._prevAnimElapsed = npc.elapsed; }
    const dx = p.x - npc.walkOrigin.x, dz = p.z - npc.walkOrigin.z, moved = Math.min(0.24, Math.hypot(dx, dz));
    const actualSpeed = dt > 1e-4 ? moved / dt : (npc._currentWalkSpeed || 0);
    const { yawVel, turnLookYaw } = NpcSmoothLocomotionHelper.getMetrics(npc);
    if (npc.isSeated) {
      g.walkBlend = g.turnBlend = g.activeBlend = g.bobY = g.swayX = g.pitchLean = g.torsoTwist = g.bankRoll = 0;
      npc.walkOrigin.copy(p);
      return g;
    }
    if (dt > 0) {
      const targetWalk = isWalking ? THREE.MathUtils.clamp(actualSpeed / 1.45, 0.28, 1.0) : 0;
      const targetTurn = (!isWalking && Math.abs(yawVel) > 0.22) ? THREE.MathUtils.clamp(Math.abs(yawVel) / 2.2, 0.28, 0.85) : 0;
      g.walkBlend += (targetWalk - g.walkBlend) * (1 - Math.exp(-dt * (targetWalk > g.walkBlend ? 9.0 : 10.0)));
      g.turnBlend += (targetTurn - g.turnBlend) * (1 - Math.exp(-dt * 10.0));
      if (isWalking && moved > 1e-5) {
        const dirSign = dx * Math.sin(npc.group.rotation.y) + dz * Math.cos(npc.group.rotation.y) < 0 ? -1 : 1;
        npc.walkPhase += dirSign * moved * Math.PI / (npc.limbs.hem ? 0.57 : 0.69);
      } else if (g.turnBlend > 0.05 && Math.abs(yawVel) > 0.12) {
        npc.walkPhase += Math.abs(yawVel) * dt * 2.4;
      }
      if (!npc.conversationHeld && !npc.isTalkingFlag) {
        const targetHead = (isWalking || g.turnBlend > 0.08) ? turnLookYaw : 0;
        npc.lookYaw = THREE.MathUtils.lerp(npc.lookYaw || 0, targetHead, 1 - Math.exp(-dt * 6.0));
      }
    }
    const phase = npc.walkPhase, wb = g.walkBlend, tb = g.turnBlend * (1 - wb);
    g.activeBlend = Math.max(wb, g.turnBlend * 0.65);
    g.bobY = Math.abs(Math.sin(phase)) * (0.024 * wb + 0.008 * tb);
    g.swayX = Math.cos(phase) * 0.011 * wb;
    g.pitchLean = 0.055 * wb;
    g.torsoTwist = -Math.sin(phase) * 0.065 * wb;
    g.bankRoll = THREE.MathUtils.clamp(-yawVel * 0.030 * wb, -0.085, 0.085);
    npc.walkOrigin.copy(p);
    return g;
  }

  /** Applies smooth walk + turn-in-place stepping limb poses; returns false when settled idle/busy. */
  static applyStandOrWalkLimbs(npc, isWalking) {
    const g = npc._gait || { walkBlend: 0, turnBlend: 0, activeBlend: 0, bobY: 0, bankRoll: 0 };
    const t = npc.elapsed, { head, hem, leftArm, rightArm, leftLeg, rightLeg, leftKnee, rightKnee } = npc.limbs;
    if (!npc.familyRig && npc.stylizedRoot) {
      npc.stylizedRoot.position.y = g.bobY;
      npc.stylizedRoot.rotation.z = g.bankRoll * 0.55;
    }
    if (g.activeBlend <= 0.015) {
      leftLeg.rotation.x = rightLeg.rotation.x = 0;
      if (leftKnee) leftKnee.rotation.x = 0;
      if (rightKnee) rightKnee.rotation.x = 0;
      return false;
    }
    if (!isWalking && npc.state === "busy" && npc.currentChoreAnim !== "idle" && g.walkBlend < 0.08 && g.turnBlend < 0.12) {
      leftLeg.rotation.x = rightLeg.rotation.x = 0;
      if (leftKnee) leftKnee.rotation.x = 0;
      if (rightKnee) rightKnee.rotation.x = 0;
      return false;
    }
    const wb = g.walkBlend, tb = g.turnBlend * (1 - wb), phase = npc.walkPhase;
    const legAmp = (hem ? 0.39 : 0.48) * wb + 0.21 * tb, kneeAmp = 0.54 * wb + 0.36 * tb;
    const sw = Math.sin(phase) * legAmp, lift = Math.cos(phase);
    const leftFlex = Math.max(0, -lift) ** 2 * kneeAmp, rightFlex = Math.max(0, lift) ** 2 * kneeAmp;
    leftLeg.rotation.x = sw - leftFlex * 0.48; rightLeg.rotation.x = -sw - rightFlex * 0.48;
    if (leftKnee) leftKnee.rotation.x = leftFlex;
    if (rightKnee) rightKnee.rotation.x = rightFlex;
    const idleMix = 1 - Math.min(1, g.activeBlend), armSwing = Math.sin(phase) * (0.31 * wb + 0.08 * tb);
    head.rotation.set(0.035 * wb + Math.cos(phase * 2) * 0.018 * wb + Math.sin(t * 2.2) * 0.05 * idleMix, sw * 0.08, 0);
    leftArm.rotation.set(0.12 * wb + 0.05 * idleMix - armSwing, 0, 0.08 * g.activeBlend + 0.065 * idleMix);
    const greet = npc.state === "greeting";
    rightArm.rotation.set(greet ? -1.68 : 0.12 * wb + 0.06 * idleMix + armSwing, 0, greet ? -0.35 + Math.sin(t * 9) * 0.25 : -0.08);
    return true;
  }
}