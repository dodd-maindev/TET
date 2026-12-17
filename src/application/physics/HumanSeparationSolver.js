import * as THREE from "three";

const _candA = new THREE.Vector3(), _candB = new THREE.Vector3();

/** Resolves radius-driven separation and social clearance across registered `HumanEntity` instances. */
export class HumanSeparationSolver {
  /** Pushes `targetPos` outward from (ox, oz), re-resolving static colliders and sliding laterally if pinned. */
  static pushOutFromHuman(world, targetPos, entity, ox, oz, ux, uz, minD) {
    const bodyR = Math.max(0.20, entity?.dimensions?.radius || 0.24);
    targetPos.x = ox + ux * minD; targetPos.z = oz + uz * minD;
    world.resolveStaticPosition(targetPos, bodyR, true);
    let bestD = Math.hypot(targetPos.x - ox, targetPos.z - oz);
    if (bestD < minD - 0.05) {
      for (const [cand, tx, tz] of [[_candA, -uz, ux], [_candB, uz, -ux]]) {
        cand.set(ox + tx * minD, targetPos.y || 0, oz + tz * minD);
        world.resolveStaticPosition(cand, bodyR, true);
        const cd = Math.hypot(cand.x - ox, cand.z - oz);
        if (cd > bestD + 1e-3) { bestD = cd; targetPos.x = cand.x; targetPos.z = cand.z; }
      }
    }
  }

  /** Computes required separation strictly from both entity radii plus configurable social & posture buffers. */
  static computePairMinDistance(mover, other) {
    const moverR = mover?.dimensions?.radius || 0.28, otherR = other?.dimensions?.radius || 0.28;
    const hardMin = moverR + otherR;
    const social = (mover?.personalBuffer ?? 0.07) + (other?.personalBuffer ?? 0.07);
    const stateExtra = other?.getEffectiveSeated?.() ? 0.04 : other?.getEffectiveBusy?.() ? 0.02 : 0;
    return Math.max(hardMin, hardMin + social + stateExtra);
  }

  /** Enforces solid body separation between a moving HumanEntity and other active humans without shoving busy anchors. */
  static resolveHumanSeparation(world, mover, pos, vel = null, { onlyAgainstPlayer = false } = {}) {
    if (!world || !mover || !pos || mover.getEffectiveSeated?.() || mover.getEffectiveBusy?.()) return;
    world.syncHumans();
    const stationaryMover = mover.isPlayer && (!vel || Math.hypot(vel.x, vel.z) < 0.08);
    for (let pass = 0; pass < 2; pass++) {
      for (const other of world.humans) {
        if (other === mover || !other.isActiveInDomain(world.domain)) continue;
        if (onlyAgainstPlayer && !other.isPlayer) continue;
        const ox = other.collider.cx, oz = other.collider.cz, minD = this.computePairMinDistance(mover, other);
        const dx = pos.x - ox, dz = pos.z - oz, dist = Math.hypot(dx, dz);
        if (dist >= minD) continue;
        const nx = dist > 1e-4 ? dx / dist : Math.sin((pos.x + pos.z) * 1.7 + 0.5) || 0, nz = dist > 1e-4 ? dz / dist : Math.cos((pos.x + pos.z) * 1.7 + 0.5) || 1;
        const nLen = Math.hypot(nx, nz) || 1, ux = nx / nLen, uz = nz / nLen;
        if (stationaryMover && other.isDynamicWalker?.() && other.meshRoot) {
          this.pushOutFromHuman(world, other.meshRoot.position, other, pos.x, pos.z, -ux, -uz, minD);
          other.syncPosition(); continue;
        }
        this.pushOutFromHuman(world, pos, mover, ox, oz, ux, uz, minD);
        if (vel) { const vn = vel.x * ux + vel.z * uz; if (vn < 0) { vel.x -= ux * vn; vel.z -= uz * vn; } }
      }
    }
    mover.syncPosition();
  }

  /** Returns true when `(x, z)` is blocked by another visible human (radius-driven) or a reserved slot. */
  static isPointBlocked(world, x, z, ownerId, radius = 0.20, { checkSlots = true } = {}) {
    if (checkSlots && world.slots.isNearReservedSpot(x, z, ownerId, radius)) return true;
    for (const h of world.humans) {
      if (h.id === ownerId || h.controller === ownerId || !h.isActiveInDomain(world.domain)) continue;
      const clearance = radius + (h.dimensions?.radius || 0.25) + (h.getEffectiveBusy?.() ? 0.20 : 0);
      if (Math.hypot(x - h.collider.cx, z - h.collider.cz) < clearance) return true;
    }
    return false;
  }
}
