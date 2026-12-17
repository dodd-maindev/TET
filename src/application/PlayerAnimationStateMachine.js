import * as THREE from "three";
import { MixamoVrmRetargeter } from "../infrastructure/MixamoVrmRetargeter.js";
import { PlayerPostureHelper } from "./PlayerPostureHelper.js";

// Some cutscenes advance the mixer directly. Keep blending here so a
// rapid interruption always starts from the currently visible pose.
class PlayerMixer extends THREE.AnimationMixer {
  blendTo(next, actions, duration) {
    const from = [];
    let total = 0;
    for (const action of actions) {
      if (action === next || !action.isScheduled()) continue;
      const weight = action.getEffectiveWeight();
      if (weight > 0) {
        from.push({ action, weight });
        total += weight;
      } else action.stop();
    }
    next.setEffectiveWeight(Math.max(0, 1 - total)).play();
    this.blend = from.length ? { from, total, next, duration, elapsed: 0 } : null;
  }

  update(dt) {
    const b = this.blend;
    if (b) {
      b.elapsed += dt;
      const rest = 1 - THREE.MathUtils.smoothstep(b.elapsed, 0, b.duration);
      for (const { action, weight } of b.from) {
        if (rest > 0) action.setEffectiveWeight(weight * rest);
        else action.stop();
      }
      b.next.setEffectiveWeight(1 - b.total * rest);
      if (rest === 0) this.blend = null;
    }
    return super.update(dt);
  }

  stopAllAction() {
    this.blend = null;
    return super.stopAllAction();
  }
}

/**
 * Manages VRM Mixamo animation clips, clean fade transitions, sitting, polite bowing, and contextual jumps.
 */
export class PlayerAnimationStateMachine {
  /** Initializes the animation mixer and Mixamo retargeter for a loaded VRM scene. */
  constructor(vrm) {
    this.vrm = vrm; this.mixer = new PlayerMixer(vrm.scene); this.retargeter = new MixamoVrmRetargeter();
    this.actions = new Map(); this.currentAction = null; this.activeJumpAction = null; this.activeBowAction = null; this.proceduralBowTime = -1;
  }

  /** Loads and retargets Idle, Walk, Run, Jump, Sit, and optional Lie/Bow clips. */
  async loadDefaultClips() {
    const clips = [
      ["Idle", "/animations/Standing Idle.fbx", false], ["Walk", "/animations/Walking.fbx", false],
      ["Run", "/animations/Slow Run60fps.fbx", false], ["JumpStand", "/animations/Jumping.fbx", false],
      ["JumpForward", "/animations/Forward Jump.fbx", false], ["Sit", "/animations/Sitting.fbx", true],
      ["Lie", "/animations/Lying.fbx", true], ["Bow", "/animations/Quick Informal Bow.fbx", false],
    ];
    for (const [name, url, keepRoot] of clips) {
      try { this.actions.set(name, this.mixer.clipAction(await this.retargeter.loadClip(url, this.vrm, name, keepRoot))); }
      catch (err) { if (name !== "Lie" && name !== "Bow") console.warn(`Skipped ${name}:`, err.message); }
      await new Promise((r) => requestAnimationFrame(r));
    }
    this.playClip("Idle"); this.mixer.update(0.45); this.vrm.update(0.016);
  }

  /** Plays Sitting.fbx forward (stand -> sit) or reverses smoothly in-place (sit -> stand). */
  playSitTransition(reverse = false) {
    const sit = this.actions.get("Sit");
    if (!sit) return false;
    if (reverse && this.currentAction === sit) {
      sit.paused = false; sit.time = Math.min(2.85, sit.time > 0.2 ? sit.time : 2.85); sit.timeScale = -1.05; sit.play(); return true;
    }
    sit.reset(); sit.setLoop(THREE.LoopOnce, 1); sit.clampWhenFinished = true; sit.timeScale = 0.92; this.mixer.blendTo(sit, this.actions.values(), 0.25);
    this.currentAction = sit; return true;
  }

