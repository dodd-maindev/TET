import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23CompanionDialogues } from "../../domain/day23/Day23CompanionDialogues.js";
import { Day23BambooPoleBuilder } from "../../infrastructure/day23/Day23BambooPoleBuilder.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const UP = new THREE.Vector3(0, 1, 0);

/**
 * Coordinates two-person cooperative bamboo carrying: tail-pickup floor guide, 1:1 walk/sprint
 * pace matching, symmetric midpoint shoulder balance, gentle head-glance back & non-blocking reminders.
 */
export class Day23BambooCarryHelper {
  /** Maximum shoulder-to-shoulder carry spacing before Dad waits for the player. */
  static get MAX_CARRY_DIST() { return 3.55; }

  /** Initializes reusable 5.0m leafy bamboo pole, floor ring, scratch vectors & state. */
  constructor(scene, hud = null) {
    this.hud = hud;
    const { pole, pickupRing } = Day23BambooPoleBuilder.build(scene);
    this.pole = pole; this.pickupRing = pickupRing;
    this._dadSh = new THREE.Vector3(); this._plrSh = new THREE.Vector3(); this._dir = new THREE.Vector3();
    this._fwd = new THREE.Vector3(); this._mid = new THREE.Vector3();
    this._goalPos = new THREE.Vector3(); this._goalQuat = new THREE.Quaternion();
    this.reset();
  }

  /** Resets shoulder-carry engagement, smoothing state, ring prompt, head glance & timers. */
  reset() { this.engaged = false; this.engageBlend = 0; this.waitTimer = 0; this.reminding = false; this._hasPolePose = false; this._promptShown = false; this.headGlance = 0; this.pickupRing.visible = false; }

  /** Hides pickup ring and celebrates arriving back at the courtyard ready to erect Cay Neu. */
  onDelivered() { tetSfx.play("bamboo_drop"); this.pickupRing.visible = false; this.headGlance = 0; this.hud?.show?.(i18n.pick("🎍 Hai bố con đã vác tre về tới sân! Lại gần cây tre nhấn [F] để trang trí và dựng Cây Nêu nhé!", "🎍 Bamboo arrived home! Approach the pole and press [F] to raise the Cay Neu!"), 100); setTimeout(() => this.hud?.hide?.(), 4200); }

  /** Delegates seamless 1:1 walk/sprint carry speed calculation to Day23BambooPoleBuilder. */
  computeWalkSpeed(dad, playerCtrl, playerPose, nextWp) {
    return Day23BambooPoleBuilder.computeWalkSpeed(dad, playerCtrl, playerPose, nextWp, Day23BambooCarryHelper.MAX_CARRY_DIST);
  }

  /** Handles tail pickup behind Dad, wait/reminder with over-the-shoulder glance & auto-dismiss. */
  handleCarryStep(dad, playerCtrl, playerPose, dialogue, dt, nextWp = null) {
    const dx = playerPose.x - dad.group.position.x, dz = playerPose.z - dad.group.position.z;
    const dist = Math.hypot(dx, dz), moving = (playerCtrl?.velocity?.length?.() || 0) > 0.25;
    if (!this.engaged) {
      this.pickupRing.position.set(dad.group.position.x - 1.5, 0.09, dad.group.position.z + 0.85);
      this.pickupRing.visible = true; this.pickupRing.scale.setScalar(1 + Math.sin(performance.now() * 0.006) * 0.08);
      if (!this._promptShown) { this._promptShown = true; this.hud?.show?.(i18n.pick("🎍 Lại gần vòng sáng sau lưng Bố để đỡ đuôi tre lên vai cùng Bố về sân!", "🎍 Step onto the glowing spot behind Dad to lift the bamboo onto your shoulder!"), 15); }
      if (dist < 3.0) { this.engaged = true; this.waitTimer = 0; this.pickupRing.visible = false; tetSfx.play("bamboo_pickup"); this.hud?.show?.(i18n.pick("🎍 Đã vác tre lên vai cùng Bố! Đi theo Bố (giữ Shift để đi nhanh) về sân dựng Cây Nêu nhé!", "🎍 Bamboo shouldered! Walk or hold Shift to carry it home with Dad!"), 25); setTimeout(() => this.hud?.hide?.(), 4500); return "carry"; }
      if (nextWp) dad.turnToward(nextWp[0] - dad.group.position.x, nextWp[1] - dad.group.position.z, dt * 6);
      dad.elapsed += dt; dad.animateLimbs(false); this.update(dad, playerCtrl, dt, playerPose, true); return "wait";
    }
    this.pickupRing.visible = false;
    if (this.reminding) {
      if (moving || dist < Day23BambooCarryHelper.MAX_CARRY_DIST) { this.reminding = false; this.waitTimer = 0; dad.setTalking(false); if (dialogue?.isOpen && dialogue.allowMovement) dialogue.close(); return dist < Day23BambooCarryHelper.MAX_CARRY_DIST ? "carry" : "wait"; }
      dad.elapsed += dt; dad.animateLimbs(false); this.update(dad, playerCtrl, dt, playerPose, true); return "wait";
    }
    if (dist >= Day23BambooCarryHelper.MAX_CARRY_DIST) {
      dad.elapsed += dt; dad.animateLimbs(false); this.update(dad, playerCtrl, dt, playerPose, true);
      if (!moving && dialogue && !dialogue.isOpen && (this.waitTimer -= dt) <= 0) { this.reminding = true; dad.setTalking(true); dialogue.startDialogue(Day23CompanionDialogues.getDadBambooWaitLines(playerCtrl?.playerName || "con"), () => { dad.setTalking(false); if (this.reminding) { this.reminding = false; this.waitTimer = 2.0; } }, { allowMovement: true }); }
      return "wait";
    }
    this.waitTimer = 0; return "carry";
  }

