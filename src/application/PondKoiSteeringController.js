import { KoiSwimAnimator } from "./KoiSwimAnimator.js";
import { FishLeapBehavior } from "./FishLeapBehavior.js";
import { wrapAngle, steerObstacles, stepFishMotion } from "./FishSteeringHelpers.js";

export const POND_KOI_DEPTH = { minY: -0.14, maxY: 0.065 };
const DEPTH = { min: POND_KOI_DEPTH.minY, max: POND_KOI_DEPTH.maxY };

/** Smooth orbit/avoidance steering controller for Koi pond fish without lotus blocking. */
export class PondKoiSteeringController {
  /** Initializes fish states around the pavilion, inner boulders, and parabolic leap scheduler. */
  constructor(carpList, bounds, lotusPads = [], frogs = [], splashVfx = null) {
    this.carpList = carpList || []; this.bounds = bounds;
    this.leaper = new FishLeapBehavior(this.carpList, "pond", bounds?.surfaceY ?? 0.22, splashVfx, { minCd: 5.5, maxCd: 11.0, vyMin: 3.75, vySpan: 0.8, hMin: 1.8, hSpan: 0.45, reach: 2.5 });
    this.states = this.carpList.map((f, i) => {
      const a = Math.atan2(f.position.z - bounds.cz, f.position.x - bounds.cx) + 1.1;
      return { orbitDir: i % 2 === 0 ? 1 : -1, baseSpeed: 0.54 + (i % 4) * 0.07, speed: 0.56, angVel: 0, phase: i * 1.4, targetY: 0.015, depthTimer: 1 + i, gx: bounds.cx + Math.cos(a) * bounds.rx * 0.65, gz: bounds.cz + Math.sin(a) * bounds.rz * 0.65, goalTimer: 2 + i * 0.6 };
    });
  }

  _canLeap(x, z, p) {
    const b = this.bounds;
    if (Math.hypot((x - b.cx) / b.rx, (z - b.cz) / b.rz) > 0.78 || Math.hypot(x - b.pavX, z - b.pavZ) < b.pavR + 0.55) return false;
    if ((b.boulders || []).some(([bx, bz, br]) => Math.hypot(x - bx, z - bz) < br + 0.55) || (x > -5.3 && x < -1.3 && z > 52.5)) return false;
    return !p || Math.hypot(x - p.x, z - p.z) >= 1.8;
  }

  _pickGoal(st) {
    const b = this.bounds, bs = b.boulders || [];
    for (let k = 0; k < 12; k++) {
      const a = Math.random() * Math.PI * 2, r = 0.46 + Math.random() * 0.36, x = b.cx + Math.cos(a) * b.rx * r, z = b.cz + Math.sin(a) * b.rz * r;
      if (Math.hypot(x - b.pavX, z - b.pavZ) >= b.pavR + 0.75 && !bs.some(([bx, bz, br]) => Math.hypot(x - bx, z - bz) < br + 0.75)) {
        st.gx = x; st.gz = z; st.goalTimer = 4.5 + Math.random() * 4.0; return;
      }
    }
  }

