const STATE = new WeakMap();
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const clampDt = (dt) => clamp(dt, 0.001, 0.05);

/** Returns or initializes per-NPC/per-body smooth locomotion and velocity state. */
function getState(target) {
  let s = STATE.get(target);
  if (!s) STATE.set(target, (s = { yawVel: 0, speed: 0, vx: 0, vz: 0, steerX: 0, steerZ: 0, hasSteer: false, turnLookYaw: 0, lastTurnTime: -99 }));
  return s;
}

/** Provides player-like curved velocity steering, damped turning, pivot guards, and head look-ahead. */
export class NpcSmoothLocomotionHelper {
  /** Smoothly damps angular velocity toward target heading (dx, dz) and returns remaining angle error. */
  static turnSmoothly(npc, dx, dz, step = 0.1, dtOverride = null, maxRate = 4.6) {
    if (!npc?.group || Math.hypot(dx, dz) < 1e-5) return 0;
    const s = getState(npc), yaw = npc.group.rotation.y, target = Math.atan2(dx, dz);
    const diff = Math.atan2(Math.sin(target - yaw), Math.cos(target - yaw));
    const dt = clampDt(dtOverride ?? npc._lastDt ?? (step / 7.0));
    const desiredVel = clamp(diff * Math.max(4.5, maxRate * 1.45), -maxRate, maxRate);
    s.yawVel += (desiredVel - s.yawVel) * (1 - Math.exp(-dt * 12.0));
    let delta = s.yawVel * dt;
    if (Math.abs(delta) > Math.abs(diff) && Math.sign(delta) === Math.sign(diff)) { delta = diff; s.yawVel = 0; }
    npc.group.rotation.y += delta; s.lastTurnTime = npc.elapsed ?? 0;
    s.turnLookYaw += (clamp(diff * 0.52, -0.38, 0.38) - s.turnLookYaw) * (1 - Math.exp(-dt * 8.0));
    return Math.abs(diff - delta);
  }

  /** Curves ground velocity coupled with heading so NPCs pivot cleanly, bank through turns, and never crab-slide. */
  static stepCurvedVelocity(owner, desiredX, desiredZ, targetSpeed, dt, distToGoal, allowPivotHold = true) {
    const len = Math.hypot(desiredX, desiredZ);
    if (len < 1e-5) return { vx: 0, vz: 0, speed: 0, pivoting: false, aimX: 0, aimZ: 0 };
    const desX = desiredX / len, desZ = desiredZ / len, s = getState(owner), safeDt = clampDt(dt);
    if (!owner?.group?.rotation) {
      const a = 1 - Math.exp(-safeDt * 5.8), arrive = distToGoal < 0.72 ? Math.max(0.32, distToGoal / 0.72) : 1.0;
      s.vx += (desX * targetSpeed * arrive - s.vx) * a; s.vz += (desZ * targetSpeed * arrive - s.vz) * a;
      s.speed = Math.hypot(s.vx, s.vz);
      return { vx: s.vx, vz: s.vz, speed: s.speed, pivoting: false, aimX: s.vx, aimZ: s.vz };
    }
    const yaw = owner.group.rotation.y, fx = Math.sin(yaw), fz = Math.cos(yaw), align = fx * desX + fz * desZ;
    if (allowPivotHold && distToGoal > 0.34 && s.speed < 0.40 && align < 0.76) {
      s.speed *= Math.exp(-safeDt * 12.0); s.vx = fx * s.speed; s.vz = fz * s.speed;
      return { vx: 0, vz: 0, speed: 0, pivoting: true, aimX: desX, aimZ: desZ };
    }
    const curveSlow = distToGoal < 0.32 ? 1.0 : clamp((align + 0.35) / 1.35, 0.22, 1.0);
    const arrive = distToGoal < 0.72 ? Math.max(0.32, distToGoal / 0.72) : 1.0, eff = targetSpeed * curveSlow * arrive;
    s.speed += (eff - s.speed) * (1 - Math.exp(-safeDt * (eff > s.speed ? 5.4 : 8.8)));
    const lead = distToGoal < 0.22 ? 0.85 : (align > 0.90 ? 0.22 : 0.0);
    let mx = fx + (desX - fx) * lead, mz = fz + (desZ - fz) * lead;
    const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    s.vx = mx * s.speed; s.vz = mz * s.speed;
    return { vx: s.vx, vz: s.vz, speed: s.speed, pivoting: false, aimX: desX, aimZ: desZ };
  }

