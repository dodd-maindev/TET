import { SOFA_HEIGHT } from "../../domain/TeaRoom.js";
import { CozyFamilyRig } from "../../infrastructure/npc/CozyFamilyRig.js";
import * as THREE from "three";
import { StylizedNpcAvatarFactory } from "../../infrastructure/npc/StylizedNpcAvatarFactory.js";
import { NpcPropFactory } from "../../infrastructure/npc/NpcPropFactory.js";
import { NpcChoreAnimator } from "./NpcChoreAnimator.js";
import { NameplateSpriteFactory } from "../../infrastructure/NameplateSpriteFactory.js";
import { SpeechBubbleSpriteFactory } from "../../infrastructure/SpeechBubbleSpriteFactory.js";
import { VrmCharacterLoader } from "../../infrastructure/VrmCharacterLoader.js";
import { NpcObstacleAvoidanceHelper } from "./NpcObstacleAvoidanceHelper.js";
import { NpcSmoothLocomotionHelper } from "./NpcSmoothLocomotionHelper.js";
import { NpcOrganicGaitHelper } from "./NpcOrganicGaitHelper.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { TetEntityLocaleHelper } from "../../infrastructure/i18n/TetEntityLocaleHelper.js";
import { NpcEntity } from "../../domain/entity/NpcEntity.js";

/**
 * Controls an individual Tet Village NPC with busy chores, brief greeting, and multi-waypoint walking.
 */
export class NpcCharacterAgent {
  /** Spawns a stylized NPC (auto-upgrading to VRM or Cozy GLB if configured) with nameplate and prop. */
  constructor({ id, name, role, propType = null, homePos, greetPos, optionalVrmUrl, avatar, cozyModel = null, disableShadows = false, scene }) {
    this.id = id; this.name = name; this.role = role;
    this.cozyModel = cozyModel; this.disableShadows = disableShadows;
    this.homePos = new THREE.Vector3(...homePos); this.greetPos = new THREE.Vector3(...greetPos);
    this.taskPath = []; this.taskYaw = 0; this.seatOnArrive = false;
    this.state = "busy"; this.isSeated = false; this.isTalkingFlag = false; this.hasSpecialHint = false;
    this.walkPhase = 0; this.walkOrigin = new THREE.Vector3(...homePos);
    this.elapsed = Math.random() * 6; this.vrm = null;
    this.pendingSeat = null; this._lastDt = 1 / 60; this._lastCornerAngle = 0; this._currentWalkSpeed = 0;

    this.group = new THREE.Group(); this.group.position.copy(this.homePos);
    this.entity = new NpcEntity({ id: this.id, role: this.role, domain: scene?.userData?.isVillageScene ? "outdoor" : "indoor", controller: this, meshRoot: this.group, radius: id === "d23-bebi" ? 0.22 : 0.28, personalBuffer: id === "d23-bebi" ? 0.02 : 0.07, personalSpace: id === "d23-bebi" ? 0.56 : 0.70 });
    const { root, limbs } = StylizedNpcAvatarFactory.create(role, propType);
    this.stylizedRoot = root; this.limbs = limbs; this.contactShadow = limbs.contactShadow;
    const dynSh = Boolean(scene?.userData?.dynamicCharacterShadows);
    root.traverse((o) => { if (o.isMesh && o.userData?.isDynamicCharacterShadow) o.castShadow = dynSh; });
    if (this.contactShadow) { this.contactShadow.traverse((o) => { if (o.userData?.isFakeCastStreak) o.visible = !dynSh; }); this.group.add(this.contactShadow); }
    this.group.add(root);
    const displayLabel = () => (i18n.isEn() ? TetEntityLocaleHelper.localizeNpcName(name) : name);
    this.nameplate = NameplateSpriteFactory.create(displayLabel());
    i18n.onChange(() => NameplateSpriteFactory.updateSpriteText(this.nameplate, displayLabel()));
    this.nameplate.position.y = role === "dad" ? 2.02 : 1.88; this.group.add(this.nameplate);
    this.speechBubble = SpeechBubbleSpriteFactory.create(0.46); this.group.add(this.speechBubble); scene.add(this.group);
    if (avatar === "cozy-family") {
      this.modelReady = CozyFamilyRig.attach(this, dynSh).catch(error => {
        console.warn("Using fallback family avatar", error);
      });
    } else if (optionalVrmUrl) this.tryUpgradeToVrm(optionalVrmUrl);
  }

