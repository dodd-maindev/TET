import { EarphonePoseSolver } from "./EarphonePoseSolver.js";

/**
 * Drives smoothly interpolated VRM bone poses (sit-down, earphones, phone, sleep, window gaze).
 */
export class VrmCutscenePoseController {
  /** Binds the pose controller to a loaded VRM instance and initializes smoothed bone caches. */
  constructor(vrm) {
    this.vrm = vrm; this.bones = vrm.humanoid;
    this.smoothBlink = 0; this.smoothHappy = 0; this.cache = new Map(); this.earTargets = null;
  }

  /** Smoothly interpolates a VRM normalized bone toward (tx, ty, tz) with zero abrupt snapping. */
  lerpBone(name, tx, ty, tz, dt, rate = 4.2) {
    const node = this.bones?.getNormalizedBoneNode(name);
    if (!node) return;
    const prev = this.cache.get(name) || [node.rotation.x, node.rotation.y, node.rotation.z], k = Math.min(1, dt * rate);
    const next = [prev[0] + (tx - prev[0]) * k, prev[1] + (ty - prev[1]) * k, prev[2] + (tz - prev[2]) * k];
    this.cache.set(name, next); node.rotation.set(next[0], next[1], next[2]);
  }

  /** Smoothly bends knees & arms according to sitProgress (0 = standing, 1 = seated) and phase. */
  applySeatedPose({ phase, t, dt = 0.016, busSway, sitProgress = 1, earphones = null }) {
    const s = Math.max(0, Math.min(1, sitProgress));
    this.lerpBone("hips", 0, 0, busSway * 0.015, dt, 6);
    this.lerpBone("spine", -0.04 * s, 0, busSway * 0.02, dt, 5);
    this.lerpBone("chest", (-0.02 + Math.sin(t * 1.8) * 0.012) * s, 0, 0, dt, 5);
    this.lerpBone("leftUpperLeg", -1.42 * s, 0, 0.06 * s, dt, 6); this.lerpBone("rightUpperLeg", -1.42 * s, 0, -0.06 * s, dt, 6);
    this.lerpBone("leftLowerLeg", 1.42 * s, 0, 0, dt, 6); this.lerpBone("rightLowerLeg", 1.42 * s, 0, 0, dt, 6);

    // Default relaxed seated arms on lap
    let lU = [0, -0.32 * s, -1.14], lL = [0, -0.45 * s, 0];
    let rU = [0, 0.32 * s, 1.14], rL = [0, 0.45 * s, 0], rH = [0, 0, 0];
    let hd = [0, 0, 0];

    let fingerCurl = 0;
    if (phase === "earphones") {
      if (!this.earTargets) this.earTargets = EarphonePoseSolver.solve(this.vrm, earphones);
      const up = Math.min(1, Math.max(0, (t - 40.5) / 2.2));
      const down = Math.min(1, Math.max(0, (t - 46.8) / 1.8));
      const lift = up * (1 - down * 0.75);
      fingerCurl = lift;
      lU = [0.15, -0.72, -0.95]; lL = [0, -0.92, 0];
      rU = this.earTargets.rU.map((v, idx) => (idx === 2 ? 1.05 + (v - 1.05) * lift : v * lift));
      rL = this.earTargets.rL.map((v) => v * lift);
      rH = this.earTargets.rH.map((v) => v * lift);
      hd = [0.04, -0.06 * lift, 0.06 * lift];
    } else if (phase === "phone") {
      lU = [0.05, -0.52, -1.02]; lL = [0, -0.72, 0];
      rU = [0.05, 0.52, 1.02]; rL = [0, 0.72, 0];
      hd = [0.24, 0, 0];
    } else if (phase === "listenOpen") {
      // Camera pulls up from phone: eyes clearly OPEN, looking forward calmly as song plays
      hd = [-0.02 + Math.sin(t * 1.1) * 0.015, 0.0, 0.0];
    } else if (phase === "eyesClosed") {
      // Slowly closes eyes while still facing forward, soaking in the music
      hd = [-0.05 + Math.sin(t * 1.1) * 0.015, -0.08, -0.03];
    } else if (phase === "window") {
      // Natural 30-degree gaze toward window (-X): looks out from behind AND shows 3/4 side profile from front
      hd = [0.02 + Math.sin(t * 0.65) * 0.018, -0.52 + Math.sin(t * 0.35) * 0.04, 0.03];
    }

    const armRate = phase === "earphones" ? 4.4 : 3.2;
    this.lerpBone("leftUpperArm", lU[0], lU[1], lU[2], dt, armRate); this.lerpBone("leftLowerArm", lL[0], lL[1], lL[2], dt, armRate);
    this.lerpBone("rightUpperArm", rU[0], rU[1], rU[2], dt, armRate); this.lerpBone("rightLowerArm", rL[0], rL[1], rL[2], dt, armRate);
    this.lerpBone("rightHand", rH[0], rH[1], rH[2], dt, armRate);
    for (const f of ["rightMiddleProximal", "rightRingProximal", "rightLittleProximal"]) {
      this.lerpBone(f, 0, 0, 1.15 * fingerCurl, dt, armRate);
    }
    this.lerpBone("head", hd[0], hd[1], hd[2], dt, 1.6);

    const em = this.vrm.expressionManager;
    if (em) {
      const cycle = t % 4.6;
      const autoBlink = cycle > 4.35 ? Math.sin(((cycle - 4.35) / 0.25) * Math.PI) : 0;
      const targetBlink = phase === "eyesClosed" ? 0.86 : 0.0;
      this.smoothBlink += (targetBlink - this.smoothBlink) * Math.min(1, dt * (phase === "eyesClosed" ? 1.5 : 1.2));
      const targetHappy = phase === "eyesClosed" || phase === "listenOpen" ? 0.14 : phase === "window" ? 0.08 : 0.0;
      this.smoothHappy += (targetHappy - this.smoothHappy) * Math.min(1, dt * 1.6);
      em.setValue("blink", Math.max(this.smoothBlink, autoBlink));
      em.setValue("happy", this.smoothHappy);
      em.setValue("relaxed", 0.0);
    }
  }

  /** Overrides the right arm after Walk mixer update so the hand pulls/carries the suitcase clear of bus steps. */
  applySuitcasePullPose(suitcase, groundY) {
    this.bones?.getNormalizedBoneNode("rightUpperArm")?.rotation.set(0.0, -0.45, 0.92);
    this.bones?.getNormalizedBoneNode("rightLowerArm")?.rotation.set(0.0, 0.10, 0.0);
    this.vrm.scene.updateMatrixWorld(true);
    const hand = this.bones?.getNormalizedBoneNode("rightHand");
    if (!hand || !suitcase) return;
    const pos = hand.getWorldPosition(suitcase.position.clone());
    const yaw = this.vrm.scene.rotation.y;
    const rightX = -Math.cos(yaw), rightZ = Math.sin(yaw);
    const sx = pos.x - Math.sin(yaw) * 0.42 + rightX * 0.18;
    const sz = pos.z - Math.cos(yaw) * 0.42 + rightZ * 0.18;
    // Compute suitcase's own step height so it lifts cleanly down the bus stairs instead of clipping through them
    let sy = groundY;
    if (sx < 3.65) {
      const stepT = Math.max(0, Math.min(1, (sx - 2.95) / 0.70));
      sy = Math.max(groundY, 0.88 - stepT * 0.72 + Math.sin(stepT * Math.PI) * 0.14);
    }
    suitcase.position.set(sx, sy, sz);
    suitcase.rotation.set(sx < 3.65 ? 0.12 : 0.38, yaw, 0);
  }
}
