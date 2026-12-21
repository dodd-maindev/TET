import * as THREE from "three";
import { VrmCharacterLoader } from "../infrastructure/VrmCharacterLoader.js";
import { NameplateSpriteFactory } from "../infrastructure/NameplateSpriteFactory.js";
import { SpeechBubbleSpriteFactory } from "../infrastructure/SpeechBubbleSpriteFactory.js";
import { PlayerPostureHelper } from "./PlayerPostureHelper.js";
import { PlayerInputHandler } from "./PlayerInputHandler.js";
import { PlayerCameraRig } from "./PlayerCameraRig.js";
import { PlayerAnimationStateMachine } from "./PlayerAnimationStateMachine.js";
import { PlayerCarryPropHelper } from "./PlayerCarryPropHelper.js";
import { ContactShadowFactory } from "../infrastructure/ContactShadowFactory.js";
import { PlayerLocomotionAudioHelper } from "../infrastructure/audio/PlayerLocomotionAudioHelper.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";
import { PlayerEntity } from "../domain/entity/PlayerEntity.js";

/** Controls smooth accelerated WASD movement, Mixamo seat transitions, turning, and VRM state updates. */
export class PlayerCharacterController {
  /** Initializes input handler, velocity smoothing, VRM loader, collision, and camera rig. */
  constructor(scene, environment, collisionSystem) {
    this.scene = scene; this.collisionSystem = collisionSystem;
    this.cameraRig = new PlayerCameraRig(environment); this.vrmLoader = new VrmCharacterLoader();
    this.vrm = null; this.animState = null; this.nameplate = null; this.contactShadow = null; this.playerName = "Người Con Xa Quê";
    this.entity = new PlayerEntity({ controller: this, domain: "outdoor" });
    this.isIndoor = false; this.posture = "stand"; this.seatPlan = null; this.cameraLockedByActivity = false; this.isMovementLocked = false;
    this.velocity = new THREE.Vector3(); this._zeroVel = new THREE.Vector3(); this.elapsed = 0; this.isTalking = false; this._gx = Infinity; this._gz = Infinity; this._gy = 0;
    this.input = new PlayerInputHandler({
      onMoveKey: () => {
        if (!this.cameraLockedByActivity && !this.isMovementLocked && (this.posture === "sit" || this.posture === "sit_approach")) this.standUp();
        if (!this.cameraLockedByActivity && this.cameraRig.mode === "free") this.cameraRig.setMode("third", this.vrm?.scene);
      },
      onOverviewHold: (hold) => { if (hold && (this.isMovementLocked || this.cameraRig.isInputLocked)) return; if (hold) tetSfx.play("overview_whoosh"); this.cameraRig.setOverviewHold(hold); },
      onToggleTalk: () => { this.isTalking = !this.isTalking; },
      onJump: () => this.handleJumpInput(),
    });
  }
  /** Locks jump direction from live WASD input and triggers contextual standing/forward jump. */
  handleJumpInput() {
    if (this.posture !== "stand" || this.isMovementLocked || this.animState?.isBowing()) return;
    const inputDir = this.getInputDirection();
    this.jumpDir = inputDir.lengthSq() > 0 ? inputDir.normalize()
      : new THREE.Vector3(Math.sin(this.vrm?.scene.rotation.y || 0), 0, Math.cos(this.vrm?.scene.rotation.y || 0));
    tetSfx.play("jump_takeoff"); this.animState?.triggerJump(inputDir.lengthSq() > 0 || this.velocity.length() > 0.35);
  }
  /** Loads public/models/player_home.vrm grounded at y=0 and initializes Mixamo animations. */
  async initialize() {
    try { const dynSh = Boolean(this.scene?.userData?.dynamicCharacterShadows); this.vrm = await this.vrmLoader.load("/models/player_home.vrm", dynSh); this.vrm.scene.position.set(-4, 0, -66); this.entity.meshRoot = this.vrm.scene; this.collisionSystem?.physicsWorld?.registerEntity(this.entity); this.nameplate = NameplateSpriteFactory.create(this.playerName); this.speechBubble = SpeechBubbleSpriteFactory.create(0.46); this.contactShadow = ContactShadowFactory.createCharacterShadow(); this.contactShadow.traverse((o) => { if (o.userData?.isFakeCastStreak) o.visible = !dynSh; }); this.vrm.scene.add(this.nameplate, this.speechBubble, this.contactShadow); this.scene.add(this.vrm.scene); this.animState = new PlayerAnimationStateMachine(this.vrm); await this.animState.loadDefaultClips(); const r = this.cameraRig.environment.renderer; if (r.compileAsync) await r.compileAsync(this.scene, this.cameraRig.camera); else r.compile(this.scene, this.cameraRig.camera); this.cameraRig.setMode("third", this.vrm.scene); } catch { console.info("Place VRM at public/models/player_home.vrm to spawn player."); }
  }
  /** Updates the floating nameplate text displayed above the character's head. */
  setPlayerName(name) { this.playerName = name || "Người Con Xa Quê"; if (this.nameplate) NameplateSpriteFactory.updateSpriteText(this.nameplate, this.playerName); }
  /** Returns current world XZ coordinates and facing yaw for the live minimap marker. */
  getPlayerPose() { return this.vrm ? { x: this.vrm.scene.position.x, z: this.vrm.scene.position.z, yaw: this.vrm.scene.rotation.y } : null; }
  /** Smoothly walks up to a seat and plays Sitting.fbx (or enters lying pose) without teleporting. */
  setPosture(posture, coords, yaw, detour = null) { PlayerPostureHelper.beginPosture(this, posture, coords, yaw, detour); }
  /** Smoothly plays Sitting.fbx in reverse to stand up, or resets immediately if coords are provided. */
  standUp(nx, nz) { PlayerPostureHelper.beginStandUp(this, nx, nz); }
  /** Releases camera follow, computes input direction, and rotates smoothly toward target. */
  releaseCameraFollow() { this.cameraRig.setMode("free", this.vrm?.scene); }
  getInputDirection() { const { fwd, strafe } = this.input.getAxes(); return this.cameraRig.computeMoveVector(fwd, strafe); }
  turnToward(dir, rate, dt) {
    const tYaw = Math.atan2(dir.x, dir.z);
    this.vrm.scene.rotation.y += Math.atan2(Math.sin(tYaw - this.vrm.scene.rotation.y), Math.cos(tYaw - this.vrm.scene.rotation.y)) * Math.min(1, dt * rate);
  }
  /** Synchronizes the third-person camera rig cleanly after all collisions are resolved. */
  syncCamera(dt) { if (this.vrm && !this.cameraLockedByActivity && this.posture === "stand") this.cameraRig.update(this.vrm.scene.position, this.velocity.length(), dt, this.vrm.scene); }
  /** Updates accelerated movement, smooth seat transitions, cached ground height, animations, and VRM physics. */
  update(dt) {
    if (!this.vrm) return;
    this.elapsed += dt; if (this.contactShadow) { this.contactShadow.visible = this.posture === "stand"; this.contactShadow.rotation.y = -this.vrm.scene.rotation.y; this.contactShadow.position.y = !this.isIndoor && this.vrm.scene.position.y < 0.04 ? 0.054 : 0.016; }
    SpeechBubbleSpriteFactory.update(this.speechBubble, (this.nameplate?.position.y || 1.92) + 0.36, this.isTalking, this.elapsed);
    if (this.posture !== "stand") {
      if (this.handCarpBasin) this.handCarpBasin.visible = false;
      PlayerPostureHelper.updatePosture(this, dt);
      if (!this.cameraLockedByActivity) this.cameraRig.update(this.vrm.scene.position, 0, dt, this.vrm.scene);
      if (this.posture === "lie") this.vrm.expressionManager?.setValue("blink", 0.86); else VrmCharacterLoader.updateExpressionsAndPhysics(this.vrm, dt, this.elapsed, this.isTalking);
      if (this.posture === "lie") this.vrm.update(dt); return;
    }
    const { isSprinting } = this.input.getAxes(), jumpState = this.animState?.getJumpMotionState() || { isJumping: false, airborneFactor: 0 };
    if (jumpState.isJumping && !this.isMovementLocked) {
      if (this.jumpDir) this.turnToward(this.jumpDir, 16, dt);
      if (jumpState.airborneFactor > 0) this.velocity.copy(this.jumpDir || this._zeroVel).multiplyScalar(4.5); else this.velocity.set(0, 0, 0);
    } else if (this.isMovementLocked || this.animState?.isBowing()) {
      this.velocity.set(0, 0, 0);
    } else {
      const desiredDir = this.getInputDirection(), targetVel = desiredDir.lengthSq() > 0 ? desiredDir.normalize().multiplyScalar(isSprinting ? 4.6 : 2.25) : this._zeroVel;
      this.velocity.lerp(targetVel, Math.min(1, dt * (targetVel.lengthSq() > 0 ? 7.5 : 10.0)));
    }
    const p = this.vrm.scene.position, startX = p.x, startZ = p.z;
    if (this.velocity.length() > 0.08) { if (this.isIndoor && this.interiorNavigation) this.interiorNavigation.movePlayer(p, this.velocity, dt); else p.addScaledVector(this.velocity, dt); if (!this.isIndoor) this.collisionSystem?.resolvePosition(p, 0.36); if (!jumpState.isJumping) this.turnToward(this.velocity, 10, dt); }
    if (!this.isIndoor) {
      const dx = p.x - this._gx, dz = p.z - this._gz; if (this._gy > 0.02 || dx * dx + dz * dz > 0.0144) { this._gx = p.x; this._gz = p.z; this._gy = this.collisionSystem ? this.collisionSystem.getGroundHeight(p.x, p.z) : 0; }
      p.y += (this._gy - p.y) * Math.min(1, dt * 18);
    }
    const speed = dt > 0 ? Math.min(this.velocity.length(), Math.hypot(p.x - startX, p.z - startZ) / dt) : 0;
    PlayerLocomotionAudioHelper.update(this, dt, speed, isSprinting, jumpState.isJumping);
    this.animState?.update(dt, speed, isSprinting); PlayerCarryPropHelper.syncCarpBasinCarry(this, speed, this.elapsed);
    if (this.isIndoor) this.syncCamera(dt);
    VrmCharacterLoader.updateExpressionsAndPhysics(this.vrm, dt, this.elapsed, this.isTalking);
  }
}
