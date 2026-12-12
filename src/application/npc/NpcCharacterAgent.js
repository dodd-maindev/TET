import * as THREE from "three";
import { StylizedNpcAvatarFactory } from "../../infrastructure/npc/StylizedNpcAvatarFactory.js";
import { NpcPropFactory } from "../../infrastructure/npc/NpcPropFactory.js";
import { NpcChoreAnimator } from "./NpcChoreAnimator.js";
import { NameplateSpriteFactory } from "../../infrastructure/NameplateSpriteFactory.js";
import { SpeechBubbleSpriteFactory } from "../../infrastructure/SpeechBubbleSpriteFactory.js";
import { VrmCharacterLoader } from "../../infrastructure/VrmCharacterLoader.js";
import { NpcObstacleAvoidanceHelper } from "./NpcObstacleAvoidanceHelper.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { TetEntityLocaleHelper } from "../../infrastructure/i18n/TetEntityLocaleHelper.js";

/**
 * Controls an individual Tet Village NPC with busy chores, brief greeting, and multi-waypoint walking.
 */
export class NpcCharacterAgent {
  /** Spawns a stylized NPC (auto-upgrading to VRM if optionalUrl exists) with nameplate and prop. */
  constructor({ id, name, role, propType = null, homePos, greetPos, optionalVrmUrl, scene }) {
    this.id = id; this.name = name; this.role = role;
    this.homePos = new THREE.Vector3(...homePos); this.greetPos = new THREE.Vector3(...greetPos);
    this.taskPath = []; this.taskYaw = 0; this.seatOnArrive = false;
    this.state = "busy"; this.isSeated = false; this.isTalkingFlag = false; this.hasSpecialHint = false;
    this.elapsed = Math.random() * 6; this.vrm = null;

    this.group = new THREE.Group(); this.group.position.copy(this.homePos);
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
    if (optionalVrmUrl) this.tryUpgradeToVrm(optionalVrmUrl);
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
    if (this.limbs.prop) this.limbs.rightArm.remove(this.limbs.prop);
    const next = NpcPropFactory.create(propType || "none");
    next.position.set(0, -0.46, 0.08);
    this.limbs.rightArm.add(next); this.limbs.prop = next;
  }
  /** Toggles the golden overhead "..." hint bubble signaling a hidden thoughtfulness task. */
  setSpecialHint(enabled) { this.hasSpecialHint = Boolean(enabled); }
  /** Triggers the brief joyful homecoming wave when the player first arrives. */
  triggerReunionGreeting() { if (this.state === "busy") this.state = "greeting"; }
  /** Commands the NPC to walk along obstacle-free waypoints and equip task meta only on arrival. */
  assignTask(x, z, yaw, seatOnArrive = false, via = [], seatHeight = 0.46, meta = null) {
    this.standFromTable(); this.currentChoreLabel = ""; this.currentChoreAnim = "idle"; this.setChoreProp("none");
    this.pendingMeta = meta; this.taskPath = [...via.map(([vx, vz]) => new THREE.Vector3(vx, 0, vz)), new THREE.Vector3(x, 0, z)];
    this.taskYaw = yaw; this.seatOnArrive = seatOnArrive; this.seatHeight = seatHeight; this.state = "walking_task";
  }
  /** Commands the NPC to walk into the house doorway, seat/stand at furniture, or toggle talking. */
  walkIntoDoor(x, z) { this.doorTarget = new THREE.Vector3(x, 0.1, z); this.state = "walking_indoor"; }
  sitAtTable(x, z, yaw, seatHeight = 0.46) {
    this.isSeated = true; this.group.position.set(x, 0, z); this.group.rotation.y = yaw;
    const sc = this.stylizedRoot.scale.y || 1;
    this.stylizedRoot.position.y = seatHeight - 0.714 * sc;
    this.nameplate.position.y = (this.role === "dad" ? 2.02 : 1.88) + this.stylizedRoot.position.y;
  }
  standFromTable() { this.isSeated = false; this.stylizedRoot.position.y = 0; this.nameplate.position.y = this.role === "dad" ? 2.02 : 1.88; }
  setTalking(isTalking) { this.isTalkingFlag = isTalking; if (!this.isSeated && this.state !== "walking_indoor" && this.state !== "walking_task" && this.state !== "busy") this.state = isTalking ? "talking" : "idle_happy"; }