  /** Triggers Forward Jump when moving or Standing Jump when idle without T-pose flash. */
  triggerJump(isMoving) {
    if (this.activeJumpAction) return;
    const clipName = isMoving && this.actions.has("JumpForward") ? "JumpForward" : "JumpStand";
    const action = this.actions.get(clipName); if (!action) return;
    action.clampWhenFinished = true; this.activeJumpAction = action; this.playClip(clipName, true, 1.0);
  }
  /** Plays a looping or one-shot animation clip cleanly. */
  playClip(name, oneShot = false, speed = 1) {
    const next = this.actions.get(name); if (!next) return;
    if (next === this.currentAction && !oneShot && next.isRunning()) { next.timeScale = speed; return; }
    const duration = oneShot ? 0.14 : 0.2;
    const previous = this.currentAction;
    const strideChange = previous && ["Walk", "Run"].includes(name) && ["Walk", "Run"].includes(previous.getClip().name);
    const phase = strideChange ? previous.time / previous.getClip().duration : 0;
    next.reset(); next.setLoop(oneShot ? THREE.LoopOnce : THREE.LoopRepeat, oneShot ? 1 : Infinity);
    next.time = phase * next.getClip().duration;
    next.timeScale = speed;
    this.mixer.blendTo(next, this.actions.values(), duration);
    this.currentAction = next;
  }
  /** Returns jump phase state so movement stops during crouch (<24%) and landing (>49%). */
  getJumpMotionState() {
    if (!this.activeJumpAction) return { isJumping: false, isForward: false, airborneFactor: 0 };
    const clip = this.activeJumpAction.getClip(), p = this.activeJumpAction.time / Math.max(0.01, clip.duration);
    const isForward = clip.name === "JumpForward";
    return { isJumping: true, isForward, airborneFactor: isForward && p >= 0.24 && p <= 0.49 ? 1.0 : 0.0 };
  }
  /** Returns true while a polite Mixamo or procedural bow animation is actively playing. */
  isBowing() { return Boolean(this.activeBowAction || this.proceduralBowTime >= 0); }

  /** Triggers a calm polite bow using Quick Informal Bow.fbx if available, or procedural VRM fallback. */
  triggerBow() {
    const bow = this.actions.get("Bow");
    if (bow) { bow.clampWhenFinished = true; this.activeBowAction = bow; this.playClip("Bow", true, 0.95); }
    else { this.playClip("Idle", false, 1.0); this.proceduralBowTime = 0; }
  }

  /** Updates locomotion/jump/bow state blending; cancels bow immediately if externally moved. */
  update(dt, speed, isSprinting = false) {
    const useRun = isSprinting && speed > (this.currentAction === this.actions.get("Run") ? 2.35 : 2.7) && this.actions.has("Run");
    if (speed > 0.25 && this.isBowing()) { this.activeBowAction = null; this.proceduralBowTime = -1; }
    if (this.activeBowAction) {
      const doneAt = Math.min(1.05, Math.max(0.1, this.activeBowAction.getClip().duration - 0.18));
      if (this.activeBowAction.time >= doneAt) { this.activeBowAction = null; this.playClip("Idle", false, 1.0); }
    } else if (this.activeJumpAction) {
      if (this.activeJumpAction.time >= Math.max(0.1, this.activeJumpAction.getClip().duration - 0.16)) {
        this.activeJumpAction = null;
        if (useRun) this.playClip("Run", false, Math.max(0.85, speed / 4.4));
        else this.playClip(speed > 0.12 ? "Walk" : "Idle", false, speed > 0.12 ? Math.max(0.45, speed / 2.45) : 1.0);
      }
    } else if (useRun) this.playClip("Run", false, Math.max(0.85, speed / 4.4));
    else if (speed > (this.currentAction === this.actions.get("Walk") ? 0.07 : 0.14)) this.playClip("Walk", false, Math.max(0.45, speed / 2.45));
    else this.playClip("Idle", false, 1.0);
    this.mixer.update(dt);
    if (this.proceduralBowTime >= 0) {
      this.proceduralBowTime += dt;
      if (!PlayerPostureHelper.applyProceduralBow(this.vrm, this.proceduralBowTime)) this.proceduralBowTime = -1;
    }
  }
}
