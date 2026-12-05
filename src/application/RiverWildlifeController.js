import { WaterCollisionHelper } from "./WaterCollisionHelper.js";
import { TetWaterShaderFactory } from "../infrastructure/TetWaterShaderFactory.js";

/**
 * Steers all ambient river fish + visible Day 23 released red carp organically across the wide
 * countryside river channel, avoiding shorelines, pier legs, and each other with live water wakes.
 */
export class RiverWildlifeController {
  /** Initializes navigable river fish array and river boundary polygon from scene.userData. */
  constructor(scene) {
    const rw = scene?.userData?.riverWildlife;
    this.scene = scene;
    this.ambientFish = rw?.fishList || [];
    this.poly = rw?.riverPoly || null;
    this.elapsed = 0;
  }

  /** Picks a random safe point strictly >= 3m inside the main river channel (x: 24..115, z: 32..105). */
  pickSafeGoal(curX, curZ) {
    for (let k = 0; k < 24; k += 1) {
      const gx = 32 + Math.random() * 78, gz = 34 + Math.random() * 68;
      if (this.isNavigable(gx, gz)) return [gx, gz];
    }
    return [curX, curZ];
  }

  /** Returns true when (x, z) and a 2.4m safety buffer around it lie inside the river polygon. */
  isNavigable(x, z) {
    if (!this.poly || !WaterCollisionHelper.pointInPolygon(x, z, this.poly)) return false;
    const { dist } = WaterCollisionHelper.closestPolygonPoint(x, z, this.poly);
    return dist >= 2.6;
  }

  /** Steers ambient + visible released carp with S-wave tail/body undulation and updates river wakes. */
  update(dt, extraBoatWake = null) {
    if (!this.poly) return;
    this.elapsed += dt;
    const released = (this.scene?.userData?.releasedRiverCarp || []).filter((c) => c.visible);
    const allFish = [...this.ambientFish, ...released];
    const wakes = [];
    if (extraBoatWake) wakes.push(extraBoatWake);

    for (let i = 0; i < allFish.length; i += 1) {
      const f = allFish[i], u = f.userData;
      u.goalTimer = (u.goalTimer ?? 0) - dt;
      const dxG = (u.goalX ?? 58) - f.position.x, dzG = (u.goalZ ?? 56) - f.position.z;
      if (u.goalTimer <= 0 || Math.hypot(dxG, dzG) < 2.2) {
        const [gx, gz] = this.pickSafeGoal(f.position.x, f.position.z);
        u.goalX = gx; u.goalZ = gz; u.goalTimer = 3.5 + Math.random() * 4.5;
      }

      let fx = (u.goalX ?? 58) - f.position.x, fz = (u.goalZ ?? 56) - f.position.z;
      const gLen = Math.hypot(fx, fz) || 1;
      fx /= gLen; fz /= gLen;

      // Soft separation between river fish
      for (let j = 0; j < allFish.length; j += 1) {
        if (i === j) continue;
        const sx = f.position.x - allFish[j].position.x, sz = f.position.z - allFish[j].position.z, sd = Math.hypot(sx, sz);
        if (sd > 0.01 && sd < 2.2) { const w = (2.2 - sd) * 1.4; fx += (sx / sd) * w; fz += (sz / sd) * w; }
      }

      const desiredYaw = Math.atan2(fx, fz);
      let diff = desiredYaw - f.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      f.rotation.y += Math.max(-2.1 * dt, Math.min(2.1 * dt, diff));

      const spd = u.speed || 1.15;
      const nx = f.position.x + Math.sin(f.rotation.y) * spd * dt, nz = f.position.z + Math.cos(f.rotation.y) * spd * dt;
      if (this.isNavigable(nx, nz)) { f.position.x = nx; f.position.z = nz; }
      else { f.rotation.y += 1.4 * dt; u.goalTimer = 0; }
      f.position.y = 0.14;

      const phase = this.elapsed * (6.2 + spd * 2.2) + i * 1.37;
      if (u.tailPivot) u.tailPivot.rotation.y = Math.sin(phase) * 0.34;
      if (u.midBody) u.midBody.rotation.y = -Math.sin(phase - 0.5) * 0.09;
      if (i < 5) wakes.push({ x: f.position.x, z: f.position.z, yaw: f.rotation.y, curvature: Math.max(-0.4, Math.min(0.4, diff * 0.5)) });
    }
    if (wakes.length) TetWaterShaderFactory.updateWakes(this.scene, "river", wakes);
  }
}
