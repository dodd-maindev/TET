import * as THREE from "three";
import { MixamoVrmRetargeter } from "../infrastructure/MixamoVrmRetargeter.js";

/**
 * Manages VRM Mixamo animation clips, clean fade transitions, sitting, and contextual jumps.
 */
export class PlayerAnimationStateMachine {
  /** Initializes the animation mixer and Mixamo retargeter for a loaded VRM scene. */
  constructor(vrm) {
    this.vrm = vrm; this.mixer = new THREE.AnimationMixer(vrm.scene);
    this.retargeter = new MixamoVrmRetargeter();
    this.actions = new Map(); this.currentAction = null; this.activeJumpAction = null;
  }

  /** Loads and retargets Idle, Walk, Run, Jump, Sit, and optional Lie clips. */
  async loadDefaultClips() {
    const clips = [
      ["Idle", "/animations/Standing Idle.fbx", false], ["Walk", "/animations/Walking.fbx", false],
      ["Run", "/animations/Slow Run60fps.fbx", false], ["JumpStand", "/animations/Jumping.fbx", false],
      ["JumpForward", "/animations/Forward Jump.fbx", false], ["Sit", "/animations/Sitting.fbx", true],
      ["Lie", "/animations/Lying.fbx", true],
    ];
    for (const [name, url, keepRoot] of clips) {
      try { this.actions.set(name, this.mixer.clipAction(await this.retargeter.loadClip(url, this.vrm, name, keepRoot))); }
      catch (err) { if (name !== "Lie") console.warn(`Skipped ${name}:`, err.message); }
      await new Promise((r) => requestAnimationFrame(r));
    }
    this.playClip("Idle");
    this.mixer.update(0.45);
    this.vrm.update(0.016);
  }

  /** Plays Sitting.fbx forward (stand -> sit) or reverses smoothly in-place (sit -> stand). */
  playSitTransition(reverse = false) {
    const sit = this.actions.get("Sit");
    if (!sit) return false;
    if (reverse && this.currentAction === sit) {
      sit.paused = false;
      sit.time = Math.min(2.85, sit.time > 0.2 ? sit.time : 2.85);
      sit.timeScale = -1.05;
      sit.play();
      return true;
    }
    if (this.currentAction && this.currentAction !== sit) this.currentAction.fadeOut(0.25);
    sit.reset();
    sit.setLoop(THREE.LoopOnce, 1);
    sit.clampWhenFinished = true;
    sit.timeScale = 0.92;
    sit.fadeIn(0.2).play();
    this.currentAction = sit;
    return true;
  }

  /** Triggers Forward Jump when moving or Standing Jump when idle without T-pose flash. */
  triggerJump(isMoving) {
    if (this.activeJumpAction) return;
    const clipName = isMoving && this.actions.has("JumpForward") ? "JumpForward" : "JumpStand";
    const action = this.actions.get(clipName);
    if (!action) return;
    action.clampWhenFinished = true; this.activeJumpAction = action;
    this.playClip(clipName, true, 1.0);
  }

  /** Plays a looping or one-shot animation clip without timeScale warping bugs. */
  playClip(name, oneShot = false, speed = 1) {
    const next = this.actions.get(name);
    if (!next) return;
    if (next === this.currentAction) { next.timeScale = speed; return; }
    if (this.currentAction) this.currentAction.fadeOut(oneShot ? 0.14 : 0.2);
    next.reset();
    next.setLoop(oneShot ? THREE.LoopOnce : THREE.LoopRepeat, oneShot ? 1 : Infinity);
    next.timeScale = speed;
    next.fadeIn(oneShot ? 0.14 : 0.2).play();
    this.currentAction = next;
  }

  /** Returns jump phase state so movement stops during crouch (<24%) and landing (>49%). */
  getJumpMotionState() {
    if (!this.activeJumpAction) return { isJumping: false, isForward: false, airborneFactor: 0 };
    const clip = this.activeJumpAction.getClip(), p = this.activeJumpAction.time / Math.max(0.01, clip.duration);
    const isForward = clip.name === "JumpForward";
    return { isJumping: true, isForward, airborneFactor: isForward && p >= 0.24 && p <= 0.49 ? 1.0 : 0.0 };
  }

  /** Updates locomotion/jump state blending (Idle, Walk, Shift-Run) and advances the AnimationMixer. */
  update(dt, speed, isSprinting = false) {
    const useRun = isSprinting && speed > 2.6 && this.actions.has("Run");
    if (this.activeJumpAction) {
      if (this.activeJumpAction.time >= Math.max(0.1, this.activeJumpAction.getClip().duration - 0.16)) {
        this.activeJumpAction = null;
        if (useRun) this.playClip("Run", false, Math.max(0.85, speed / 4.4));
        else this.playClip(speed > 0.12 ? "Walk" : "Idle", false, speed > 0.12 ? Math.max(0.45, speed / 2.45) : 1.0);
      }
    } else if (useRun) this.playClip("Run", false, Math.max(0.85, speed / 4.4));
    else if (speed > 0.08) this.playClip("Walk", false, Math.max(0.45, speed / 2.45));
    else this.playClip("Idle", false, 1.0);
    this.mixer.update(dt);
  }
}
