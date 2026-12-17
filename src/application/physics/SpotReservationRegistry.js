/**
 * Exclusive spatial lock registry for interactive stations (altar, kitchen sink, dining seats, stalls).
 * Prevents NPCs from entering or clipping into a station actively held by another HumanEntity.
 */
export class SpotReservationRegistry {
  /** Initializes the active slot reservation map. */
  constructor() {
    this.locks = new Map();
  }

  /** Reserves `slotId` at world (x, z) for `ownerId`; rejects only if already held by another owner. */
  reserve(slotId, ownerId, x, z, radius = 0.78) {
    if (!slotId || !ownerId) return false;
    const existing = this.locks.get(slotId);
    if (existing && existing.ownerId !== ownerId) return false;
    this.locks.set(slotId, { slotId, ownerId, x, z, radius });
    return true;
  }

  /** Releases `slotId` if held by `ownerId` (or unconditionally when `ownerId` is omitted). */
  release(slotId, ownerId = null) {
    const existing = this.locks.get(slotId);
    if (!existing) return;
    if (!ownerId || existing.ownerId === ownerId) this.locks.delete(slotId);
  }

  /** Releases every slot held by `ownerId`. */
  releaseAllFor(ownerId) {
    if (!ownerId) return;
    for (const [key, val] of this.locks) if (val.ownerId === ownerId) this.locks.delete(key);
  }

  /** Returns true when `slotId` is currently held by someone other than `ownerId`. */
  isOccupiedByOther(slotId, ownerId) {
    const existing = this.locks.get(slotId);
    return Boolean(existing && existing.ownerId !== ownerId);
  }

  /** Returns true when world point (x, z) falls inside any slot reserved by another entity. */
  isNearReservedSpot(x, z, ownerId, extraMargin = 0) {
    for (const lock of this.locks.values()) {
      if (lock.ownerId === ownerId) continue;
      if (Math.hypot(x - lock.x, z - lock.z) < lock.radius + extraMargin) return true;
    }
    return false;
  }

  /** Clears all active reservations. */
  clear() {
    this.locks.clear();
  }
}