  /** Updates NPC locomotion, multi-waypoint arrival, limb animations, and optional VRM physics. */
  update(dt, playerPos) {
    this.elapsed += dt;
    if (this.contactShadow) { this.contactShadow.visible = !this.isSeated; this.contactShadow.rotation.y = -this.group.rotation.y; this.contactShadow.position.y = this.group.position.y < 0.04 ? 0.054 : 0.016; }
    if (this.isSeated) { this.animateLimbs(false); if (this.vrm) VrmCharacterLoader.updateExpressionsAndPhysics(this.vrm, dt, this.elapsed, this.isTalkingFlag); return; }
    let isWalking = false;
    if (this.state === "walking_indoor" && this.doorTarget) {
      const d = new THREE.Vector3().subVectors(this.doorTarget, this.group.position); d.y = 0;
      if (d.length() > 0.3) { isWalking = true; d.normalize(); this.group.position.addScaledVector(d, Math.min(1.85 * dt, d.length())); this.turnToward(d.x, d.z, dt * 8); }
      else { this.state = "indoor"; this.group.visible = false; return; }
    } else if (this.state === "walking_task" && this.taskPath.length > 0) {
      const target = this.taskPath[0], dist = Math.hypot(target.x - this.group.position.x, target.z - this.group.position.z);
      const exitingDoor = Boolean(this._exitingForMarket || this._exitingForCayNeu);
      const obs = (this.taskPath.length === 1 && (dist < 0.7 || exitingDoor)) ? [] : [playerPos];
      const res = NpcObstacleAvoidanceHelper.moveWithAvoidance(this.group.position, target.x, target.z, 2.2, dt, obs);
      if (!res.arrived) {
        isWalking = true;
        this.turnToward(res.steerX, res.steerZ, dt * 9);
      } else {
        this.taskPath.shift();
        if (this.taskPath.length === 0) {
          const m = this.pendingMeta; this.pendingMeta = null;
          this.currentChoreLabel = m?.label || ""; this.currentChoreAnim = m?.anim || "idle"; this.setChoreProp(m?.prop || "none");
          if (this.seatOnArrive) { this.sitAtTable(target.x, target.z, this.taskYaw, this.seatHeight ?? 0.46); return; }
          this.group.rotation.y = this.taskYaw; this.state = "busy";
        }
      }
    } else if (this.state === "greeting") {
      const dist = Math.hypot(this.greetPos.x - this.group.position.x, this.greetPos.z - this.group.position.z);
      if (dist > 0.15) {
        isWalking = true;
        const res = NpcObstacleAvoidanceHelper.moveWithAvoidance(this.group.position, this.greetPos.x, this.greetPos.z, 2.1, dt, [playerPos]);
        this.turnToward(res.steerX, res.steerZ, dt * 8);
      } else if (playerPos) this.turnToward(playerPos.x - this.group.position.x, playerPos.z - this.group.position.z, dt * 7);
    } else if (this.isTalkingFlag && playerPos) {
      this.turnToward(playerPos.x - this.group.position.x, playerPos.z - this.group.position.z, dt * 6);
    }
    this.animateLimbs(isWalking);
    if (this.vrm) VrmCharacterLoader.updateExpressionsAndPhysics(this.vrm, dt, this.elapsed, this.isTalkingFlag);
  }

  /** Smoothly rotates the NPC along the shortest angle toward (dx, dz). */
  turnToward(dx, dz, step) {
    const t = Math.atan2(dx, dz);
    this.group.rotation.y += Math.atan2(Math.sin(t - this.group.rotation.y), Math.cos(t - this.group.rotation.y)) * Math.min(1, step);
  }

  /** Animates seated knee-bent pose, busy Tet chores, walking swing, brief greeting wave, and talking mouth. */
  animateLimbs(isWalking) {
    const t = this.elapsed, { head, hem, lapFlap, leftArm, rightArm, leftLeg, rightLeg, leftKnee, rightKnee, prop, facePlate, faceMaterials, faceMat, faceTextures } = this.limbs;
    const isMouthOpen = this.isTalkingFlag && Math.sin(t * 14) > 0.1;
    if (facePlate && faceMaterials) {
      const nextMat = isMouthOpen ? faceMaterials.talk : faceMaterials.smile;
      if (facePlate.material !== nextMat) facePlate.material = nextMat;
    } else if (faceMat && faceTextures) faceMat.map = isMouthOpen ? faceTextures.talk : faceTextures.smile;
    const showBubble = this.isTalkingFlag || this.hasSpecialHint;
    SpeechBubbleSpriteFactory.update(this.speechBubble, this.nameplate.position.y + 0.34, showBubble, t);
    if (this.speechBubble?.material) this.speechBubble.material.color.setHex(this.hasSpecialHint && !this.isTalkingFlag ? 0xfde047 : 0xffffff);
    prop.visible = this.state === "busy" || (this.isSeated && this.currentChoreLabel && !this.isTalkingFlag);
    if (hem) hem.visible = !this.isSeated;
    if (lapFlap) lapFlap.visible = this.isSeated;
    if (this.isSeated) {
      leftLeg.rotation.x = -Math.PI / 2; rightLeg.rotation.x = -Math.PI / 2;
      if (leftKnee) leftKnee.rotation.x = Math.PI / 2; if (rightKnee) rightKnee.rotation.x = Math.PI / 2;
      NpcChoreAnimator.apply(this.currentChoreAnim || "idle", this.limbs, t, this.isTalkingFlag); return;
    }
    if (isWalking) {
      const stride = hem ? 0.30 : 0.52;
      const sw = Math.sin(t * 7.5) * stride; leftLeg.rotation.x = sw; rightLeg.rotation.x = -sw; leftArm.rotation.x = -sw * 0.7;
      if (leftKnee) leftKnee.rotation.x = Math.max(0, -sw * 0.75); if (rightKnee) rightKnee.rotation.x = Math.max(0, sw * 0.75);
      rightArm.rotation.set(this.state === "greeting" ? -2.3 : sw * 0.7, 0, this.state === "greeting" ? -0.35 + Math.sin(t * 9) * 0.25 : 0);
    } else if (this.state === "busy") {
      leftLeg.rotation.x = 0; rightLeg.rotation.x = 0; if (leftKnee) leftKnee.rotation.x = 0; if (rightKnee) rightKnee.rotation.x = 0;
      NpcChoreAnimator.apply(this.currentChoreAnim || "arrange", this.limbs, t, this.isTalkingFlag);
    } else {
      leftLeg.rotation.x = 0; rightLeg.rotation.x = 0; if (leftKnee) leftKnee.rotation.x = 0; if (rightKnee) rightKnee.rotation.x = 0;
      leftArm.rotation.set(-0.1, 0, 0.08); rightArm.rotation.set(this.state === "greeting" ? -2.45 : -0.25, 0, this.state === "greeting" ? -0.32 + Math.sin(t * 8) * 0.28 : -0.08); head.rotation.set(Math.sin(t * 2.2) * 0.05, 0, 0);
    }
  }
}
