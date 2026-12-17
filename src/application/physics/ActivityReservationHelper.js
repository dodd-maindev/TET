/**
 * Shared DRY helper reserving and releasing exclusive station locks during 3D player activities.
 * Prevents NPCs from entering or clipping behind the player at interactive spots (altar, sink, wardrobe).
 */
export class ActivityReservationHelper {
  /** Locks `slotId` at (x, z) for the player and stops/yields any NPC approaching that station. */
  static begin(playerCtrl, slotId, x, z, radius = 0.85, npcs = null, { autoStepAside = true } = {}) {
    const world = playerCtrl?.interiorNavigation?.physicsWorld || playerCtrl?.collisionSystem?.physicsWorld;
    const entity = playerCtrl?.entity;
    if (entity) {
      entity.setBusy(true);
      if (world?.slots) entity.reserveSlot(world.slots, slotId, x, z, radius);
      world?.syncHumans();
    }
    const list = npcs || playerCtrl?.interiorNavigation?.npcs || [];
    for (const npc of list) {
      if (!npc?.group?.visible || npc.isSeated) continue;
      const goal = npc.state === "walking_task" ? npc.taskPath?.at(-1) : null;
      if (goal && Math.hypot(goal.x - x, goal.z - z) < radius) {
        npc.taskPath = []; npc.pendingMeta = null; npc.state = "idle";
        npc.currentChoreAnim = "idle"; npc.setChoreProp("none");
        playerCtrl?.interiorNavigation?.routes?.delete(npc);
      }
      if (autoStepAside && Math.hypot(npc.group.position.x - x, npc.group.position.z - z) < 0.72) {
        const sideX = npc.group.position.x >= x ? x + 1.25 : x - 1.25;
        npc.assignTask(sideX, z, Math.PI / 2, false);
      }
    }
  }

  /** Releases the player's busy activity flag and any reserved station slot. */
  static end(playerCtrl) {
    const world = playerCtrl?.interiorNavigation?.physicsWorld || playerCtrl?.collisionSystem?.physicsWorld;
    playerCtrl?.entity?.setBusy(false);
    playerCtrl?.entity?.releaseSlot(world?.slots);
  }
}
