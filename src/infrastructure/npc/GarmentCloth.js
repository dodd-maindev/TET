import { Matrix4, Vector3 } from "three";
import { ClothGridBuilder } from "./ClothGridBuilder.js";
import { ClothSurfaceBinder } from "./ClothSurfaceBinder.js";
import { ClothCollisionSolver } from "./ClothCollisionSolver.js";

const STEP = 1 / 60, COLS = 7, COUNT = 49, INV_STEP_SQ = 1 / (STEP * STEP);

/** Simulates female Ao Dai front/back flaps using dual 7x7 XPBD proxy grids. */
export class GarmentCloth {
  /** Builds compact cloth meshes, proxy flaps, cached bone delta bindings, and solvers. */
  constructor(model) {
    this.model = model; const { flaps, meshes, bones, boneRestInv } = ClothGridBuilder.build(model);
    this.flaps = this.panels = flaps; this.meshes = meshes; this.collision = new ClothCollisionSolver(model);
    const deltaMap = {}; this.boneOps = Object.keys(bones).map((k) => { const d = new Matrix4(); deltaMap[k] = d; return [bones[k], boneRestInv[k], d]; });
    this.hipsDelta = deltaMap.hips || null; this.hipsLocalDelta = new Matrix4();
    for (const f of flaps) f.boneRefs = f.boneWeights.map((list) => list.map(([bn, bw]) => [deltaMap[bn], bw]));
    this.time = null; this.accumulator = 0; this.settleTime = 0; this.lastVelSq = 1; this.wasSeated = false;
    this.inverse = new Matrix4(); this.tmp = new Vector3(); this.vA = new Vector3();
  }

