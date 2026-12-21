import { Vector3 } from "three";
import { findGroundRoute } from "./GroundRoutePlanner.js";

const probe = new Vector3();
const next = new Vector3();
const BODY_PADDING = .025;

/** Walks the scripted exit with the same static colliders as the player. */
export function stepBanyanGate(sighting, dt, player) {
  const { figure, collision } = sighting;
  const p = figure.group.position;
  const task = figure.taskPath;
  if (!task.length) return;
  const world = collision?.physicsWorld;
  const radius = figure.entity.dimensions.radius + BODY_PADDING;
  const playerRadius = player?.radius ?? .36;
  const clearance = player ? Math.min(radius + playerRadius + .07, Math.hypot(p.x - player.x, p.z - player.z)) : 0;
  const clear = (x, z) => {
    if (x < -18 || x > 7.5 || z < -87 || z > -50) return false;
    if (player && Math.hypot(x - player.x, z - player.z) < clearance - 1e-5) return false;
    probe.set(x, 0, z);
    world?.resolveStaticPosition(probe, radius, false);
    return Math.hypot(probe.x - x, probe.z - z) < .001;
  };
  const line = (a, b) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .065));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (!clear(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false;
    }
    return true;
  };
  const state = sighting.gateRoute ??= { points: [], retry: 0, target: null };
  state.retry -= dt;
  // The player may stand directly on an intermediate road mark.
  const target = task.find(mark => clear(mark.x, mark.z)) ?? task[0];
  if (target !== state.target) {
    state.target = target;
    state.points = [];
    state.retry = 0;
  }
  let point = state.points[0];
  if (point) {
    const distance = Math.hypot(point.x - p.x, point.z - p.z);
    const preview = Math.min(1, .55 / Math.max(distance, .001));
    next.set(p.x + (point.x - p.x) * preview, 0, p.z + (point.z - p.z) * preview);
    if (!line(p, next)) state.points = [];
  }
  if (!state.points.length && state.retry <= 0) {
    state.points = findGroundRoute(p, target, clear, line);
    state.retry = .35;
  }

  point = state.points[0];
  figure._lastDt = dt;
  figure.elapsed += dt;
  let moved = 0;
  if (point) {
    const dx = point.x - p.x, dz = point.z - p.z, distance = Math.hypot(dx, dz);
    if (distance > .002) {
      const angle = figure.turnToward(dx, dz, dt * 10, 5);
      const travel = Math.min(distance, 2.45 * dt);
      next.set(p.x + dx * travel / distance, p.y, p.z + dz * travel / distance);
      if (angle < 1.1 && line(p, next)) {
        p.copy(next);
        moved = travel;
      }
    }
    if (Math.hypot(point.x - p.x, point.z - p.z) <= .002) {
      state.points.shift();
      if (!state.points.length && Math.hypot(target.x - p.x, target.z - p.z) <= .002) {
        task.splice(0, task.indexOf(target) + 1);
        if (!task.length) figure.state = "busy";
      }
    }
  }
  figure._currentWalkSpeed = dt > 0 ? moved / dt : 0;
  figure.animateLimbs(moved > .0001);
}
