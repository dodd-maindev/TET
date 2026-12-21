import { Vector3 } from "three";
import { crowdBlocks } from "./InteriorCrowdObstacles.js";

const WAIT = { arrived: false, steerX: 0, steerZ: 0, moved: 0 };

/** Finds an alcove behind the yielding NPC, with each leg of the retreat checked. */
export function findPassingPocket(nav, owner, pos, forward, bodies, radius, ignore) {
  const priority = nav.npcs.indexOf(owner);
  const dx = forward.x - pos.x, dz = forward.z - pos.z, length = Math.hypot(dx, dz);
  if (priority <= 0 || length < .01) return null;
  const ux = dx / length, uz = dz / length;
  const blocker = bodies.find(body => {
    const npc = body.controller;
    const index = nav.npcs.indexOf(npc);
    const ox = body.x - pos.x, oz = body.z - pos.z;
    return index >= 0 && index < priority && npc.state === "walking_task"
      && Math.hypot(ox, oz) < body.radius + .45 && ox * ux + oz * uz > .10;
  });
  if (!blocker) return null;
  const openSegment = (a, b) => {
    if (!nav.line(a, b, radius, ignore)) return false;
    const samples = Math.max(1, Math.ceil(a.distanceTo(b) / .05));
    for (let i = 1; i <= samples; i++) {
      const t = i / samples;
      if (crowdBlocks(bodies, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, a)) return false;
    }
    return true;
  };
  for (const back of [.35, .75, 1.2, 1.8, 2.6, 3.5]) {
    const turn = new Vector3(pos.x - ux * back, 0, pos.z - uz * back);
    if (!openSegment(pos, turn)) continue;
    for (const side of [1, -1]) {
      const pocket = new Vector3(turn.x - uz * side * .9, 0, turn.z + ux * side * .9);
      if (openSegment(turn, pocket)) {
        return { points: [turn, pocket], blocker: blocker.controller, origin: pos.clone(), ux, uz };
      }
    }
  }
  return null;
}

/** Holds a chosen retreat until the other NPC passes, instead of switching sides per frame. */
export function stepPassingPocket(yielding, pos, yaw, speed, dt, canStep) {
  const next = yielding.points[0];
  if (next) {
    const dx = next.x - pos.x, dz = next.z - pos.z, len = Math.hypot(dx, dz);
    if (len <= .005) { yielding.points.shift(); return WAIT; }
    const angle = Math.atan2(dx, dz) - yaw;
    if (Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) > .85) {
      return { ...WAIT, steerX: dx, steerZ: dz, pivoting: true };
    }
    const distance = Math.min(len, speed * dt * .8, .04);
    const x = pos.x + dx * distance / len, z = pos.z + dz * distance / len;
    if (!canStep(x, z)) {
      yielding.blockedTime = (yielding.blockedTime ?? 0) + dt;
      return yielding.blockedTime > .9 ? null : WAIT;
    }
    yielding.blockedTime = 0;
    pos.x = x; pos.z = z;
    return { ...WAIT, steerX: dx, steerZ: dz, moved: distance };
  }
  const blocker = yielding.blocker;
  const p = blocker.group.position;
  const passed = (p.x - yielding.origin.x) * yielding.ux + (p.z - yielding.origin.z) * yielding.uz < -.35;
  return passed || blocker.state !== "walking_task" || !blocker.group.visible ? null : WAIT;
}