  /** Reconciles stored velocity with post-collision displacement so velocity never pushes into obstacles. */
  static syncVelocityAfterCollision(owner, actualDx, actualDz, dt) {
    const s = getState(owner), safeDt = Math.min(0.05, Math.max(0, dt));
    if (safeDt > 1e-4) { s.vx = actualDx / safeDt; s.vz = actualDz / safeDt; s.speed = Math.hypot(s.vx, s.vz); }
  }
  /** Returns active yaw velocity, speed, and look anticipation; zeroes stale yawVel when not turning. */
  static getMetrics(npc) {
    const s = STATE.get(npc);
    return s ? { yawVel: ((npc.elapsed ?? 0) - s.lastTurnTime) > 0.08 ? 0 : s.yawVel, speed: s.speed, turnLookYaw: s.turnLookYaw } : { yawVel: 0, speed: 0, turnLookYaw: 0 };
  }
  /** Computes natural eased walking speed with pivot slowdown on sharp turns, corners, and arrival. */
  static computeWalkSpeed(npc, targetSpeed, steerX, steerZ, distToGoal, cornerAngle = 0, dt = 0.016) {
    const s = getState(npc), yaw = npc.group.rotation.y, hLen = Math.hypot(steerX, steerZ);
    const hx = hLen > 1e-5 ? steerX / hLen : Math.sin(yaw), hz = hLen > 1e-5 ? steerZ / hLen : Math.cos(yaw);
    const turn = clamp(0.14 + 0.86 * Math.max(0, Math.sin(yaw) * hx + Math.cos(yaw) * hz), 0.14, 1.0);
    const desired = targetSpeed * turn * (1 - Math.min(0.42, Math.max(0, cornerAngle) * 0.28)) * (distToGoal < 0.75 ? Math.max(0.32, distToGoal / 0.75) : 1.0);
    s.speed += (desired - s.speed) * (1 - Math.exp(-clampDt(dt) * (desired >= s.speed ? 4.5 : 7.5)));
    return s.speed;
  }
  /** Smoothly filters a steering direction vector to avoid sudden direction snaps around obstacles. */
  static smoothSteerDirection(owner, rawX, rawZ, dt, rate = 7.5) {
    const len = Math.hypot(rawX, rawZ);
    if (len < 1e-6) return { x: 0, z: 0 };
    const nx = rawX / len, nz = rawZ / len, s = getState(owner);
    if (!s.hasSteer) { s.steerX = nx; s.steerZ = nz; s.hasSteer = true; return { x: nx, z: nz }; }
    const a = 1 - Math.exp(-clampDt(dt) * rate);
    s.steerX += (nx - s.steerX) * a; s.steerZ += (nz - s.steerZ) * a;
    const sl = Math.hypot(s.steerX, s.steerZ) || 1; s.steerX /= sl; s.steerZ /= sl;
    return { x: s.steerX, z: s.steerZ };
  }
  /** Returns subtle head/shoulder look-ahead yaw proportional to active turn rate. */
  static getTurnLookYaw(npc) { return getState(npc).turnLookYaw; }
  /** Gently decays linear/angular locomotion state to zero when standing, seated, or idle. */
  static decayIdleState(npc, dt) {
    const s = STATE.get(npc);
    if (!s) return;
    const f = Math.exp(-clampDt(dt) * 9.0);
    s.speed *= f; s.vx *= f; s.vz *= f; s.yawVel *= f; s.turnLookYaw *= f;
    if (s.speed < 0.02) { s.speed = 0; s.vx = 0; s.vz = 0; s.hasSteer = false; }
  }
}