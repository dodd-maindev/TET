/** Builds the same body clearances for route planning and swept movement. */
export function interiorBodies(nav, owner, radius) {
  const bodies = [], seen = new Set();
  const moverRadius = Math.max(radius, owner?.entity?.dimensions?.radius ?? 0);
  const add = (controller, entity, root, fallbackRadius) => {
    if (!root?.visible || (owner && controller === owner) || (entity && entity === owner?.entity)) return;
    const key = entity ?? root;
    if (seen.has(key)) return;
    seen.add(key);
    const p = root.position;
    const busy = entity?.getEffectiveBusy?.() || controller?.posture === "busy_3d";
    const r = entity?.dimensions?.radius ?? fallbackRadius;
    bodies.push({ x: p.x, z: p.z, radius: moverRadius + r + (busy ? .16 : 0), controller });
  };
  const world = nav.physicsWorld;
  for (const entity of world?.humans ?? []) {
    if (entity.isActiveInDomain(world.domain)) add(entity.controller, entity, entity.meshRoot, .25);
  }
  for (const npc of nav.npcs) {
    if (npc.state !== "indoor") add(npc, npc.entity, npc.group, .25);
  }
  if (nav.player) add(nav.player, nav.player.entity, nav.player.vrm?.scene, .25);
  return bodies;
}

/** A body already overlapping another may move outward, so it can recover without tunneling through it. */
export function crowdBlocks(bodies, x, z, from = null) {
  return bodies.some(body => {
    const distance = Math.hypot(x - body.x, z - body.z);
    if (distance >= body.radius - 1e-5) return false;
    return !from || distance <= Math.hypot(from.x - body.x, from.z - body.z) + 1e-5;
  });
}

/** Looks ahead for a stationary body that intersects the current leg of the route. */
export function stationaryAhead(bodies, pos, target, reach = .65) {
  const dx = target.x - pos.x, dz = target.z - pos.z;
  const length = Math.hypot(dx, dz);
  if (length < .001) return false;
  const ux = dx / length, uz = dz / length;
  return bodies.some(body => {
    if (body.controller?.state === "walking_task" || body.controller?.state === "greeting") return false;
    const bx = body.x - pos.x, bz = body.z - pos.z;
    const along = bx * ux + bz * uz;
    if (along <= 0) return false;
    const closest = Math.min(along, length, reach);
    return Math.hypot(bx - ux * closest, bz - uz * closest) < body.radius - .001;
  });
}

/** If motion loops around the same spot, request a fresh route even when a sidestep succeeded. */
export function needsDetour(route, pos, dt) {
  route.probeElapsed = (route.probeElapsed ?? 0) + dt;
  if (!route.probeStart) route.probeStart = pos.clone();
  if (route.probeElapsed < .45) return false;
  const stalled = pos.distanceToSquared(route.probeStart) < .15 ** 2;
  route.probeStart.copy(pos);
  route.probeElapsed = 0;
  return stalled;
}