  /** Silently upgrades the stylized avatar to a VRoid .vrm model if present in public/models/. */
  async tryUpgradeToVrm(url) {
    try {
      const res = await fetch(url, { method: "HEAD" });
      if (!res.ok || !res.headers.get("content-type")?.includes("octet")) return;
      this.vrm = await new VrmCharacterLoader().load(url, Boolean(this.group?.parent?.userData?.dynamicCharacterShadows));
      this.vrm.scene.scale.setScalar(this.role === "dad" ? 1.08 : 1.0);
      this.stylizedRoot.visible = false; this.group.add(this.vrm.scene);
    } catch (_) {}
  }

  /** Swaps the NPC's right-hand prop to match their current Tet household chore. */
  setChoreProp(propType) {
    if (!this.limbs?.rightArm) return;
    if (this.limbs.prop) this.limbs.prop.removeFromParent();
    const next = NpcPropFactory.create(propType || "none");
    this.limbs.rightGrip.add(next); this.limbs.prop = next;
  }
  /** Toggles the golden overhead "..." hint bubble signaling a hidden thoughtfulness task. */
  setSpecialHint(enabled) { this.hasSpecialHint = Boolean(enabled); }
  /** Triggers the brief joyful homecoming wave when the player first arrives. */
  triggerReunionGreeting() { if (this.state === "busy") this.state = "greeting"; }
  /** Commands the NPC to walk along obstacle-free waypoints and equip task meta only on arrival. */
  assignTask(x, z, yaw, seatOnArrive = false, via = [], seatHeight = 0.46, meta = null) {
    // A task may interrupt the last step onto a seat before isSeated is set.
    if (this.interiorNavigation?.routes.get(this)?.docking && !this.isSeated) {
      this.departureYaw = this.taskYaw;
    }
    this.pendingSeat = null; this.riseTime = this.isSeated ? 0.38 : 0;
    this.standFromTable(); this.currentChoreLabel = ""; this.currentChoreAnim = "idle"; this.setChoreProp("none");
    this.workHeight = meta?.workHeight;
    this.pendingMeta = meta; this.taskPath = [...(this.interiorNavigation ? [] : via).map(([vx, vz]) => new THREE.Vector3(vx, 0, vz)), new THREE.Vector3(x, 0, z)];
    this.interiorNavigation?.routes.delete(this);
    this.taskYaw = yaw; this.seatOnArrive = seatOnArrive; this.seatHeight = seatHeight; this.state = "walking_task";
  }
  /** Commands the NPC to walk into the house doorway, seat/stand at furniture, or toggle talking. */
  walkIntoDoor(x, z) { this.doorTarget = new THREE.Vector3(x, 0.1, z); this.state = "walking_indoor"; }
  sitAtTable(x, z, yaw, seatHeight = 0.46) {
    this.seatHeight = seatHeight;
    if (this.state === "walking_task") this.state = "busy";
    this.isSeated = true; this.group.position.set(x, 0, z); this.group.rotation.y = yaw;
    const sc = this.stylizedRoot.scale.y || 1;
    this.stylizedRoot.position.y = seatHeight - 0.714 * sc;
    this.nameplate.position.y = (this.role === "dad" ? 2.02 : 1.88) + this.stylizedRoot.position.y;
  }
  standFromTable() { this.pendingSeat = null; if (this.isSeated) this.departureYaw = this.group.rotation.y; this.isSeated = false; this.stylizedRoot.position.y = 0; this.nameplate.position.y = this.role === "dad" ? 2.02 : 1.88; }
  beginConversation() { this.conversationHeld = true; this.setTalking(true); }
  endConversation() { this.conversationHeld = false; this.setTalking(false); }
  setTalking(isTalking) { if (isTalking && !this.isTalkingFlag && this.choreYaw == null && !this.isSeated && this.state !== "walking_task") this.choreYaw = this.group.rotation.y;
    this.isTalkingFlag = isTalking; if (!this.isSeated && this.state !== "walking_indoor" && this.state !== "walking_task" && this.state !== "busy") this.state = isTalking ? "talking" : "idle_happy"; }

