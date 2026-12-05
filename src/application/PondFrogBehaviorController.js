import { PondFrogFactory } from "../infrastructure/zones/PondFrogFactory.js";
import { DynamicBodyCollisionResolver } from "./DynamicBodyCollisionResolver.js";
import { PondAvoidanceHelper } from "./PondAvoidanceHelper.js";

/**
 * Animates 4 pond frogs exploring across the whole pond from lotus pad to lotus pad,
 * swimming long distances to explore and hopping gently onto nearby unoccupied leaves.
 */
export class PondFrogBehaviorController {
  /** Initializes frogs perched on distinct starting lotus pads across all quadrants. */
  constructor(frogs = [], lotusPads = [], bounds = null, carpList = []) {
    this.frogs = frogs; this.lotusPads = lotusPads; this.carpList = carpList || [];
    this.bounds = bounds || { cx: -3, cz: 51.5, rx: 11.0, rz: 9.0, pavX: -3.5, pavZ: 51.8, pavR: 3.85 };
    this.states = frogs.map((frog, i) => {
      const padIdx = (frog.userData.startPadIdx ?? i) % Math.max(1, lotusPads.length);
      const pad = lotusPads[padIdx] || { perchX: -8, perchZ: 50, bobPhase: 0, dip: 0 };
      const px = pad.perchX ?? pad.x, pz = pad.perchZ ?? pad.z;
      frog.position.set(px, 0.255, pz);
      return { mode: "sitting", padIndex: padIdx, lastPadIndex: padIdx, timer: 1.8 + i * 1.4, returnTimer: 0, duration: 1, sx: px, sy: 0.255, sz: pz, tx: px, ty: 0.255, tz: pz, goalX: -3, goalZ: 51.5, yaw: i * 1.7, swimPhase: i * 1.3 };
    });
  }

  /** Finds the nearest unoccupied lotus pad excluding the excluded pad index when possible. */
  findNearestFreePadIndex(frog, frogIdx, excludeIdx = -1) {
    let bestIdx = -1, bestDist = Infinity;
    this.lotusPads.forEach((p, idx) => {
      if (idx === excludeIdx || this.states.some((o, oi) => oi !== frogIdx && o.padIndex === idx)) return;
      const d = Math.hypot((p.perchX ?? p.x) - frog.position.x, (p.perchZ ?? p.z) - frog.position.z);
      if (d < bestDist) { bestDist = d; bestIdx = idx; }
    });
    return bestIdx >= 0 ? bestIdx : Math.max(0, excludeIdx);
  }
  /** Enforces hard colliders against lotus flowers/pads (skipping target pad), koi, frogs, and shore. */
  resolveSwimColliders(frog, i, targetPadIdx) {
    const obs = [{ x: this.bounds.pavX, z: this.bounds.pavZ, r: this.bounds.pavR + 0.02 }];
    this.lotusPads.forEach((pad, idx) => { if (idx === targetPadIdx) return; if (pad.hasFlower) obs.push({ x: pad.flowerX, z: pad.flowerZ, r: 0.34 }); obs.push({ x: pad.x, z: pad.z, r: pad.radius || 0.7 }); });
    for (const c of this.carpList) obs.push({ x: c.position.x, z: c.position.z, r: 0.42 });
    this.frogs.forEach((f, j) => { if (j !== i && Math.abs(f.position.y - 0.195) <= 0.05) obs.push({ x: f.position.x, z: f.position.z, r: 0.36 }); });
    DynamicBodyCollisionResolver.resolveCircleObstacles(frog.position, null, obs, 0.14);
    const b = this.bounds, nx = (frog.position.x - b.cx) / b.rx, nz = (frog.position.z - b.cz) / b.rz, nd = Math.hypot(nx, nz);
    if (nd > 0.93) { frog.position.x = b.cx + (nx / nd) * b.rx * 0.93; frog.position.z = b.cz + (nz / nd) * b.rz * 0.93; }
  }
  /** Steers a swimming/returning frog toward pond-wide goals or a fresh free pad edge. */
  stepSwimming(frog, st, i, dt) {
    st.timer -= dt;
    const b = this.bounds; let sx = 0, sz = 0;
    if (st.mode === "returning" && this.lotusPads[st.padIndex]) {
      st.returnTimer += dt;
      const tp = this.lotusPads[st.padIndex], tx = tp.perchX ?? tp.x, tz = tp.perchZ ?? tp.z;
      const dx = tx - frog.position.x, dz = tz - frog.position.z, dPerch = Math.hypot(dx, dz), dPad = Math.hypot(tp.x - frog.position.x, tp.z - frog.position.z);
      if (dPerch <= 1.25 || dPad <= (tp.radius || 0.7) + 0.45) { Object.assign(st, { sx: frog.position.x, sy: frog.position.y, sz: frog.position.z, tx, ty: tp.mesh.position.y + 0.015, tz, yaw: Math.atan2(dx, dz), duration: 0.48, timer: 0, mode: "jumping_out" }); return; }
      if (st.returnTimer > 4.5) { st.returnTimer = 0; st.padIndex = this.findNearestFreePadIndex(frog, i, st.padIndex); }
      const dInv = 1 / Math.max(dPerch, 1e-4); sx = dx * dInv * 2.2; sz = dz * dInv * 2.2;
    } else {
      const gdx = st.goalX - frog.position.x, gdz = st.goalZ - frog.position.z, gDist = Math.hypot(gdx, gdz);
      if (gDist < 1.6) { const ng = PondAvoidanceHelper.pickRandomPondGoal(frog.position.x, frog.position.z, b, this.lotusPads, 7.5); st.goalX = ng.x; st.goalZ = ng.z; }
      const gInv = 1 / Math.max(gDist, 1e-4); sx = gdx * gInv * 1.8; sz = gdz * gInv * 1.8;
      if (st.timer <= 0 && this.lotusPads.length > 0) { st.padIndex = this.findNearestFreePadIndex(frog, i, st.lastPadIndex); st.returnTimer = 0; st.mode = "returning"; }
    }
    const targetPad = st.mode === "returning" ? st.padIndex : -1;
    const av = PondAvoidanceHelper.computeAvoidanceVector(frog.position, st.yaw, PondAvoidanceHelper.buildFrogObstacles(i, targetPad, this.frogs, this.lotusPads, this.carpList, b), 0.75);
    sx += av.sx; sz += av.sz; const desired = Math.atan2(sx, sz);
    const diff = Math.atan2(Math.sin(desired - st.yaw), Math.cos(desired - st.yaw)), maxT = (av.urgency > 0.25 ? 3.6 : 2.6) * dt;
    st.yaw += Math.max(-maxT, Math.min(maxT, diff * Math.min(1, dt * (3.6 + av.urgency * 2.8))));
    const spd = 0.85 + Math.max(0, Math.sin(st.swimPhase * 4.6)) * 0.58;
    frog.position.set(frog.position.x + Math.sin(st.yaw) * spd * dt, 0.195 + Math.sin(st.swimPhase * 4.6) * 0.012, frog.position.z + Math.cos(st.yaw) * spd * dt);
    this.resolveSwimColliders(frog, i, targetPad);
    frog.rotation.y = st.yaw; PondFrogFactory.pose(frog, "swimming", st.swimPhase);
  }

