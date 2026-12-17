import { WorldEntity } from "./WorldEntity.js";

/**
 * Living creature entity (Koi carp, river fish, frogs, butterflies, Village Goose).
 * Encapsulates habitat medium constraints (water/ground/air) and obstacle radius.
 */
export class WildlifeEntity extends WorldEntity {
  /** Creates a WildlifeEntity anchored to a 3D animal mesh root and habitat medium. */
  constructor({ id, species = "koi", medium = "water", domain = "outdoor", meshRoot = null, radius = 0.22, habitatBounds = null, isSolid = false } = {}) {
    super({ id, kind: "wildlife", domain, meshRoot, colliderShape: "circle", isSolid, radius });
    this.species = species;
    this.medium = medium;
    this.habitatBounds = habitatBounds;
  }
}