  _steer(idx, st, playerPose) {
    const f = this.carpList[idx], b = this.bounds;
    const dx = st.gx - f.position.x, dz = st.gz - f.position.z, gLen = Math.hypot(dx, dz) || 1;
    const v = { x: dx / gLen, z: dz / gLen };
    const obs = [[b.pavX, b.pavZ, b.pavR + 0.55], ...(b.boulders || []).map(([bx, bz, br]) => [bx, bz, br + 0.45])];
    steerObstacles(f.position.x, f.position.z, obs, 1.9, st.orbitDir, v);
    const ex = (f.position.x - b.cx) / b.rx, ez = (f.position.z - b.cz) / b.rz, nr = Math.hypot(ex, ez);
    if (nr > 0.72) {
      const t = (nr - 0.72) / 0.22, w = t * t * 6.0, nx = -ex / nr, nz = -ez / nr;
      v.x += (nx + st.orbitDir * (-nz) * 0.95) * w; v.z += (nz + st.orbitDir * nx * 0.95) * w;
    }
    for (let j = 0; j < this.carpList.length; j++) {
      const o = this.carpList[j], sx = f.position.x - o.position.x, sz = f.position.z - o.position.z, sd = j === idx ? 0 : Math.hypot(sx, sz);
      if (sd > 0.001 && sd < 1.35) { const w = (1.35 - sd) * 2.4; v.x += (sx / sd) * w; v.z += (sz / sd) * w; }
    }
    const px = playerPose ? f.position.x - playerPose.x : 0, pz = playerPose ? f.position.z - playerPose.z : 0, pd = playerPose ? Math.hypot(px, pz) : 99;
    if (pd > 0.001 && pd < 1.65) { v.x += (px / pd) * 2.5; v.z += (pz / pd) * 2.5; }
    return { yaw: Math.atan2(v.x, v.z), dart: pd < 1.65 };
  }

  /** Enforces pavilion, boulder, ellipse shoreline, and sibling separation with inward yaw ease. */
  resolveHardColliders() {
    const b = this.bounds, obs = [[b.pavX, b.pavZ, b.pavR], ...(b.boulders || [])];
    for (let i = 0; i < this.carpList.length; i++) {
      if (this.leaper.isLeaping(i)) continue;
      const f = this.carpList[i];
      let px = 0, pz = 0;
      for (const [ox, oz, r] of obs) {
        const d = Math.hypot(f.position.x - ox, f.position.z - oz) || 0.001;
        if (d < r) { const s = (r - d) / d; px += (f.position.x - ox) * s; pz += (f.position.z - oz) * s; }
      }
      f.position.x += px; f.position.z += pz;
      const ex = (f.position.x - b.cx) / (b.rx * 0.94), ez = (f.position.z - b.cz) / (b.rz * 0.94), er = Math.hypot(ex, ez);
      if (er > 1) { f.position.x = b.cx + (ex / er) * b.rx * 0.94; f.position.z = b.cz + (ez / er) * b.rz * 0.94; px -= ex; pz -= ez; }
      if (Math.hypot(px, pz) > 0.001) f.rotation.y += Math.max(-0.009, Math.min(0.009, wrapAngle(Math.atan2(px, pz) - f.rotation.y) * 0.16));
      for (let j = i + 1; j < this.carpList.length; j++) {
        const o = this.carpList[j], sx = f.position.x - o.position.x, sz = f.position.z - o.position.z, sd = Math.hypot(sx, sz) || 0.001;
        if (sd < 0.76) { const h = (0.76 - sd) * 0.5 / sd; f.position.x += sx * h; f.position.z += sz * h; o.position.x -= sx * h; o.position.z -= sz * h; }
      }
    }
  }

  /** Steps all Koi smoothly at clamped frame time with continuous motion and occasional leaps. */
  update(rawDt, playerPose = null) {
    const dt = Math.min(rawDt, 0.05);
    this.leaper.update(dt, (x, z) => this._canLeap(x, z, playerPose));
    for (let i = 0; i < this.carpList.length; i++) {
      const f = this.carpList[i], st = this.states[i], leaping = this.leaper.isLeaping(i);
      if (!leaping) {
        st.goalTimer -= dt;
        if (st.goalTimer <= 0 || Math.hypot(st.gx - f.position.x, st.gz - f.position.z) < 1.3) this._pickGoal(st);
        const { yaw, dart } = this._steer(i, st, playerPose);
        stepFishMotion(f, st, yaw, dart, 1.15, dt, 2.4);
      }
      KoiSwimAnimator.update(f, st, dt, st.speed, st.angVel, DEPTH, leaping);
    }
    this.resolveHardColliders();
  }
}
