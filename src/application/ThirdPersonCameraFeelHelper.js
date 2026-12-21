import * as THREE from "three";

const SENS_KEY = "tet_mouse_sensitivity", RETURN_DURATION = 0.45, BASE_FOV = 42, SPRINT_FOV = 45.5;
const smootherstep = (t) => t * t * t * (t * (t * 6 - 15) + 10);
let cachedSensitivity = null;

/** Enhances Third-Person camera feel: sensitivity, shoulder offset, near fade, sprint FOV, and return blend. */
export class ThirdPersonCameraFeelHelper {
  /** Initializes smooth return-blend state, sprint FOV tracking, and near-fade cache. */
  constructor() {
    this.returnElapsed = RETURN_DURATION;
    this.returnFromPos = new THREE.Vector3();
    this.returnFromLook = new THREE.Vector3();
    this._blendLook = new THREE.Vector3();
    this.currentFov = BASE_FOV;
    this._lastFade = 1; this._fadeMats = null; this._fadeRoot = null;
  }

  /** Returns persisted mouse look sensitivity multiplier clamped to [0.5, 2.0]. */
  static getSensitivity() {
    if (cachedSensitivity != null) return cachedSensitivity;
    try {
      const raw = typeof localStorage !== "undefined" ? Number(localStorage.getItem(SENS_KEY)) : NaN;
      cachedSensitivity = Number.isFinite(raw) ? Math.max(0.5, Math.min(2.0, raw)) : 1.0;
    } catch { cachedSensitivity = 1.0; }
    return cachedSensitivity;
  }

  /** Updates and persists mouse look sensitivity multiplier in [0.5, 2.0]. */
  static setSensitivity(value) {
    const num = Number(value);
    cachedSensitivity = Number.isFinite(num) ? Math.max(0.5, Math.min(2.0, num)) : 1.0;
    try { if (typeof localStorage !== "undefined") localStorage.setItem(SENS_KEY, String(cachedSensitivity)); } catch { /* ignore */ }
  }

  /** Captures the free-orbit camera pose to smoothly blend back into Third-Person mode. */
  beginReturnBlend(camera, controlsTarget) {
    this.returnFromPos.copy(camera.position);
    this.returnFromLook.copy(controlsTarget);
    this.returnElapsed = 0;
  }

  /** Applies smootherstep transition back from minimap free orbit; returns true while blending. */
  applyReturnBlend(camera, controlsTarget, thirdPos, thirdLook, dt) {
    if (this.returnElapsed >= RETURN_DURATION) return false;
    this.returnElapsed = Math.min(RETURN_DURATION, this.returnElapsed + dt);
    const e = smootherstep(this.returnElapsed / RETURN_DURATION);
    camera.position.lerpVectors(this.returnFromPos, thirdPos, e);
    this._blendLook.lerpVectors(this.returnFromLook, thirdLook, e);
    camera.lookAt(this._blendLook); controlsTarget.copy(this._blendLook);
    return true;
  }

  /** Computes subtle right-shoulder framing offset that clears the center reticle at close zoom. */
  computeShoulderOffset(yaw, distance, armRatio, overviewBlend, outVec) {
    const zoomWeight = Math.max(0, Math.min(1, (4.8 - distance) / 2.6));
    const mag = 0.26 * zoomWeight * Math.max(0, Math.min(1, armRatio)) * (1 - overviewBlend);
    return outVec.set(Math.cos(yaw) * mag, 0, -Math.sin(yaw) * mag);
  }

  /** Smoothly fades the player mesh when the camera pushes very close in tight corners. */
  updateNearFade(vrmScene, effectiveDistance) {
    if (!vrmScene) return;
    if (this._fadeRoot !== vrmScene) {
      this._fadeRoot = vrmScene; this._fadeMats = []; this._lastFade = 1;
      vrmScene.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
          if (!m.userData._camOrigFade) m.userData._camOrigFade = { transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite };
          if (!this._fadeMats.includes(m)) this._fadeMats.push(m);
        }
      });
    }
    const alpha = effectiveDistance >= 1.15 ? 1 : effectiveDistance <= 0.68 ? 0 : (effectiveDistance - 0.68) / 0.47;
    if (Math.abs(alpha - this._lastFade) < 0.02) return;
    this._lastFade = alpha; vrmScene.visible = alpha > 0.02;
    for (let i = 0; i < this._fadeMats.length; i += 1) {
      const m = this._fadeMats[i], orig = m.userData._camOrigFade;
      if (alpha >= 0.99) { m.transparent = orig.transparent; m.opacity = orig.opacity; m.depthWrite = orig.depthWrite; }
      else { m.transparent = true; m.opacity = orig.opacity * alpha; m.depthWrite = false; }
    }
  }

  /** Restores full character opacity and visibility immediately on mode switches. */
  resetFade(vrmScene) { if (vrmScene) { vrmScene.visible = true; this.updateNearFade(vrmScene, 2.0); } }

  /** Smoothly widens FOV slightly while sprinting outdoors to add momentum feel. */
  updateSprintFov(camera, speed, isHoldingOverview, dt) {
    const targetFov = speed > 3.2 && !isHoldingOverview ? SPRINT_FOV : BASE_FOV;
    this.currentFov += (targetFov - this.currentFov) * (1 - Math.exp(-dt * 7.5));
    if (Math.abs(camera.fov - this.currentFov) > 0.01) { camera.fov = this.currentFov; camera.updateProjectionMatrix(); }
  }
}
