import * as THREE from "three";
import { FireworkColorPalette } from "./FireworkColorPalette.js";

const _pos = new THREE.Vector3(), _vel = new THREE.Vector3(), _bPos = new THREE.Vector3();
const GA = Math.PI * (3 - Math.sqrt(5));
const randDir = (i, n, j = 0.08) => {
  const y = 1 - (i / Math.max(1, n - 1)) * 2 + (Math.random() - 0.5) * j, r = Math.sqrt(Math.max(0, 1 - y * y)), th = i * GA + (Math.random() - 0.5) * j * 2.2;
  return _vel.set(Math.cos(th) * r, y, Math.sin(th) * r);
};
/** Generates dense vibrant multicolor pyrotechnic bursts, crackles & sparkler forks into FireworkStreakParticleSystem. */
export class FireworkBurstPatterns {
  /** Shared delayed crackle micro-spark spawner along a parent star's real curved path. */
  static spawnDelayedCrackle(pool, origin, parentVel, reachT, spread, size, life, delay, coreHex = 0xeaf7ff, tailHex = 0x4878c8, pDrag = 1.98, pGrav = 5.8) {
    const invD = 1.0 / pDrag, dd = (1.0 - Math.exp(-pDrag * reachT)) * invD, gd = (pGrav * invD) * (reachT - dd);
    _bPos.copy(origin).addScaledVector(parentVel, dd); _bPos.y -= gd;
    _vel.set((Math.random() - 0.5) * spread, Math.random() * spread * 0.6 - spread * 0.3, (Math.random() - 0.5) * spread);
    pool.spawn(_bPos, _vel, coreHex, tailHex, life, 3.4, 3.6, size, 0, 0, 3, delay);
  }
  /** Emits needle-thin branching sparkler spikes cycling saturated color pairs with warm skin light. */
  static emitSparklerSparks(pool, tipPos, prevTipPos, dt) {
    const bands = [[0xff1744, 0xff2ec4], [0x1e88ff, 0x00f0ff], [0x00e676, 0xffc400], [0xc83cff, 0xff2ec4], [0xffc400, 0xff1744]];
    const [cA, cB] = bands[Math.floor((pool.time || 0) / 1.4) % bands.length];
    _vel.set(0, 0, 0); pool.spawn(tipPos, _vel, cA, cB, 0.055, 1.0, 0, 0.044, 0, 0, 3);
    for (let i = 0, n = Math.max(10, Math.round(dt * 420)); i < n; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), spd = 1.6 + Math.random() * 2.4;
      _vel.set(Math.sin(ph) * Math.cos(th) * spd, Math.cos(ph) * spd + 0.35, Math.sin(ph) * Math.sin(th) * spd);
      const core = i % 3 === 0 ? cB : cA, tail = FireworkColorPalette.getTail(core);
      pool.spawn(tipPos, _vel, core, tail, 0.28 + Math.random() * 0.16, 4.4, 2.2, 0.028, 0.11, 20, 0);
      if (i % 4 === 0) this.spawnDelayedCrackle(pool, tipPos, _vel, 0.06, 2.2, 0.020, 0.18, 0.045, cB, tail);
    }
    if (prevTipPos && prevTipPos.distanceToSquared(tipPos) > 1e-6) {
      for (let s = 0; s < 3; s++) { _pos.lerpVectors(prevTipPos, tipPos, (s + 0.5) / 3); _vel.set(0, 0.12, 0); pool.spawn(_pos, _vel, cA, cB, 0.22, 2.5, 0.5, 0.028, 0.03, 0, 0); }
    }
    if (Math.random() < 0.28) { _vel.set((Math.random() - 0.5) * 0.2, 0.3, (Math.random() - 0.5) * 0.2); pool.spawn(tipPos, _vel, cA, 0x64748b, 1.1, 1.8, -0.1, 0.20, 0, 0, 2); }
    pool.pulseFlash(tipPos, 0xffe2b0, 1.55);
  }
  /** Emits fine crackling golden-orange fuse sparks during ground ignition & step-back. */
  static emitFuseSparks(pool, fusePos, dt) {
    for (let i = 0, n = Math.max(3, Math.round(dt * 120)); i < n; i++) {
      _vel.set((Math.random() - 0.5) * 1.4, 0.8 + Math.random() * 1.3, (Math.random() - 0.5) * 1.4);
      pool.spawn(fusePos, _vel, 0xfff2b2, 0xb45309, 0.18 + Math.random() * 0.14, 3.6, 2.8, 0.025, 0.06, 0, i % 3 === 0 ? 3 : 0);
    }
  }
  /** Emits slender jewel-tinted comet sparks behind an ascending firework shell. */
  static emitRocketTrail(pool, pos, vel, colorHex = 0xffc400, size = 0.068) {
    const tail = FireworkColorPalette.getTail(colorHex);
    for (let i = 0; i < 4; i++) {
      _vel.set(-vel.x * 0.14 + (Math.random() - 0.5) * 1.1, -vel.y * 0.12 + (Math.random() - 0.5) * 0.8, -vel.z * 0.14 + (Math.random() - 0.5) * 1.1);
      pool.spawn(pos, _vel, i === 0 ? 0xeaf7ff : colorHex, tail, 0.44 + Math.random() * 0.24, 2.4, 1.9, size, 0.22, 0, 0);
    }
  }
  /** Emits a dense luminous Vietnamese Z121 3-hue jewel cluster with arching trails & glints. */
  static emitZ121Cluster(pool, center, coreHex) {
    const alt = FireworkColorPalette.getShiftColor(coreHex), n = Math.round(86 * (pool.densityScale || 1));
    for (let i = 0; i < n; i++) {
      randDir(i, n, 0.14).multiplyScalar(11.2 + Math.random() * 3.4); _vel.y = _vel.y * 0.75 + 3.4;
      const c = i % 3 === 0 ? alt : i % 5 === 0 ? 0xeaf7ff : coreHex;
      pool.spawn(center, _vel, c, FireworkColorPalette.getShiftColor(c), 2.0 + Math.random() * 0.5, 2.05, 5.8, 0.11, 0.36, 20, 0);
      if (i % 3 === 0) this.spawnDelayedCrackle(pool, center, _vel, 0.52, 2.4, 0.075, 0.32, 0.40 + Math.random() * 0.32, c, FireworkColorPalette.getTail(c), 2.05, 5.8);
    }
    _vel.set(0, 0, 0); pool.spawn(center, _vel, coreHex, coreHex, 2.1, 1.0, 0, 1.9, 0, 0, 2); pool.pulseFlash(center, coreHex, 18);
  }
  /** Emits a lush, blazing 328-star tri-color Chrysanthemum with natural downward-curving petals. */
  static emitChrysanthemumBurst(pool, center, outerHex = 0xff1744, innerHex = 0x00f0ff, scale = 1.0) {
    const s = pool.densityScale || 1, outN = Math.round(240 * s), innN = Math.round(88 * s), acc = FireworkColorPalette.getShiftColor(innerHex);
    for (let i = 0; i < outN; i++) {
      randDir(i, outN, 0.10).multiplyScalar((20.5 + (Math.random() - 0.5) * 3.5) * scale);
      const col = i % 3 === 0 ? innerHex : i % 5 === 0 ? acc : outerHex;
      const tip = i % 2 === 0 ? FireworkColorPalette.getShiftColor(col) : FireworkColorPalette.getTail(col);
      pool.spawn(center, _vel, col, tip, 2.9 + Math.random() * 0.7, 1.98, 6.0, 0.12 * scale, 0.44, 22, 0);
      if (i % 3 === 0) this.spawnDelayedCrackle(pool, center, _vel, 0.62, 2.6, 0.08 * scale, 0.34, 0.85 + Math.random() * 0.55, col, FireworkColorPalette.getTail(col), 1.98, 6.0);
    }
    for (let i = 0; i < innN; i++) {
      randDir(i, innN, 0.12).multiplyScalar((12.2 + Math.random() * 2.2) * scale);
      const c = i % 3 === 0 ? acc : innerHex;
      pool.spawn(center, _vel, c, FireworkColorPalette.getTail(c), 2.2 + Math.random() * 0.5, 2.0, 5.6, 0.095 * scale, 0.34, 24, 0);
    }
    _vel.set(0, 0, 0); pool.spawn(center, _vel, outerHex, outerHex, 3.2, 1.0, 0, 3.4 * scale, 0, 0, 2); pool.pulseFlash(center, outerHex, 34);
  }
  /** Emits lush 248-star Rainbow Peonies, sparkling Brocade Crowns, or drooping jewel Willows. */
  static emitSpecialtyBurst(pool, center, style = "willow", scale = 1.0, primaryHex = null) {
    const pal = FireworkColorPalette.getAllPairs(), count = Math.round(248 * (pool.densityScale || 1)), isW = style === "willow";
    for (let i = 0; i < count; i++) {
      const pair = pal[i % pal.length], wMix = isW && i % 3 !== 0;
      const col = isW ? (i % 3 === 0 ? pal[(i + 2) % pal.length].core : (primaryHex || pair.core)) : style === "brocade" ? pair.core : (primaryHex && i % 4 === 0 ? primaryHex : pair.core);
      const tip = style === "peony" ? pair.shift : i % 2 === 0 ? FireworkColorPalette.getShiftColor(col) : FireworkColorPalette.getTail(col);
      randDir(i, count, 0.11).multiplyScalar((isW ? 19.5 : 22.0) * scale * (0.88 + Math.random() * 0.22));
      const pDrag = isW ? 2.05 : 1.98, pGrav = wMix ? 6.8 : 5.8;
      pool.spawn(center, _vel, col, tip, isW ? 4.0 + Math.random() * 0.8 : 2.9 + Math.random() * 0.6, pDrag, pGrav, 0.115 * scale, isW ? 0.50 : 0.40, style === "brocade" ? 28 : 24, isW ? 1 : 0);
      if (style !== "peony" && i % 2 === 0) this.spawnDelayedCrackle(pool, center, _vel, 0.64, 2.8, 0.08 * scale, 0.36, 0.95 + Math.random() * 0.75, col, FireworkColorPalette.getTail(col), pDrag, pGrav);
    }
    const glow = primaryHex || (style === "peony" ? 0xc83cff : 0x00f0ff);
    _vel.set(0, 0, 0); pool.spawn(center, _vel, glow, 0xffffff, 3.4, 1.0, 0, 3.6 * scale, 0, 0, 2); pool.pulseFlash(center, glow, 36);
  }
}