  /** Evaluates world-space proxy skinning targets and returns max target displacement squared. */
  syncTargets(reset) {
    let maxShiftSq = 0;
    for (const [bone, inv, delta] of this.boneOps) delta.multiplyMatrices(bone.matrixWorld, inv);
    for (const f of this.flaps) {
      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3, ox = f.target[i3], oy = f.target[i3 + 1], oz = f.target[i3 + 2], refs = f.boneRefs[i];
        let tx = 0, ty = 0, tz = 0;
        for (let j = 0; j < refs.length; j++) { this.vA.fromArray(f.rest, i3).applyMatrix4(refs[j][0]); tx += this.vA.x * refs[j][1]; ty += this.vA.y * refs[j][1]; tz += this.vA.z * refs[j][1]; }
        f.target[i3] = tx; f.target[i3 + 1] = ty; f.target[i3 + 2] = tz; maxShiftSq = Math.max(maxShiftSq, (tx - ox) ** 2 + (ty - oy) ** 2 + (tz - oz) ** 2);
        const pd = (f.pos[i3] - tx) ** 2 + (f.pos[i3 + 1] - ty) ** 2 + (f.pos[i3 + 2] - tz) ** 2;
        if (!f.mass[i] || !f.ready || reset || pd > 2.25) { f.pos[i3] = f.prev[i3] = tx; f.pos[i3 + 1] = f.prev[i3 + 1] = ty; f.pos[i3 + 2] = f.prev[i3 + 2] = tz; }
      }
      f.ready = true;
    }
    return maxShiftSq;
  }

  /** Projects particle against collision capsules and prevents seated front flap inversion. */
  projectNode(f, i, prevY, scale, isSeated) {
    const i3 = i * 3, row = Math.floor(i / COLS);
    this.vA.set(f.pos[i3], f.pos[i3 + 1], f.pos[i3 + 2]);
    this.collision.projectParticle(this.vA, prevY, f.target[i3 + 1], f.sideSign, isSeated, row);
    if (isSeated && f.id === 0 && row <= 2) this.vA.y = Math.min(this.vA.y, f.target[(i % COLS) * 3 + 1] + 0.025 * scale);
    f.pos[i3] = this.vA.x; f.pos[i3 + 1] = this.vA.y; f.pos[i3 + 2] = this.vA.z;
  }

  /** Steps XPBD proxy particles with structural, shear, bend, and directional capsule constraints. */
  stepPhysics(scale, elapsed, isSeated) {
    for (const f of this.flaps) {
      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3, row = Math.floor(i / COLS), damp = isSeated ? 0.84 : 0.935;
        if (!f.mass[i]) { f.pos[i3] = f.prev[i3] = f.target[i3]; f.pos[i3 + 1] = f.prev[i3 + 1] = f.target[i3 + 1]; f.pos[i3 + 2] = f.prev[i3 + 2] = f.target[i3 + 2]; continue; }
        const breeze = row >= 2 && !isSeated ? Math.sin(elapsed * 2.1 + i * 0.35 + f.id * 1.7) * 0.08 * (row / 6) * STEP * STEP : 0;
        const vx = (f.pos[i3] - f.prev[i3]) * damp, vy = (f.pos[i3 + 1] - f.prev[i3 + 1]) * damp, vz = (f.pos[i3 + 2] - f.prev[i3 + 2]) * damp;
        f.prev[i3] = f.pos[i3]; f.prev[i3 + 1] = f.pos[i3 + 1]; f.prev[i3 + 2] = f.pos[i3 + 2];
        f.pos[i3] += vx + breeze; f.pos[i3 + 1] += vy - 9.81 * STEP * STEP; f.pos[i3 + 2] += vz + breeze * 0.5;
      }
      for (let it = 0; it < 3; it++) {
        for (const e of f.edges) {
          const w = f.mass[e.a] + f.mass[e.b]; if (!w) continue;
          const a3 = e.a * 3, b3 = e.b * 3, dx = f.pos[b3] - f.pos[a3], dy = f.pos[b3 + 1] - f.pos[a3 + 1], dz = f.pos[b3 + 2] - f.pos[a3 + 2], d = Math.hypot(dx, dy, dz);
          if (d < 1e-8) continue;
          const corr = (d - e.len * scale) / (d * (w + e.comp * INV_STEP_SQ));
          f.pos[a3] += dx * corr * f.mass[e.a]; f.pos[a3 + 1] += dy * corr * f.mass[e.a]; f.pos[a3 + 2] += dz * corr * f.mass[e.a];
          f.pos[b3] -= dx * corr * f.mass[e.b]; f.pos[b3 + 1] -= dy * corr * f.mass[e.b]; f.pos[b3 + 2] -= dz * corr * f.mass[e.b];
        }
        for (let i = 0; i < COUNT; i++) {
          const i3 = i * 3; if (!f.mass[i]) { f.pos[i3] = f.target[i3]; f.pos[i3 + 1] = f.target[i3 + 1]; f.pos[i3 + 2] = f.target[i3 + 2]; continue; }
          const rowF = Math.floor(i / COLS) / 6, maxT = (isSeated ? 0.16 + 0.24 * rowF : 0.06 + 0.16 * rowF) * scale;
          const dx = f.pos[i3] - f.target[i3], dy = f.pos[i3 + 1] - f.target[i3 + 1], dz = f.pos[i3 + 2] - f.target[i3 + 2], d = Math.hypot(dx, dy, dz);
          if (d > maxT) { const s = maxT / d; f.pos[i3] = f.target[i3] + dx * s; f.pos[i3 + 1] = f.target[i3 + 1] + dy * s; f.pos[i3 + 2] = f.target[i3 + 2] + dz * s; }
          this.projectNode(f, i, f.prev[i3 + 1], scale, isSeated);
        }
      }
    }
  }

  /** Advances proxy simulation when visible/active and updates compact cloth meshes. */
  update(npc) {
    if (!this.flaps.length || npc.group?.visible === false) return;
    const dt = this.time == null ? STEP : Math.max(0, npc.elapsed - this.time); if (dt === 0) return;
    const firstFrame = !this.flaps[0].ready, distSq = npc._playerDistSq;
    if (!firstFrame && distSq > 256) { this.time = npc.elapsed; return; }
    if (!firstFrame && distSq > 64 && dt < 1 / 30) return;
    const isSeated = Boolean(npc.isSeated), reset = dt > 0.25 || isSeated !== this.wasSeated;
    this.wasSeated = isSeated; this.time = npc.elapsed; this.accumulator += Math.min(dt, 0.1);
    const scale = this.model.getWorldScale(this.tmp).y;
    this.model.updateWorldMatrix(true, true); this.inverse.copy(this.model.matrixWorld).invert();
    const maxShiftSq = this.syncTargets(reset);
    if (!firstFrame && !reset && maxShiftSq < 1e-8 && this.lastVelSq < 1e-8) this.settleTime += dt; else this.settleTime = 0;
    if (this.settleTime > 0.35) { this.accumulator %= STEP; return; }
    this.collision.prepareFrame(npc, scale, this.model.matrixWorld, this.inverse, isSeated);
    if (firstFrame || reset) for (const f of this.flaps) for (let i = 0; i < COUNT; i++) if (f.mass[i]) { this.projectNode(f, i, f.pos[i * 3 + 1], scale, isSeated); const i3 = i * 3; f.prev[i3] = f.pos[i3]; f.prev[i3 + 1] = f.pos[i3 + 1]; f.prev[i3 + 2] = f.pos[i3 + 2]; }
    let steps = 0; while (this.accumulator >= STEP && steps++ < 2) { this.accumulator -= STEP; this.stepPhysics(scale, npc.elapsed, isSeated); }
    let vSq = 0; for (const f of this.flaps) for (let i = 0; i < COUNT; i++) { const i3 = i * 3; vSq = Math.max(vSq, (f.pos[i3] - f.prev[i3]) ** 2 + (f.pos[i3 + 1] - f.prev[i3 + 1]) ** 2 + (f.pos[i3 + 2] - f.prev[i3 + 2]) ** 2); f.nodes[i].p.set(f.pos[i3], f.pos[i3 + 1], f.pos[i3 + 2]); f.nodes[i].target.set(f.target[i3], f.target[i3 + 1], f.target[i3 + 2]); }
    this.lastVelSq = vSq; if (this.hipsDelta) this.hipsLocalDelta.multiplyMatrices(this.inverse, this.hipsDelta);
    ClothSurfaceBinder.applyDeformedFlaps(this.flaps, this.meshes, this.inverse, this.collision.localLegs, isSeated, this.hipsDelta ? this.hipsLocalDelta : null);
  }
}
