/**
 * Enforces solid circle-based non-penetration between the player, family/village NPCs,
 * and dynamic/static circular props without shoving a stationary standing player.
 */
export class DynamicBodyCollisionResolver {
  /** Resolves player & active NPC overlap; pushes moving NPCs aside when player stands still. */
  static resolvePlayerAgainstNpcs(playerPos, playerVel, npcs, baseRadius = 0.72) {
    if (!playerPos || !npcs?.length) return;
    const playerStationary = !playerVel || Math.hypot(playerVel.x, playerVel.z) < 0.08;
    for (let pass = 0; pass < 2; pass++) {
      for (const npc of npcs) {
        if (!npc?.group?.visible || npc.state === "indoor" || npc.state === "walking_indoor") continue;
        const pos = npc.group.position;
        const minDist = npc.id === "d23-bebi" ? 0.56 : npc.isSeated ? Math.max(baseRadius, 0.76) : baseRadius;
        const dx = playerPos.x - pos.x, dz = playerPos.z - pos.z, dist = Math.hypot(dx, dz);
        if (dist >= minDist) continue;
        const nx = dist > 1e-4 ? dx / dist : Math.sin((playerPos.x + pos.z) * 1.7 + 0.5) || 0;
        const nz = dist > 1e-4 ? dz / dist : Math.cos((playerPos.x + pos.z) * 1.7 + 0.5) || 1;
        const nLen = Math.hypot(nx, nz) || 1, ux = nx / nLen, uz = nz / nLen;
        const isDynamicWalker = !npc.isSeated && (npc.state === "walking_task" || npc.state === "greeting" || npc.id === "neighbor-22" || npc.id === "d23-mom-market" || npc.id === "d23-bo-companion" || npc.id?.startsWith("shop-"));
        if (playerStationary && isDynamicWalker) { pos.x = playerPos.x - ux * minDist; pos.z = playerPos.z - uz * minDist; continue; }
        playerPos.x = pos.x + ux * minDist; playerPos.z = pos.z + uz * minDist;
        if (playerVel) {
          const vn = playerVel.x * ux + playerVel.z * uz;
          if (vn < 0) { playerVel.x -= ux * vn; playerVel.z -= uz * vn; }
        }
      }
    }
  }

  /** Pushes a moving body cleanly out of static/dynamic circle obstacles and cancels inward velocity. */
  static resolveCircleObstacles(pos, vel, circles, bodyRadius = 0.25) {
    if (!pos || !circles?.length) return;
    for (let pass = 0; pass < 2; pass++) {
      for (const c of circles) {
        if (!c) continue;
        const minDist = bodyRadius + (c.r || 0), dx = pos.x - c.x, dz = pos.z - c.z, dist = Math.hypot(dx, dz);
        if (dist >= minDist) continue;
        const ux = dist > 1e-4 ? dx / dist : 0, uz = dist > 1e-4 ? dz / dist : 1;
        pos.x = c.x + ux * minDist; pos.z = c.z + uz * minDist;
        if (vel) { const vn = vel.x * ux + vel.z * uz; if (vn < 0) { vel.x -= ux * vn; vel.z -= uz * vn; } }
      }
    }
  }
}
