import * as THREE from "three";
import { FireworkBurstPatterns } from "./FireworkBurstPatterns.js";
import { FireworkColorPalette } from "./FireworkColorPalette.js";

const _vel = new THREE.Vector3();
const GA = Math.PI * (3 - Math.sqrt(5));

const sampleSphere = (index, total, jitter = 0.09) => {
  const y = 1 - (index / Math.max(1, total - 1)) * 2 + (Math.random() - 0.5) * jitter;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const th = index * GA + (Math.random() - 0.5) * jitter * 2.2;
  return new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).normalize();
};

/**
 * Emits lush 108-star primary double-break starbursts, continuous GPU-synced glowing shards
 * whose exact tips bloom into 84 blazing 2nd-stage multicolor mini-flowers.
 */
export class FireworkSecondaryBurstHelper {
  /** Evaluates exact GPU terminal-drag analytical position at time t to match FireworkStreakShader. */
  static computeTrajectoryPoint(origin, vel, drag, grav, t) {
    const invD = 1.0 / Math.max(drag, 0.001);
    const e = Math.exp(-drag * t), dragDist = (1.0 - e) * invD, gravDrop = (grav * invD) * (t - dragDist);
    return new THREE.Vector3(origin.x + vel.x * dragDist, origin.y + vel.y * dragDist - gravDrop, origin.z + vel.z * dragDist);
  }

  /** Emits a lush 108-petal primary jewel starburst synced cleanly with 14 outer shard rays. */
  static emitPrimaryDoubleBreak(pool, center, coreHex, scale = 1.0) {
    const count = Math.round(108 * (pool.densityScale || 1)), shiftHex = FireworkColorPalette.getShiftColor(coreHex);
    for (let i = 0; i < count; i++) {
      const dir = sampleSphere(i, count, 0.11);
      _vel.copy(dir).multiplyScalar((15.0 + Math.random() * 4.2) * scale);
      const col = i % 3 === 0 ? shiftHex : i % 5 === 0 ? 0xeaf7ff : coreHex;
      pool.spawn(center, _vel, col, FireworkColorPalette.getTail(col), 1.25 + Math.random() * 0.35, 1.95, 5.6, 0.115 * scale, 0.42, 18, 0);
    }
    _vel.set(0, 0, 0);
    pool.spawn(center, _vel, coreHex, 0xffffff, 2.2, 1.0, 0, 3.4 * scale, 0, 0, 2);
    pool.pulseFlash(center, coreHex, 36);
  }

  /** Emits one curved glowing primary shard ray + blazing star head matching exact sub-shell travel. */
  static emitDoubleBreakShard(pool, origin, vel, flightT, primaryHex, tipHex, scale = 1.0) {
    pool.spawn(origin, vel, primaryHex, tipHex, flightT, 1.95, 5.6, 0.15 * scale, 0.46, 18, 0);
    pool.spawn(origin, vel, 0xeaf7ff, primaryHex, flightT, 1.95, 5.6, 0.16 * scale, 0, 0, 3);
  }

  /** Emits a radiant 42-petal multicolor 2nd-stage mini-blossom right at a parent shard ray's tip. */
  static emitSecondaryMiniBlossom(pool, center, colorHex, scale = 0.96) {
    const count = Math.round(42 * (pool.densityScale || 1)), pal = FireworkColorPalette.getAllPairs(), shiftHex = FireworkColorPalette.getShiftColor(colorHex);
    for (let i = 0; i < count; i++) {
      const dir = sampleSphere(i, count, 0.12);
      _vel.copy(dir).multiplyScalar((8.4 + Math.random() * 3.6) * scale);
      const col = i % 3 === 0 ? pal[(i + Math.round(colorHex)) % pal.length].core : i % 4 === 0 ? shiftHex : colorHex;
      const tip = i % 2 === 0 ? FireworkColorPalette.getShiftColor(col) : FireworkColorPalette.getTail(col);
      pool.spawn(center, _vel, col, tip, 2.4 + Math.random() * 0.7, 2.10, 5.6, 0.10 * scale, 0.38, 26, 0);
      if (i % 5 === 0) {
        FireworkBurstPatterns.spawnDelayedCrackle(pool, center, _vel, 0.56, 1.8, 0.07 * scale, 0.28, 0.35 + Math.random() * 0.38, col, FireworkColorPalette.getTail(col), 2.10, 5.6);
      }
    }
    _vel.set(0, 0, 0);
    pool.spawn(center, _vel, colorHex, 0xffffff, 1.7, 1.0, 0, 1.25 * scale, 0, 0, 2);
    pool.pulseFlash(center, colorHex, 24);
  }

  /** Builds 14 balanced 3D Fibonacci directions biased slightly upward for lush double-break spheres. */
  static buildSubShellDirections(count = 14) {
    const dirs = [];
    for (let i = 0; i < count; i++) {
      const d = sampleSphere(i, count, 0.10);
      d.y = d.y * 0.88 + 0.12;
      dirs.push(d.normalize());
    }
    return dirs;
  }
}
