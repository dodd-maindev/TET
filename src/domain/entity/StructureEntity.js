import { WorldEntity } from "./WorldEntity.js";

/** Base class for architectural structures and household furnishings with single or composite OBBs. */
export class StructureEntity extends WorldEntity {
  /** Creates a static or interactive structure bound to its 3D meshRoot. */
  constructor({ id, kind = "structure", domain = "outdoor", meshRoot = null, colliderMode = "single", parentEntity = null, isSolid = true, isWalkable = false, isSeat = false } = {}) {
    super({ id, kind, domain, meshRoot, colliderShape: "obb", colliderMode, parentEntity, isSolid, isWalkable, isSeat });
  }
}

/** Village house or architectural building (supports `composite` containers for multi-wall layouts). */
export class HouseEntity extends StructureEntity {
  /** Creates a HouseEntity with optional portal metadata for indoor/outdoor transitions. */
  constructor({ id, portalId = null, doorPos = null, domain = "outdoor", meshRoot = null, colliderMode = "single", parentEntity = null, isSolid = true } = {}) {
    super({ id, kind: "house", domain, meshRoot, colliderMode, parentEntity, isSolid });
    this.portalId = portalId;
    this.doorPos = doorPos;
  }
}

/** Household furniture (tables, sofas, chairs, altars, beds, sinks, wardrobes) supporting interaction slots. */
export class FurnitureEntity extends StructureEntity {
  /** Creates a FurnitureEntity and optional interaction/seat slots derived from its purpose. */
  constructor({ id, furnitureType = "generic", domain = "indoor", meshRoot = null, colliderMode = "single", parentEntity = null, isSolid = true, isSeat = false, slots = [] } = {}) {
    super({ id, kind: "furniture", domain, meshRoot, colliderMode, parentEntity, isSolid, isSeat });
    this.furnitureType = furnitureType;
    this.slots = [...slots];
  }

  /** Registers an interactive standing or seating slot attached to this piece of furniture. */
  addSlot(slot) { if (slot?.id) this.slots.push(slot); return this; }

  /** Returns all interaction slots attached to this furniture entity. */
  getSlots() { return this.slots; }
}
