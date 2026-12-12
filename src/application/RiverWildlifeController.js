import { KoiSwimAnimator } from "./KoiSwimAnimator.js";
import { FishLeapBehavior } from "./FishLeapBehavior.js";
import { wrapAngle, polyMetric, steerObstacles, stepFishMotion } from "./FishSteeringHelpers.js";

const DEPTH = { min: -0.18, max: 0.065 };
const CHANNEL = [[56, 56], [66, 50], [74, 46], [64, 62], [54, 68], [46, 80], [60, 72], [70, 58]];

/** Smooth schooling & bank-aware steering controller for countryside river fish & dock Koi. */
export class RiverWildlifeController {
  /** Reads river wildlife metadata, boat reference, and optional splash VFX pool. */
  constructor(scene, splashVfx = null) {
    const rw = scene?.userData?.riverWildlife || {};
    this.fishList = rw.fishList || []; this.poly = rw.riverPoly || [];
    this.boulders = rw.boulders || []; this.boat = scene?.userData?.riverBoat || null;
    this.leaper = new FishLeapBehavior(this.fishList, "river", 0.20, splashVfx, { minCd: 4.2, maxCd: 8.8, vyMin: 4.35, vySpan: 0.95, hMin: 2.05, hSpan: 0.6, reach: 3.3 });
    this.schools = [0, 1, 2].map((i) => ({ wpIdx: i * 2, gx: CHANNEL[i * 2][0], gz: CHANNEL[i * 2][1], timer: 5 + i * 2, dir: i % 2 ? -1 : 1 }));
    this.states = this.fishList.map((f, i) => ({
      schoolId: f.userData.schoolId ?? -1, baseSpeed: f.userData.baseSpeed || 0.62,
      speed: f.userData.baseSpeed || 0.62, angVel: 0, phase: i * 1.1, dir: i % 2 ? 1 : -1,
      gx: 52 + (i % 3) * 3, gz: 60 + (i % 2) * 3, goalTimer: 4 + i, targetY: 0.0, depthTimer: 2 + i,
    }));
  }

  _canLeap(x, z, playerPose) {
    if (this.poly.length) { const e = polyMetric(x, z, this.poly); if (!e.inside || e.dist < 3.8) return false; }
    if (this.boulders.some(([ox, oz, or]) => Math.hypot(x - ox, z - oz) < or + 0.8)) return false;
    const bx = this.boat ? this.boat.position.x : 43.2, bz = this.boat ? this.boat.position.z : 59.6;
    if (Math.hypot(x - 42.5, z - 53.0) < 3.2 || Math.hypot(x - bx, z - bz) < 2.8) return false;
    return !playerPose || Math.hypot(x - playerPose.x, z - playerPose.z) >= 2.0;
  }