  /** Updates NPC locomotion, multi-waypoint arrival, limb animations, and optional VRM physics. */
  update(dt, playerPos) {
    this._lastDt = dt;
    this.elapsed += dt;
    if (this.contactShadow) { this.contactShadow.visible = !this.isSeated; this.contactShadow.rotation.y = -this.group.rotation.y; this.contactShadow.position.y = this.group.position.y < 0.04 ? 0.054 : 0.016; }
    const facing = this.conversationHeld || (this.isTalkingFlag && this.state !== "walking_task");
    this.conversationPose = facing || this.choreYaw != null;
    if (facing && playerPos) {
      const dx = playerPos.x - this.group.position.x, dz = playerPos.z - this.group.position.z;
      if (this.isSeated) {
        const angle = Math.atan2(Math.sin(Math.atan2(dx,dz)-this.group.rotation.y), Math.cos(Math.atan2(dx,dz)-this.group.rotation.y));
        this.lookYaw = THREE.MathUtils.lerp(this.lookYaw || 0, THREE.MathUtils.clamp(angle, -0.85, 0.85), 1-Math.exp(-dt*4));
      } else this.turnToward(dx, dz, dt * 6, 3.4);
      this.animateLimbs(false);
      if (this.vrm) VrmCharacterLoader.updateExpressionsAndPhysics(this.vrm, dt, this.elapsed, this.isTalkingFlag);
      return;
    }
    if (this.pendingSeat) {
      const ps = this.pendingSeat, err = this.turnToward(Math.sin(ps.yaw), Math.cos(ps.yaw), dt * 6, 3.4);
      if (err < 0.09) { this.sitAtTable(ps.x, ps.z, ps.yaw, ps.seatHeight); this.pendingSeat = null; }
      this.lookYaw = THREE.MathUtils.lerp(this.lookYaw || 0, NpcSmoothLocomotionHelper.getTurnLookYaw(this), 1 - Math.exp(-dt * 5));
      this.animateLimbs(false);
      if (this.vrm) VrmCharacterLoader.updateExpressionsAndPhysics(this.vrm, dt, this.elapsed, this.isTalkingFlag);
      return;
    }
    if (this.choreYaw != null) {
      const err = this.turnToward(Math.sin(this.choreYaw), Math.cos(this.choreYaw), dt * 6, 3.4);
      if (err < 0.03) this.choreYaw = null;
      this.lookYaw = THREE.MathUtils.lerp(this.lookYaw || 0, NpcSmoothLocomotionHelper.getTurnLookYaw(this), 1 - Math.exp(-dt * 5));
      this.animateLimbs(false);
      return;
    }
    if (this.isSeated) { NpcSmoothLocomotionHelper.decayIdleState(this, dt); this.lookYaw = THREE.MathUtils.lerp(this.lookYaw || 0, 0, 1 - Math.exp(-dt * 4)); this.animateLimbs(false); if (this.vrm) VrmCharacterLoader.updateExpressionsAndPhysics(this.vrm, dt, this.elapsed, this.isTalkingFlag); return; }
    if (this.state === "walking_task" && this.riseTime > 0) {
      this.riseTime -= dt; NpcSmoothLocomotionHelper.decayIdleState(this, dt);
      this.animateLimbs(false);
      return;
    }
    let isWalking = false;
    if (this.state === "walking_indoor" && this.doorTarget) {
      const d = new THREE.Vector3().subVectors(this.doorTarget, this.group.position); d.y = 0; const dist = d.length();
      if (dist > 0.3) {
        if (this.interiorNavigation) {
          const r = this.interiorNavigation.move(this.group.position, this.doorTarget, 1.85, dt, this);
          isWalking = !r.pivoting && (r.moved ?? Math.hypot(r.steerX, r.steerZ)) > 0.0001;
          this._currentWalkSpeed = dt > 1e-4 ? (r.moved ?? Math.hypot(r.steerX, r.steerZ)) / dt : 0;
          this.turnToward(r.steerX, r.steerZ, dt * 10, r.pivoting ? 3.4 : 5.0);
        } else { const spd = NpcSmoothLocomotionHelper.computeWalkSpeed(this, 1.85, d.x, d.z, dist, 0, dt); this._currentWalkSpeed = spd; isWalking = true; d.normalize(); this.group.position.addScaledVector(d, Math.min(spd * dt, dist)); this.turnToward(d.x, d.z, dt * 8, 5.0); }
      }
      else { this.state = "indoor"; this.group.visible = false; return; }
    } else if (this.state === "walking_task" && this.taskPath.length > 0) {
      const target = this.taskPath[0], dist = Math.hypot(target.x - this.group.position.x, target.z - this.group.position.z);
      const exitingDoor = Boolean(this._exitingForMarket || this._exitingForCayNeu);
      const obs = (this.taskPath.length === 1 && (dist < 0.7 || exitingDoor)) ? [] : [playerPos];
      const navPt = this.interiorNavigation?.routes.get(this)?.points?.[0] || target;
      const moveSpeed = this.interiorNavigation ? 2.2 : NpcSmoothLocomotionHelper.computeWalkSpeed(this, 2.2, navPt.x - this.group.position.x, navPt.z - this.group.position.z, dist, this._lastCornerAngle || 0, dt);
      const res = this.interiorNavigation
        ? this.interiorNavigation.move(this.group.position, target, moveSpeed, dt, this, { seat: this.seatOnArrive })
        : NpcObstacleAvoidanceHelper.moveWithAvoidance(this.group.position, target.x, target.z, moveSpeed, dt, obs, this.group.position);
      this._lastCornerAngle = res.turnAngle || 0; this._currentWalkSpeed = this.interiorNavigation && dt > 1e-4 ? (res.moved ?? Math.hypot(res.steerX, res.steerZ)) / dt : moveSpeed;
      const finalStep = this.taskPath.length === 1;
      if (!this.interiorNavigation && finalStep && dist <= 0.16) this.group.position.lerp(target, Math.min(1, moveSpeed * dt / Math.max(dist, 0.001)));
      const remaining = Math.hypot(target.x - this.group.position.x, target.z - this.group.position.z);
      if (finalStep && dist < 0.25 && !res.pivoting) this.turnToward(Math.sin(this.taskYaw), Math.cos(this.taskYaw), dt * 10, 3.6);
      if (res.pivoting) {
        isWalking = false;
        this.turnToward(res.steerX, res.steerZ, dt * 8, 3.4);
      } else if (!res.arrived || (!this.interiorNavigation && finalStep && remaining > 0.012)) {
        isWalking = !this.interiorNavigation || (res.moved ?? Math.hypot(res.steerX, res.steerZ)) > 0.0001;
        if (!finalStep || dist >= 0.25) {
          if (this.interiorNavigation) this.turnToward(res.steerX, res.steerZ, dt * 10, 5.0);
          else { const sm = NpcSmoothLocomotionHelper.smoothSteerDirection(this, res.steerX, res.steerZ, dt); this.turnToward(sm.x, sm.z, dt * 10, 5.0); }
        }
      } else {
        this.taskPath.shift();
        if (this.taskPath.length === 0) {
          if (!this.interiorNavigation) this.group.position.copy(target);
          const m = this.pendingMeta; this.pendingMeta = null;
          this.currentChoreLabel = m?.label || ""; this.currentChoreAnim = m?.anim || "idle"; this.setChoreProp(m?.prop || "none");
          this.state = "busy";
          if (this.seatOnArrive) { this.pendingSeat = { x: target.x, z: target.z, yaw: this.taskYaw, seatHeight: this.seatHeight ?? 0.46 }; this.animateLimbs(false); return; }
          this.choreYaw = this.taskYaw;
        }
      }
    } else if (this.state === "greeting") {
      const gx = this.greetPos.x - this.group.position.x, gz = this.greetPos.z - this.group.position.z, dist = Math.hypot(gx, gz);
      if (dist > 0.15) {
        const res = this.interiorNavigation ? this.interiorNavigation.move(this.group.position, this.greetPos, 2.1, dt, this) : NpcObstacleAvoidanceHelper.moveWithAvoidance(this.group.position, this.greetPos.x, this.greetPos.z, 2.1, dt, [playerPos], this.group.position);
        isWalking = !res.pivoting;
        this._currentWalkSpeed = dt > 1e-4 ? (res.moved ?? Math.hypot(res.steerX, res.steerZ)) / dt : 0;
        this.turnToward(res.steerX, res.steerZ, dt * 10, res.pivoting ? 3.4 : 5.0);
      } else if (playerPos) this.turnToward(playerPos.x - this.group.position.x, playerPos.z - this.group.position.z, dt * 7, 3.6);
    } else if (this.isTalkingFlag && playerPos) {
      this.turnToward(playerPos.x - this.group.position.x, playerPos.z - this.group.position.z, dt * 6, 3.6);
    }
    if (!isWalking) { NpcSmoothLocomotionHelper.decayIdleState(this, dt); this._currentWalkSpeed = 0; this._lastCornerAngle = 0; }
    this.lookYaw = THREE.MathUtils.lerp(this.lookYaw || 0, isWalking ? NpcSmoothLocomotionHelper.getTurnLookYaw(this) : 0, 1 - Math.exp(-dt * 5));
    this.animateLimbs(isWalking);
    if (this.vrm) VrmCharacterLoader.updateExpressionsAndPhysics(this.vrm, dt, this.elapsed, this.isTalkingFlag);
  }