  /** Advances frog state machines, bobbing lotus pads, and pond-wide roaming transitions. */
  update(dt, elapsed) {
    for (const pad of this.lotusPads) { pad.dip *= Math.max(0, 1 - dt * 5.0); pad.mesh.position.y = 0.235 + Math.sin(elapsed * 1.7 + pad.bobPhase) * 0.008 - pad.dip; }
    for (let i = 0; i < this.frogs.length; i++) {
      const frog = this.frogs[i], st = this.states[i], pad = this.lotusPads[st.padIndex]; st.swimPhase += dt;
      if (st.mode === "sitting") {
        if (pad) frog.position.set(pad.perchX ?? pad.x, pad.mesh.position.y + 0.015, pad.perchZ ?? pad.z);
        frog.rotation.y = st.yaw + Math.sin(elapsed * 0.6 + i) * 0.12; PondFrogFactory.pose(frog, "sitting", st.swimPhase);
        if ((st.timer -= dt) <= 0) { st.mode = "crouch"; st.timer = 0.20; }
      } else if (st.mode === "crouch") {
        const c = 1 - Math.max(0, (st.timer -= dt) / 0.20);
        if (pad) { pad.dip = 0.03 * c; frog.position.y = pad.mesh.position.y + 0.015; }
        PondFrogFactory.pose(frog, "crouch", st.swimPhase, c);
        if (st.timer <= 0) {
          const ax = pad?.hasFlower ? (pad.perchX - pad.flowerX) : (this.bounds.cx - frog.position.x), az = pad?.hasFlower ? (pad.perchZ - pad.flowerZ) : (this.bounds.cz - frog.position.z), ang = Math.atan2(ax, az) + (Math.random() - 0.5) * 0.5;
          st.lastPadIndex = st.padIndex;
          Object.assign(st, { sx: frog.position.x, sy: frog.position.y, sz: frog.position.z, tx: frog.position.x + Math.sin(ang) * 1.05, ty: 0.195, tz: frog.position.z + Math.cos(ang) * 1.05, yaw: ang, duration: 0.50, timer: 0, mode: "jumping_in" });
        }
      } else if (st.mode === "jumping_in" || st.mode === "jumping_out") {
        const t = Math.min(1, (st.timer += dt) / st.duration);
        frog.position.set(st.sx + (st.tx - st.sx) * t, st.sy + (st.ty - st.sy) * t + Math.sin(t * Math.PI) * 0.48, st.sz + (st.tz - st.sz) * t);
        frog.rotation.y = st.yaw; PondFrogFactory.pose(frog, st.mode, st.swimPhase);
        if (t >= 1) {
          if (st.mode === "jumping_in") { const ng = PondAvoidanceHelper.pickRandomPondGoal(frog.position.x, frog.position.z, this.bounds, this.lotusPads, 8.5); Object.assign(st, { mode: "swimming", timer: 6.5 + Math.random() * 5.0, padIndex: -1, goalX: ng.x, goalZ: ng.z }); }
          else { Object.assign(st, { mode: "sitting", timer: 3.5 + Math.random() * 3.5, lastPadIndex: st.padIndex }); if (pad) pad.dip = 0.045; }
        }
      } else this.stepSwimming(frog, st, i, dt);
    }
  }
}
