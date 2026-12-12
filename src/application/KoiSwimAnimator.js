import * as THREE from "three";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Drives natural burst-and-glide traveling S-wave swimming, mid-air thrash, and calm depth glide. */
export class KoiSwimAnimator {
  /** Updates procedural S-wave spine deformation, body bank, shadow sync, and returns surface proximity [0..1]. */
  static update(fish, s, dt, speed, turnRate, depthY, isLeaping = false) {
    const u = fish.userData;
    const fDt = Math.min(1, dt * 3.5);
    s.smoothTurn = (s.smoothTurn || 0) + (turnRate - (s.smoothTurn || 0)) * fDt;
    s.phase = (s.phase ?? Math.random() * 6.28) + dt * (isLeaping ? 24.0 : 3.2 + speed * 4.4);
    const glide = isLeaping ? 1.0 : 0.65 + 0.35 * Math.sin(s.phase * 0.24);
    const waveAmp = isLeaping ? 0.16 : (0.045 + Math.min(0.11, speed * 0.075)) * glide;
    const bend = isLeaping ? Math.sin(s.phase * 0.4) * 0.12 : clamp(-s.smoothTurn * 0.085, -0.14, 0.14);
    if (u.koiUniforms) {
      u.koiUniforms.uPhase.value = s.phase;
      u.koiUniforms.uAmp.value = waveAmp;
      u.koiUniforms.uBend.value = bend;
      if (u.bodyMidPivot) u.bodyMidPivot.rotation.y = 0;
      if (u.tailPivot) u.tailPivot.rotation.y = 0;
    } else {
      const w = Math.sin(s.phase);
      if (u.bodyMidPivot) u.bodyMidPivot.rotation.y = w * 0.12 * glide + bend;
      if (u.tailPivot) u.tailPivot.rotation.y = Math.sin(s.phase - 1.15) * 0.34 * glide + bend * 1.4;
    }
    if (u.bedShadow) {
      u.bedShadow.position.set(fish.position.x, -0.34, fish.position.z);
      u.bedShadow.rotation.y = fish.rotation.y;
    }
    if (isLeaping) return 0;
    fish.rotation.z += (clamp(s.smoothTurn * 0.09, -0.14, 0.14) - fish.rotation.z) * fDt;
    s.depthTimer = (s.depthTimer ?? 0) - dt;
    if (s.depthTimer <= 0) {
      const span = depthY.max - depthY.min;
      s.targetY = clamp(depthY.min + (0.28 + Math.random() * 0.72) * span, depthY.min, depthY.max);
      s.depthTimer = 5.5 + Math.random() * 6.5;
    }
    const maxStep = 0.022 * dt;
    const dy = clamp((s.targetY ?? depthY.max - 0.04) - fish.position.y, -maxStep, maxStep);
    fish.position.y = clamp(fish.position.y + dy, depthY.min, depthY.max);
    fish.rotation.x += (clamp(-dy / Math.max(dt, 0.016) * 2.2, -0.10, 0.10) - fish.rotation.x) * fDt;
    return KoiSwimAnimator.surfaceProximity(fish, depthY.min, depthY.max);
  }

  /** Returns normalized [0..1] surface proximity for ripple & wake emissions. */
  static surfaceProximity(fish, minY = -0.14, maxY = 0.065) {
    return clamp(1 - (maxY - fish.position.y) / Math.max(0.04, (maxY - minY) * 0.4), 0, 1);
  }
}