  _steer(idx, st, boatWake, playerPose) {
    const f = this.fishList[idx], sc = st.schoolId >= 0 ? this.schools[st.schoolId] : null;
    const dx = (sc ? sc.gx : st.gx) - f.position.x, dz = (sc ? sc.gz : st.gz) - f.position.z;
    const dLen = Math.hypot(dx, dz) || 1, v = { x: dx / dLen, z: dz / dLen };
    if (sc) {
      let cx = 0, cz = 0, ax = 0, az = 0, n = 0;
      for (let j = 0; j < this.fishList.length; j++) {
        if (j === idx || this.states[j].schoolId !== st.schoolId) continue;
        const o = this.fishList[j], d = Math.hypot(o.position.x - f.position.x, o.position.z - f.position.z);
        if (d < 6.5) { cx += o.position.x; cz += o.position.z; ax += Math.sin(o.rotation.y); az += Math.cos(o.rotation.y); n++; }
        if (d > 0.001 && d < 0.72) { const w = (0.72 - d) * 2.2; v.x += ((f.position.x - o.position.x) / d) * w; v.z += ((f.position.z - o.position.z) / d) * w; }
      }
      if (n > 0) { v.x += (cx / n - f.position.x) * 0.16 + (ax / n) * 0.45; v.z += (cz / n - f.position.z) * 0.16 + (az / n) * 0.45; }
    }
    const edge = this.poly.length ? polyMetric(f.position.x, f.position.z, this.poly) : null;
    if (edge && (!edge.inside || edge.dist < 5.5)) {
      const t = edge.inside ? (5.5 - edge.dist) / 5.5 : 1.4, w = t * t * 5.2;
      v.x += (edge.nx + st.dir * (-edge.nz) * 0.8) * w; v.z += (edge.nz + st.dir * edge.nx * 0.8) * w;
    }
    const bx = this.boat ? this.boat.position.x : 43.2, bz = this.boat ? this.boat.position.z : 59.6;
    steerObstacles(f.position.x, f.position.z, [...this.boulders, [42.5, 53.0, 2.7], [bx, bz, boatWake ? 3.2 : 2.3]], 2.1, st.dir, v);
    let dart = false;
    if (playerPose) {
      const px = f.position.x - playerPose.x, pz = f.position.z - playerPose.z, pd = Math.hypot(px, pz);
      if (pd > 0.001 && pd < 2.2) { dart = true; v.x += (px / pd) * 2.6; v.z += (pz / pd) * 2.6; }
    }
    return { yaw: Math.atan2(v.x, v.z), dart, edge };
  }

  /** Steps all river fish schools, dock Koi, and occasional river fish leaps smoothly. */
  update(rawDt, boatWake = null, playerPose = null) {
    const dt = Math.min(rawDt, 0.05);
    this.leaper.update(dt, (x, z) => this._canLeap(x, z, playerPose));
    for (const sc of this.schools) {
      sc.timer -= dt;
      if (sc.timer <= 0) { sc.wpIdx = (sc.wpIdx + (sc.dir > 0 ? 1 : CHANNEL.length - 1)) % CHANNEL.length; sc.gx = CHANNEL[sc.wpIdx][0]; sc.gz = CHANNEL[sc.wpIdx][1]; sc.timer = 7 + Math.random() * 4; }
    }
    for (let i = 0; i < this.fishList.length; i++) {
      const f = this.fishList[i], st = this.states[i], leaping = this.leaper.isLeaping(i);
      if (!leaping) {
        if (st.schoolId < 0) {
          st.goalTimer -= dt;
          if (st.goalTimer <= 0 || Math.hypot(st.gx - f.position.x, st.gz - f.position.z) < 1.5) {
            const wp = CHANNEL[Math.floor(Math.random() * 4)]; st.gx = wp[0]; st.gz = wp[1]; st.goalTimer = 5 + Math.random() * 4;
          }
        }
        const { yaw, dart, edge } = this._steer(i, st, boatWake, playerPose);
        stepFishMotion(f, st, yaw, dart, 1.2, dt, 2.3);
        if (edge && (!edge.inside || edge.dist < 1.8)) {
          const push = edge.inside ? (1.8 - edge.dist) : (edge.dist + 1.8);
          f.position.x += edge.nx * push; f.position.z += edge.nz * push;
          f.rotation.y += Math.max(-0.009, Math.min(0.009, wrapAngle(Math.atan2(edge.nx, edge.nz) - f.rotation.y)));
        }
        for (const [ox, oz, orad] of this.boulders) {
          const rx = f.position.x - ox, rz = f.position.z - oz, d = Math.hypot(rx, rz) || 0.001;
          if (d < orad + 0.2) {
            const s = (orad + 0.2 - d) / d; f.position.x += rx * s; f.position.z += rz * s;
            f.rotation.y += Math.max(-0.009, Math.min(0.009, wrapAngle(Math.atan2(rx, rz) - f.rotation.y)));
          }
        }
      }
      KoiSwimAnimator.update(f, st, dt, st.speed, st.angVel, DEPTH, leaping);
    }
  }
}
