import * as THREE from "three";
import { WorldEntity } from "./WorldEntity.js";

const _worldPos = new THREE.Vector3();

/**
 * Unified human physics entity shared by Player and all NPCs.
 * Enforces radius-driven anti-clipping, configurable social buffers, activity locks, and slot ownership.
 */
export class HumanEntity extends WorldEntity {
  /** Creates a HumanEntity anchored to a VRM scene root or NPC group. */
  constructor({ id, role = "villager", domain = "outdoor", meshRoot = null, radius = 0.28, personalBuffer = 0.07, personalSpace = 0.68, height = 1.68, controller = null } = {}) {
    super({ id, kind: "human", domain, meshRoot, colliderShape: "circle", isSolid: true, radius, height });
    this.role = role;
    this.personalBuffer = personalBuffer;
    this.personalSpace = personalSpace;
    this.controller = controller;
    this.isPlayer = false;
    this.isBusy = false;
    this.isSeated = false;
    this.reservedSlotId = null;
  }

  /** Marks whether this human is performing a locked 3D activity (e.g. altar, sink, dinner). */
  setBusy(flag) { this.isBusy = Boolean(flag); return this; }

  /** Marks whether this human is currently seated on furniture. */
  setSeated(flag) { this.isSeated = Boolean(flag); return this; }

  /** Reserves an exclusive world interaction slot through a SpotReservationRegistry. */
  reserveSlot(registry, slotId, x, z, radius = 0.78) {
    if (!registry || !slotId) return false;
    this.reservedSlotId = slotId;
    return registry.reserve(slotId, this.id, x, z, radius);
  }

  /** Releases this human's active interaction slot reservation. */
  releaseSlot(registry) {
    if (!registry) return;
    if (this.reservedSlotId) registry.release(this.reservedSlotId, this.id);
    registry.releaseAllFor(this.id);
    this.reservedSlotId = null;
  }

  /** Syncs 2D horizontal collider coordinates from live world-space position. */
  syncPosition() {
    if (!this.meshRoot) return;
    this.getWorldPosition(_worldPos);
    this.collider.cx = _worldPos.x;
    this.collider.cz = _worldPos.z;
  }

  /** Returns effective seated state for collision prioritization. */
  getEffectiveSeated() { return Boolean(this.isSeated || this.controller?.isSeated); }

  /** Returns effective busy/locked activity state. */
  getEffectiveBusy() { return Boolean(this.isBusy); }

  /** Returns true if this entity is currently active in the given scene domain. */
  isActiveInDomain(domain) { return Boolean(this.meshRoot?.visible && this.domain === domain); }
}
