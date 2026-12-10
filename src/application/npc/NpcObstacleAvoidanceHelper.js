import { NpcSmartDetourStepper } from "./NpcSmartDetourStepper.js";

/**
 * Steers walking NPCs smoothly around the player and nearby characters ahead so NPCs never walk
 * blindly into a standing player or collide head-on with other villagers.
 */
export class NpcObstacleAvoidanceHelper {
  /** Advances npcPos toward (targetX, targetZ) while steering clear of obstacles; avoids orbiting blocked goals. */
  static moveWithAvoidance(npcPos, targetX, targetZ, speed, dt, obstacles = [], selfRef = null, collisionSystem = null, radius = 0.34) {
    const dx = targetX - npcPos.x, dz = targetZ - npcPos.z, distToGoal = Math.hypot(dx, dz);
    if (distToGoal <= 0.16) return { arrived: true, steerX: 0, steerZ: 0 };
    const dirX = dx / distToGoal, dirZ = dz / distToGoal;
    let avoidX = 0, avoidZ = 0, goalBlocked = false;

    for (const obs of obstacles) {
      if (!obs || obs === selfRef) continue;
      const ox = obs.x ?? obs.position?.x, oz = obs.z ?? obs.position?.z;
      if (ox == null || oz == null) continue;
      const minDist = (obs.r ?? 0.40) + 0.40;
      if (Math.hypot(targetX - ox, targetZ - oz) < minDist + 0.15) goalBlocked = true;
      const toObsX = ox - npcPos.x, toObsZ = oz - npcPos.z, dist = Math.hypot(toObsX, toObsZ);
      if (dist < 1e-3 || dist > 1.85) continue;
      const forwardDot = toObsX * dirX + toObsZ * dirZ;
      if (forwardDot <= -0.15) continue;
      const cross = dirX * toObsZ - dirZ * toObsX, side = cross >= 0 ? -1 : 1;
      const weight = (1 - dist / 1.85) * 1.55;
      avoidX += (-dirZ * side) * weight; avoidZ += (dirX * side) * weight;
    }

    if (goalBlocked && distToGoal <= 1.05) return { arrived: true, steerX: dirX, steerZ: dirZ };
    let steerX = dirX + avoidX, steerZ = dirZ + avoidZ;
    const steerLen = Math.hypot(steerX, steerZ) || 1;
    steerX /= steerLen; steerZ /= steerLen;
    if (collisionSystem) {
      const res = NpcSmartDetourStepper.stepToward(npcPos, targetX, targetZ, speed, dt, collisionSystem, radius, { x: steerX, z: steerZ });
      steerX = res.steerX; steerZ = res.steerZ;
    } else {
      const step = Math.min(distToGoal, speed * dt);
      npcPos.x += steerX * step; npcPos.z += steerZ * step;
    }

    for (const obs of obstacles) {
      if (!obs || obs === selfRef) continue;
      const ox = obs.x ?? obs.position?.x, oz = obs.z ?? obs.position?.z;
      if (ox == null || oz == null) continue;
      const minDist = (obs.r ?? 0.40) + 0.40, pdx = npcPos.x - ox, pdz = npcPos.z - oz, pDist = Math.hypot(pdx, pdz);
      if (pDist > 1e-4 && pDist < minDist) { npcPos.x = ox + (pdx / pDist) * minDist; npcPos.z = oz + (pdz / pDist) * minDist; }
    }
    return { arrived: Math.hypot(targetX - npcPos.x, targetZ - npcPos.z) <= 0.16, steerX, steerZ };
  }
}
