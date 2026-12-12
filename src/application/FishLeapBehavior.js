import { clamp } from "./FishSteeringHelpers.js";

/** Controls occasional natural parabolic fish leaps above the water with takeoff & entry splashes. */
export class FishLeapBehavior {
  /** Initializes cooldown scheduler, jump arc parameters, and airborne tracking. */
  constructor(fishList, tag, surfY, splashVfx = null, opts = {}) {
    this.fishList = fishList || []; this.tag = tag; this.surfY = surfY; this.splashVfx = splashVfx;
    this.minCd = opts.minCd ?? 5.5; this.maxCd = opts.maxCd ?? 11.5;
    this.vyMin = opts.vyMin ?? 3.75; this.vySpan = opts.vySpan ?? 0.85;
    this.hMin = opts.hMin ?? 1.85; this.hSpan = opts.hSpan ?? 0.55; this.reach = opts.reach ?? 2.6;
    this.elapsed = 0; this.nextCd = 3.2 + Math.random() * 2.4;
    this.active = new Array(this.fishList.length).fill(null);
  }

  /** Returns true while fish index is mid-air during a leap arc. */
  isLeaping(idx) {
    return Boolean(this.active[idx]);
  }

  /** Verifies 5 samples along the planned flight path stay inside clear open water. */
  canLaunch(fish, validatePt) {
    const sx = Math.sin(fish.rotation.y), cz = Math.cos(fish.rotation.y);
    for (let k = 0; k < 5; k++) {
      const d = 0.4 + (k / 4) * Math.max(0.6, this.reach - 0.4);
      if (validatePt && !validatePt(fish.position.x + sx * d, fish.position.z + cz * d)) return false;
    }
    return true;
  }

  /** Launches fish idx into a smooth parabolic jump (usable by scheduler or tests). */
  triggerLeapNow(idx) {
    const f = this.fishList[idx];
    if (!f || this.active[idx]) return false;
    const hSpd = this.hMin + Math.random() * this.hSpan, vy0 = this.vyMin + Math.random() * this.vySpan;
    const mesh = f.userData.koiMesh;
    this.active[idx] = {
      t: 0, hSpd, vy0, vy: vy0,
      vx: Math.sin(f.rotation.y) * hSpd, vz: Math.cos(f.rotation.y) * hSpd,
      crossedUp: false, crossedDown: false, origOrder: mesh ? mesh.renderOrder : -3,
    };
    return true;
  }

  /** Advances active leaps, triggers water breach/plunge splashes, and schedules next jump. */
  update(dt, validatePt = null) {
    this.elapsed += dt;
    if (this.elapsed >= 2.8 && (this.nextCd -= dt) <= 0 && this.fishList.length) {
      let launched = false;
      for (let k = 0; k < 6; k++) {
        const idx = Math.floor(Math.random() * this.fishList.length);
        if (!this.active[idx] && this.canLaunch(this.fishList[idx], validatePt)) {
          launched = this.triggerLeapNow(idx);
          break;
        }
      }
      this.nextCd = launched
        ? (Math.random() < 0.28 ? 0.6 + Math.random() * 0.5 : this.minCd + Math.random() * (this.maxCd - this.minCd))
        : 0.7;
    }
    for (let i = 0; i < this.active.length; i++) {
      const lp = this.active[i];
      if (!lp) continue;
      const f = this.fishList[i], mesh = f.userData.koiMesh;
      lp.t += dt; lp.vy -= 8.4 * dt;
      f.position.x += lp.vx * dt; f.position.z += lp.vz * dt; f.position.y += lp.vy * dt;
      f.rotation.x = clamp(-Math.atan2(lp.vy, lp.hSpd), -0.85, 0.85);
      f.rotation.z = Math.sin(lp.t * 13.5) * 0.42;
      if (mesh) mesh.renderOrder = f.position.y > this.surfY - 0.02 ? 4 : lp.origOrder;
      if (!lp.crossedUp && f.position.y >= this.surfY - 0.03) {
        lp.crossedUp = true;
        this.splashVfx?.emitSplash(this.tag, f.position.x, this.surfY, f.position.z, 0.85);
      }
      if (lp.vy < 0 && !lp.crossedDown && f.position.y <= this.surfY + 0.02) {
        lp.crossedDown = true;
        this.splashVfx?.emitSplash(this.tag, f.position.x, this.surfY, f.position.z, 1.35 + Math.max(0, (lp.vy0 - 3.6) * 0.25));
      }
      if (lp.vy < 0 && f.position.y <= -0.02) {
        f.position.y = -0.02; f.rotation.z = 0;
        if (mesh) mesh.renderOrder = lp.origOrder;
        this.active[i] = null;
      }
    }
  }
}