  /** Smoothly rotates the NPC along the shortest angle toward (dx, dz). */
  turnToward(dx, dz, step, maxRate = 3.8) {
    return NpcSmoothLocomotionHelper.turnSmoothly(this, dx, dz, step, this._lastDt, maxRate);
  }

  /** Animates seated knee-bent pose, busy Tet chores, walking swing, brief greeting wave, and talking mouth. */
  animateLimbs(isWalking) {
    NpcOrganicGaitHelper.update(this, isWalking);
    this.applyLimbPose(isWalking);
    this.familyRig?.sync(this);
  }

  applyLimbPose(isWalking) {
    this.isWalking = isWalking;
    const t = this.elapsed, { head, hem, lapFlap, leftArm, rightArm, leftLeg, rightLeg, leftKnee, rightKnee, prop, facePlate, faceMaterials, faceMat, faceTextures } = this.limbs;
    const isMouthOpen = this.isTalkingFlag && Math.sin(t * 14) > 0.1;
    if (facePlate && faceMaterials) {
      const blink = t % 4.37 < 0.13;
      const nextMat = isMouthOpen ? faceMaterials.talk : blink ? faceMaterials.blink : faceMaterials.smile;
      if (facePlate.material !== nextMat) facePlate.material = nextMat;
    } else if (faceMat && faceTextures) faceMat.map = isMouthOpen ? faceTextures.talk : faceTextures.smile;
    const walkB = this._gait?.walkBlend ?? (isWalking ? 1 : 0);
    const bend = this.state === "busy" && this.currentChoreAnim !== "idle" && walkB < 0.15 ? -0.35 : THREE.MathUtils.lerp(-0.16, -0.31, walkB);
    this.limbs.leftElbow.rotation.x = bend;
    this.limbs.rightElbow.rotation.x = this.state === "greeting" ? -0.72 : bend;
    const showBubble = this.isTalkingFlag || this.hasSpecialHint;
    SpeechBubbleSpriteFactory.update(this.speechBubble, this.nameplate.position.y + 0.34, showBubble, t);
    if (this.speechBubble?.material) this.speechBubble.material.color.setHex(this.hasSpecialHint && !this.isTalkingFlag ? 0xfde047 : 0xffffff);
    prop.visible = !this.conversationPose && !isWalking && walkB < 0.12 && (this.state === "busy" || Boolean(this.isSeated && this.currentChoreLabel));
    if (hem) hem.visible = !this.isSeated;
    if (lapFlap) lapFlap.visible = this.isSeated;
    if (this.isSeated) {
      const scale = this.familyRig?.model.scale.y;
      const drop = scale && this.seatHeight === SOFA_HEIGHT
        ? Math.asin(THREE.MathUtils.clamp(((SOFA_HEIGHT - 0.015) / scale - 0.368) / 0.378, 0, 0.4)) : 0;
      leftLeg.rotation.x = rightLeg.rotation.x = -Math.PI / 2 + drop;
      if (leftKnee) leftKnee.rotation.x = Math.PI / 2 - drop;
      if (rightKnee) rightKnee.rotation.x = Math.PI / 2 - drop;
      NpcChoreAnimator.apply(this.conversationPose ? "idle" : this.currentChoreAnim || "idle", this.limbs, t, this.isTalkingFlag); return;
    }
    if (NpcOrganicGaitHelper.applyStandOrWalkLimbs(this, isWalking)) return;
    if (this.state === "busy") {
      NpcChoreAnimator.apply(this.currentChoreAnim || "idle", this.limbs, t, this.isTalkingFlag);
    } else {
      leftArm.rotation.set(0.05, 0, 0.065); rightArm.rotation.set(this.state === "greeting" ? -1.68 : 0.06, 0, this.state === "greeting" ? -0.32 + Math.sin(t * 8) * 0.28 : -0.08); head.rotation.set(Math.sin(t * 2.2) * 0.05, 0, 0);
    }
  }
}
