import { WorldEntity } from "./WorldEntity.js";

/** Environment and decorative prop entity (trees, bamboo, flower pots, fences, market stalls, rocks). */
export class PropEntity extends WorldEntity {
  /** Creates a PropEntity with circle or OBB collision bounds derived from `meshRoot`. */
  constructor({ id, category = "decor", domain = "outdoor", meshRoot = null, colliderShape = "obb", colliderMode = "single", parentEntity = null, isSolid = true, isWalkable = false, radius = null } = {}) {
    super({ id, kind: "prop", domain, meshRoot, colliderShape, colliderMode, parentEntity, isSolid, isWalkable, radius });
    this.category = category;
  }
}
