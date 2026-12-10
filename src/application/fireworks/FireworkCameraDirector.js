import * as THREE from "three";

const PROFILES = {
  sparkler: { stepBack: 0, camBack: 2.35, side: 0.55, yCam: 1.44, fov: 44, lookY: 1.40, skyPitch: 0 },
  fountain: { stepBack: 13.0, camBack: 6.5, side: 1.85, yCam: 1.58, fov: 60, lookY: 12.2, skyPitch: 0.34 },
  chrysanthemum: { stepBack: 13.5, camBack: 6.4, side: 2.0, yCam: 1.62, fov: 60, lookY: 14.5, skyPitch: 0.40 },
  "grand-finale": { stepBack: 16.5, camBack: 7.0, side: 2.4, yCam: 1.72, fov: 64, lookY: 19.0, skyPitch: 0.46 },
};

const _goalPos = new THREE.Vector3(), _lookAt = new THREE.Vector3(), _probe = new THREE.Vector3();

/**
 * Computes distortion-free cinema camera trajectories & FOV widening so ground launches, player
 * silhouettes, and aerial firework bursts up to 30m fit simultaneously inside the viewport.
 */
export class FireworkCameraDirector {
  /** Initializes orbit offsets and default profile state. */
  constructor() { this.orbitYaw = 0; this.orbitPitch = 0; }
  /** Returns the calibrated step-back & FOV viewing profile for the given firework id. */
  static getProfile(itemId) { return PROFILES[itemId] || PROFILES.fountain; }
  /** Resets interactive orbit drag offsets when launching a new firework. */
  reset() { this.orbitYaw = 0; this.orbitPitch = 0; }
  /** Applies gentle pointer/touch look offsets during aerial viewing. */
  addDrag(dx, dy) {
    this.orbitYaw = THREE.MathUtils.clamp(this.orbitYaw - dx * 0.0032, -0.68, 0.68);
    this.orbitPitch = THREE.MathUtils.clamp(this.orbitPitch - dy * 0.0022, -0.22, 0.24);
  }

  /** Finds an unobstructed safe viewing spot behind/beside the launcher using collision probes. */
  static findRetreatSpot(lPos, baseYaw, dist, collisionSystem) {
    const out = new THREE.Vector3(lPos.x - Math.sin(baseYaw) * dist, lPos.y, lPos.z - Math.cos(baseYaw) * dist);
    if (!collisionSystem) return out;
    let bestPush = Infinity;
    for (const off of [0, 0.7, -0.7, 1.4, -1.4, Math.PI]) {
      const a = baseYaw + off, cx = lPos.x - Math.sin(a) * dist, cz = lPos.z - Math.cos(a) * dist;
      _probe.set(cx, lPos.y, cz); collisionSystem.resolvePosition(_probe, 0.36);
      const pEnd = Math.hypot(_probe.x - cx, _probe.z - cz);
      const mx = lPos.x - Math.sin(a) * dist * 0.5, mz = lPos.z - Math.cos(a) * dist * 0.5;
      _goalPos.set(mx, lPos.y, mz); collisionSystem.resolvePosition(_goalPos, 0.36);
      const total = pEnd + Math.hypot(_goalPos.x - mx, _goalPos.z - mz);
      if (total < 0.12) return _probe.clone();
      if (total < bestPush) { bestPush = total; out.copy(_probe); }
    }
    return out;
  }

  /** Smoothly positions & looks the camera while keeping the player anchored in lower foreground. */
  update(camera, dt, { itemId, phase, playerPos, launcherPos, yaw, collisionSystem }) {
    const prof = FireworkCameraDirector.getProfile(itemId);
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    let targetFov = prof.fov;

    if (itemId === "sparkler") {
      _goalPos.set(playerPos.x + fx * prof.camBack + rx * prof.side, playerPos.y + prof.yCam, playerPos.z + fz * prof.camBack + rz * prof.side);
      _lookAt.set(playerPos.x - fx * 0.15, playerPos.y + prof.lookY, playerPos.z - fz * 0.15);
    } else if (phase === "take_out" || phase === "place" || phase === "ignite" || phase === "stand_up") {
      targetFov = 42;
      _goalPos.set(playerPos.x + fx * 1.9 + rx * 1.95, playerPos.y + 0.92, playerPos.z + fz * 1.9 + rz * 1.95);
      _lookAt.set(playerPos.x + fx * 0.32, playerPos.y + 0.52, playerPos.z + fz * 0.32);
    } else {
      const viewYaw = Math.atan2(launcherPos.x - playerPos.x, launcherPos.z - playerPos.z) + this.orbitYaw;
      const wx = Math.sin(viewYaw), wz = Math.cos(viewYaw), wrx = Math.cos(viewYaw), wrz = -Math.sin(viewYaw);
      _goalPos.set(playerPos.x - wx * prof.camBack + wrx * prof.side, playerPos.y + prof.yCam, playerPos.z - wz * prof.camBack + wrz * prof.side);
      if (collisionSystem) {
        collisionSystem.resolvePosition(_goalPos, 0.38);
        _goalPos.y = Math.max((collisionSystem.getGroundHeight(_goalPos.x, _goalPos.z) || 0) + 0.85, _goalPos.y);
      }
      const dP = Math.hypot(playerPos.x - _goalPos.x, playerPos.z - _goalPos.z);
      const dL = Math.max(6.0, Math.hypot(launcherPos.x - _goalPos.x, launcherPos.z - _goalPos.z));
      const skyLift = phase === "step_back" ? 3.5 : prof.lookY + this.orbitPitch * 14;
      const maxPitch = (targetFov * 0.5 * Math.PI) / 180 + Math.atan2(playerPos.y + 0.12 - _goalPos.y, Math.max(2.5, dP));
      const pitch = Math.min(Math.atan2(skyLift - _goalPos.y, dL), maxPitch + Math.max(0, this.orbitPitch));
      _lookAt.set(launcherPos.x, _goalPos.y + Math.tan(pitch) * dL, launcherPos.z);
    }
    if (Math.abs(camera.fov - targetFov) > 0.05) { camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 3.2); camera.updateProjectionMatrix(); }
    camera.position.lerp(_goalPos, Math.min(1, dt * (phase === "watch" ? 3.4 : 4.2)));
    camera.lookAt(_lookAt);
  }

  /** Restores standard 42-degree Third-Person FOV upon firework completion. */
  restore(camera) { if (camera && Math.abs(camera.fov - 42) > 0.05) { camera.fov = 42; camera.updateProjectionMatrix(); } }
}
