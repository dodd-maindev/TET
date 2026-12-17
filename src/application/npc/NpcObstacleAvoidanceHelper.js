import { NpcSmartDetourStepper } from "./NpcSmartDetourStepper.js";
import { NpcSmoothLocomotionHelper } from "./NpcSmoothLocomotionHelper.js";

/**
 * Steers walking NPCs smoothly around the player and nearby characters ahead so NPCs curve
 * organically around bends and obstacles without walking blindly into villagers.
 */
export class NpcObstacleAvoidanceHelper {
  /** Advances npcPos toward (targetX, targetZ) along a smoothed curved steering vector. */
  static moveWithAvoidance(npcPos, targetX, targetZ, speed, dt, obstacles = [], selfRef = null, collisionSystem = null, radius = 0.34) {
    const dx = targetX - npcPos.x, dz = targetZ - npcPos.z, distToGoal = Math.hypot(dx, dz);
    if (distToGoal <= 0.16) return { arrived: true, steerX: 0, steerZ: 0 };
    const dirX = dx / distToGoal, dirZ = dz / distToGoal, detectR = 2.55;
    let avoidX = 0, avoidZ = 0, goalBlocked = false;

    for (const obs of obstacles) {
      if (!obs || obs === selfRef) continue;
      const ox = obs.x ?? obs.position?.x, oz = obs.z ?? obs.position?.z;
      if (ox == null || oz == null) continue;
      const minDist = (obs.r ?? 0.46) + 0.46;
      if (Math.hypot(targetX - ox, targetZ - oz) < minDist + 0.15) goalBlocked = true;
      const toObsX = ox - npcPos.x, toObsZ = oz - npcPos.z, dist = Math.hypot(toObsX, toObsZ);
      if (dist < 1e-3 || dist > detectR || toObsX * dirX + toObsZ * dirZ <= -0.20) continue;
      const cross = dirX * toObsZ - dirZ * toObsX;
      let side = cross >= 0 ? -1 : 1;
      if (collisionSystem) {
        const pushA = NpcSmartDetourStepper.probePush(npcPos.x, npcPos.z, -dirZ * side, dirX * side, 0.95, npcPos.y, collisionSystem, radius);
        const pushB = NpcSmartDetourStepper.probePush(npcPos.x, npcPos.z, dirZ * side, -dirX * side, 0.95, npcPos.y, collisionSystem, radius);
        if (pushA > 0.04 && pushB + 0.02 < pushA) side = -side;
      }
      const t = Math.max(0, Math.min(1, 1 - (dist - minDist * 0.85) / (detectR - minDist * 0.85)));
      const tangW = t * 1.15 + t * t * 2.6;
      const radW = Math.max(0, Math.min(1, 1 - (dist - minDist * 0.75) / (0.45 + minDist * 0.25))) * 2.2;
      avoidX += (-dirZ * side) * tangW - (toObsX / dist) * radW;
      avoidZ += (dirX * side) * tangW - (toObsZ / dist) * radW;
    }

    if (goalBlocked && distToGoal <= 1.15) return { arrived: true, steerX: dirX, steerZ: dirZ };
    const owner = selfRef || npcPos;
    const rawX = dirX + avoidX, rawZ = dirZ + avoidZ, sx = npcPos.x, sz = npcPos.z;
    const sm = NpcSmoothLocomotionHelper.smoothSteerDirection(owner, rawX, rawZ, dt, 6.2);
    const vel = NpcSmoothLocomotionHelper.stepCurvedVelocity(owner, sm.x, sm.z, speed, dt, distToGoal, false);
    const curvedSpeed = vel.speed > 1e-4 ? vel.speed : speed;
    let outX = sm.x, outZ = sm.z;
    if (collisionSystem) {
      const res = NpcSmartDetourStepper.stepToward(npcPos, targetX, targetZ, curvedSpeed, dt, collisionSystem, radius, sm);
      outX = res.steerX; outZ = res.steerZ;
    } else {
      const step = Math.min(distToGoal, curvedSpeed * dt);
      npcPos.x += sm.x * step; npcPos.z += sm.z * step;
    }

    for (const obs of obstacles) {
      if (!obs || obs === selfRef) continue;
      const ox = obs.x ?? obs.position?.x, oz = obs.z ?? obs.position?.z;
      if (ox == null || oz == null) continue;
      const minDist = (obs.r ?? 0.46) + 0.46, pdx = npcPos.x - ox, pdz = npcPos.z - oz, pDist = Math.hypot(pdx, pdz);
      if (pDist > 1e-4 && pDist < minDist) { npcPos.x = ox + (pdx / pDist) * minDist; npcPos.z = oz + (pdz / pDist) * minDist; }
    }
    if (collisionSystem) collisionSystem.resolvePosition(npcPos, radius);
    NpcSmoothLocomotionHelper.syncVelocityAfterCollision(owner, npcPos.x - sx, npcPos.z - sz, dt);
    return { arrived: Math.hypot(targetX - npcPos.x, targetZ - npcPos.z) <= 0.16, steerX: outX, steerZ: outZ };
  }
}