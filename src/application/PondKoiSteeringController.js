import { PondAvoidanceHelper } from "./PondAvoidanceHelper.js";

/**
 * Drives pond-wide random exploration for Koi fish with predictive swerve avoidance
 * and hard colliders against sibling fish, lotus pads, swimming frogs, pavilion, and shoreline.
 */
export class PondKoiSteeringController {
  /** Initializes independent far-reaching pond goals, speeds, and collider lists. */
  constructor(carpList, bounds, lotusPads = [], frogs = []) {
    this.carpList = carpList || []; this.lotusPads = lotusPads || []; this.frogs = frogs || [];
    this.bounds = bounds || { cx: -3, cz: 51.5, rx: 11.0, rz: 9.0, pavX: -3.5, pavZ: 51.8, pavR: 3.85 };
    this.states = this.carpList.map((carp, i) => {
      const yaw = (i / Math.max(1, this.carpList.length)) * Math.PI * 2 + 0.45;
      const g = PondAvoidanceHelper.pickRandomPondGoal(carp.position.x, carp.position.z, this.bounds, this.lotusPads, 8.0);
      return { yaw, goalX: g.x, goalZ: g.z, goalTimer: 6.5 + i * 1.1, speed: 1.05 + (i % 3) * 0.22, targetSpeed: 1.25, swimPhase: i * 1.4 };
    });
  }

  /** Builds predictive obstacle list for Koi index i excluding itself and perched frogs. */
  buildObstacles(i) {
    const b = this.bounds, obs = [{ x: b.pavX, z: b.pavZ, guard: b.pavR + 1.4, weight: 7.5 }];
    for (let j = 0; j < this.carpList.length; j++) if (j !== i) obs.push({ x: this.carpList[j].position.x, z: this.carpList[j].position.z, guard: 2.5, weight: 6.5 });
    for (const f of this.frogs) if (Math.abs(f.position.y - 0.195) <= 0.05) obs.push({ x: f.position.x, z: f.position.z, guard: 2.2, weight: 7.0 });
    for (const pad of this.lotusPads) obs.push({ x: pad.x, z: pad.z, guard: (pad.radius || 0.7) + 1.05, weight: 5.5 });
    return obs;
  }

  /** Enforces hard circle separation between all koi, lotus pads, frogs, pavilion, and shore. */
  resolveHardColliders() {
    const b = this.bounds;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < this.carpList.length; i++) {
        const pi = this.carpList[i].position;
        for (let j = i + 1; j < this.carpList.length; j++) {
          const pj = this.carpList[j].position, dx = pi.x - pj.x, dz = pi.z - pj.z, d = Math.hypot(dx, dz);
          if (d < 0.76) { const u = 0.5 * (0.76 - d) / Math.max(d, 1e-4); pi.x += dx * u; pi.z += dz * u; pj.x -= dx * u; pj.z -= dz * u; }
        }
        for (const pad of this.lotusPads) {
          const minR = (pad.radius || 0.7) + 0.22, dx = pi.x - pad.x, dz = pi.z - pad.z, d = Math.hypot(dx, dz);
          if (d < minR) { const ux = d > 1e-4 ? dx / d : 1, uz = d > 1e-4 ? dz / d : 0; pi.x = pad.x + ux * minR; pi.z = pad.z + uz * minR; }
        }
        for (const f of this.frogs) {
          if (Math.abs(f.position.y - 0.195) > 0.05) continue;
          const dx = pi.x - f.position.x, dz = pi.z - f.position.z, d = Math.hypot(dx, dz);
          if (d < 0.58) { const ux = d > 1e-4 ? dx / d : 1, uz = d > 1e-4 ? dz / d : 0; pi.x = f.position.x + ux * 0.58; pi.z = f.position.z + uz * 0.58; }
        }
        const pdx = pi.x - b.pavX, pdz = pi.z - b.pavZ, pd = Math.hypot(pdx, pdz);
        if (pd < b.pavR + 0.12) { const ux = pdx / (pd || 1), uz = pdz / (pd || 1); pi.x = b.pavX + ux * (b.pavR + 0.12); pi.z = b.pavZ + uz * (b.pavR + 0.12); }
        const nx = (pi.x - b.cx) / b.rx, nz = (pi.z - b.cz) / b.rz, nd = Math.hypot(nx, nz);
        if (nd > 0.94) { pi.x = b.cx + (nx / nd) * b.rx * 0.94; pi.z = b.cz + (nz / nd) * b.rz * 0.94; }
      }
    }
  }

  /** Steers all koi freely across the whole pond toward random exploration goals with smooth swerving. */
  update(dt) {
    const b = this.bounds;
    for (let i = 0; i < this.carpList.length; i++) {
      const carp = this.carpList[i], st = this.states[i], pos = carp.position;
      st.goalTimer -= dt;
      const gdx = st.goalX - pos.x, gdz = st.goalZ - pos.z, gDist = Math.hypot(gdx, gdz);
      if (gDist < 2.0 || st.goalTimer <= 0) {
        const ng = PondAvoidanceHelper.pickRandomPondGoal(pos.x, pos.z, b, this.lotusPads, 8.0);
        st.goalX = ng.x; st.goalZ = ng.z; st.goalTimer = 7.0 + Math.random() * 5.0;
        st.targetSpeed = 0.80 + Math.random() * 1.15;
      }
      const gInv = 1 / Math.max(gDist, 1e-4);
      const sway = Math.sin(st.swimPhase * 0.22 + i * 1.7) * 0.35;
      let steerX = gdx * gInv * 1.5 - gdz * gInv * sway, steerZ = gdz * gInv * 1.5 + gdx * gInv * sway;
      const nx = (pos.x - b.cx) / b.rx, nz = (pos.z - b.cz) / b.rz, nDist = Math.hypot(nx, nz);
      if (nDist > 0.76) { const p = (nDist - 0.76) * 5.0; steerX -= (nx / (nDist || 1)) * p; steerZ -= (nz / (nDist || 1)) * p; }
      const av = PondAvoidanceHelper.computeAvoidanceVector(pos, st.yaw, this.buildObstacles(i), 0.95);
      steerX += av.sx; steerZ += av.sz;
      const desiredYaw = Math.atan2(steerX, steerZ);
      const diff = Math.atan2(Math.sin(desiredYaw - st.yaw), Math.cos(desiredYaw - st.yaw));
      const maxTurn = (av.urgency > 0.25 ? 3.6 : 2.35) * dt;
      st.yaw += Math.max(-maxTurn, Math.min(maxTurn, diff * Math.min(1, dt * (3.6 + av.urgency * 3.0))));
      st.speed += (st.targetSpeed - st.speed) * Math.min(1, dt * 1.8);
      pos.x += Math.sin(st.yaw) * st.speed * dt; pos.z += Math.cos(st.yaw) * st.speed * dt;
      carp.rotation.y = st.yaw;
      st.swimPhase += dt * (4.8 + st.speed * 4.4);
      if (carp.userData.bodyMidPivot) carp.userData.bodyMidPivot.rotation.y = Math.sin(st.swimPhase) * 0.20;
      if (carp.userData.tailPivot) carp.userData.tailPivot.rotation.y = Math.sin(st.swimPhase - 0.9) * 0.42;
    }
    this.resolveHardColliders();
  }
}
