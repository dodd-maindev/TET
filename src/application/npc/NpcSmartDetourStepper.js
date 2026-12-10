import * as THREE from "three";

const DETOUR_STATE = new WeakMap();
const CANDIDATE_ANGLES_DEG = [35, -35, 65, -65, 95, -95, 125, -125];
const _probe = new THREE.Vector3();

/**
 * Dynamic obstacle-detour movement stepper for NPCs walking through village terrain and courtyards.
 * Probes tangent escape angles against VillageCollisionSystem when blocked and locks a detour side
 * briefly to prevent oscillation until the straight line toward the target is clear.
 */
export class NpcSmartDetourStepper {
  /** Measures collision push-out distance when testing a sample point ahead along (vx, vz). */
  static probePush(ox, oz, vx, vz, len, y, collisionSystem, radius) {
    const px = ox + vx * len, pz = oz + vz * len;
    _probe.set(px, y, pz);
    collisionSystem.resolvePosition(_probe, radius);
    return Math.hypot(_probe.x - px, _probe.z - pz);
  }

  /** Evaluates rotated tangent escape angles and returns the clearest forward-biased direction. */
  static selectDetourVector(pos, dirX, dirZ, step, collisionSystem, radius, prevSide) {
    let bestScore = Infinity, bestX = dirX, bestZ = dirZ, bestDeg = 0;
    const nearLen = Math.min(0.55, Math.max(step * 2, 0.35));
    for (const deg of CANDIDATE_ANGLES_DEG) {
      const rad = (deg * Math.PI) / 180;
      const cos = Math.cos(rad), sin = Math.sin(rad);
      const cx = dirX * cos - dirZ * sin;
      const cz = dirX * sin + dirZ * cos;
      const pNear = this.probePush(pos.x, pos.z, cx, cz, nearLen, pos.y, collisionSystem, radius);
      const pFar = this.probePush(pos.x, pos.z, cx, cz, 0.95, pos.y, collisionSystem, radius);
      const sideBonus = prevSide !== 0 && Math.sign(deg) === prevSide ? 0.22 : 0;
      const score = (pNear + pFar) * 9.0 + (1 - cos) * 0.45 - sideBonus;
      if (score < bestScore) { bestScore = score; bestX = cx; bestZ = cz; bestDeg = deg; }
    }
    return { bestX, bestZ, bestDeg };
  }

  /**
   * Advances pos toward (targetX, targetZ) with automatic static-obstacle detouring.
   * Returns actual steering direction { steerX, steerZ, dist } for smooth character rotation.
   */
  static stepToward(pos, targetX, targetZ, speed, dt, collisionSystem, radius = 0.28, steerHint = null) {
    const dx = targetX - pos.x, dz = targetZ - pos.z, dist = Math.hypot(dx, dz);
    if (dist <= 1e-4) return { steerX: 0, steerZ: 0, dist: 0 };
    const hintLen = steerHint ? Math.hypot(steerHint.x, steerHint.z) : 0;
    const dirX = hintLen > 1e-4 ? steerHint.x / hintLen : dx / dist;
    const dirZ = hintLen > 1e-4 ? steerHint.z / hintLen : dz / dist;
    const step = Math.min(dist, speed * dt);

    if (!collisionSystem) {
      pos.x += dirX * step; pos.z += dirZ * step;
      return { steerX: dirX, steerZ: dirZ, dist };
    }

    const lookLen = Math.min(dist, 0.90);
    const straightPush = this.probePush(pos.x, pos.z, dirX, dirZ, lookLen, pos.y, collisionSystem, radius);
    const stepPush = this.probePush(pos.x, pos.z, dirX, dirZ, step, pos.y, collisionSystem, radius);
    const blocked = straightPush > 0.015 || stepPush > 0.012;
    const state = DETOUR_STATE.get(pos) || { side: 0, timer: 0 };

    if (!blocked) {
      if (state.timer > 0) {
        state.timer = Math.max(0, state.timer - dt * 2.5);
        if (state.timer <= 0) state.side = 0;
        DETOUR_STATE.set(pos, state);
      }
      if (state.timer <= 0) {
        pos.x += dirX * step; pos.z += dirZ * step;
        collisionSystem.resolvePosition(pos, radius);
        return { steerX: dirX, steerZ: dirZ, dist };
      }
    }

    const { bestX, bestZ, bestDeg } = this.selectDetourVector(pos, dirX, dirZ, step, collisionSystem, radius, state.side);
    state.side = Math.sign(bestDeg) || state.side || 1;
    state.timer = blocked ? 0.55 : Math.max(0, state.timer - dt);
    DETOUR_STATE.set(pos, state);

    pos.x += bestX * step; pos.z += bestZ * step;
    collisionSystem.resolvePosition(pos, radius);
    return { steerX: bestX, steerZ: bestZ, dist };
  }
}
