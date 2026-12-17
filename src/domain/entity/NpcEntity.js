import { HumanEntity } from "./HumanEntity.js";

/**
 * Data-driven NPC HumanEntity shared across family and villagers via model, radius, and behavior configs.
 */
export class NpcEntity extends HumanEntity {
  /** Creates an NpcEntity synced to an `NpcCharacterAgent` with configurable body dimensions. */
  constructor({ id, role = "villager", domain = "outdoor", controller = null, meshRoot = null, radius = 0.28, personalBuffer = 0.07, personalSpace = 0.70 } = {}) {
    super({ id: id || controller?.id, role: role || controller?.role || "villager", domain, meshRoot: meshRoot || controller?.group || null, radius, personalBuffer, personalSpace, controller });
  }

  /** Returns true if NPC is visible and active inside the queried domain. */
  isActiveInDomain(domain) {
    const c = this.controller;
    if (!c?.group?.visible) return false;
    return domain === "indoor" ? c.state !== "indoor" : (c.state !== "indoor" && c.state !== "walking_indoor");
  }

  /** Returns true when NPC is actively walking rather than anchored at a stationary chore/seat. */
  isDynamicWalker() {
    const c = this.controller;
    if (!c || c.isSeated) return false;
    return c.state === "walking_task" || c.state === "greeting" || c.id === "neighbor-22" || c.id === "d23-mom-market" || c.id === "d23-bo-companion" || Boolean(c.id?.startsWith?.("shop-"));
  }
}