  /** Syncs symmetric damped bamboo pole on top of both shoulders & gentle head glance. */
  update(dad, playerCtrl, dt = 0.016, playerPose = null, lookBack = false) {
    const show = Boolean(day23State.isDay23 && day23State.bambooSelected && !day23State.bambooDelivered && !playerCtrl?.isIndoor && dad?.group?.visible);
    this.pole.visible = show; if (!show || this.engaged) this.pickupRing.visible = false; if (!show) { this._hasPolePose = false; return; }
    const dPos = dad.group.position, dy = dad.group.rotation.y, bob = Math.sin((dad.elapsed || 0) * 7.5) * 0.014;
    this._dadSh.set(dPos.x - Math.cos(dy) * 0.22, dPos.y + 1.48 + bob, dPos.z + Math.sin(dy) * 0.22);
    this._fwd.set(Math.sin(dy), 0.05, Math.cos(dy)).normalize();
    const vrm = playerCtrl?.vrm, pPos = vrm?.scene?.position, dist = pPos ? Math.hypot(pPos.x - dPos.x, pPos.z - dPos.z) : 99;
    if (pPos && playerCtrl.posture === "stand" && (this.engaged || dist < 3.0) && dist < 4.6 && dist > 0.55) {
      this.engageBlend = Math.min(1, this.engageBlend + dt * 3.2); const py = vrm.scene.rotation.y;
      this._plrSh.set(pPos.x - Math.cos(py) * 0.20, pPos.y + 1.38 + bob, pPos.z + Math.sin(py) * 0.20);
      this._dir.subVectors(this._dadSh, this._plrSh).normalize(); if (this._dir.dot(this._fwd) < 0.15) this._dir.lerp(this._fwd, 0.85).normalize();
      this._mid.addVectors(this._dadSh, this._plrSh).multiplyScalar(0.5);
      this._goalPos.copy(this._mid).addScaledVector(this._dir, -2.5); this._goalQuat.setFromUnitVectors(UP, this._dir);
      const upper = vrm.humanoid?.getNormalizedBoneNode("rightUpperArm"), lower = vrm.humanoid?.getNormalizedBoneNode("rightLowerArm"), b = this.engageBlend;
      if (upper && lower) { upper.rotation.set(0.06 * b, 0.58 * b, 0.18 * b); lower.rotation.set(0, 1.42 * b, -0.35 * b); vrm.update(0); }
    } else { this._goalPos.copy(this._dadSh).addScaledVector(this._fwd, -2.5); this._goalQuat.setFromUnitVectors(UP, this._fwd); }
    const alpha = this._hasPolePose ? 1 - Math.exp(-Math.min(dt, 0.05) * 12) : 1;
    this.pole.position.lerp(this._goalPos, alpha); this.pole.quaternion.slerp(this._goalQuat, alpha); this._hasPolePose = true;
    if (dad.limbs?.rightArm) { dad.limbs.rightArm.rotation.set(-1.95, 0, -0.18); dad.limbs.leftArm?.rotation.set(-0.2, 0, -0.1); }
    Day23BambooPoleBuilder.applyHeadGlance(this, dad, playerPose, dt, lookBack);
  }
}
