import * as THREE from "three";
import { ALTAR_COORDS } from "./AncestralAltarBuilder.js";

/**
 * Animates gentle rising altar incense wisps, subtle candle flame flicker, and hot Tet soup steam puffs.
 */
export class InteriorAtmosphereParticles {
  /** Spawns lightweight translucent smoke/steam puffs at the altar, stove, and dining table. */
  constructor(scene) {
    this.puffs = [];
    this.altarFlames = scene.userData.altarFlames || [];
    const steamMat = new THREE.MeshBasicMaterial({ color: 0xfff7ed, transparent: true, opacity: 0.26, depthWrite: false });
    const sources = [
      [...ALTAR_COORDS.INCENSE_SMOKE, 0.032], // Ancestral altar incense
      [7.5, 1.28, -5.6, 0.09],               // Simmering kitchen pot
      [7.7, 0.92, 1.8, 0.08],                // Hot soup bowl on dining table
    ];
    for (const [sx, sy, sz, rad] of sources) {
      for (let i = 0; i < 5; i += 1) {
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), steamMat);
        mesh.position.set(sx, sy + i * 0.16, sz);
        mesh.userData = { baseX: sx, baseY: sy, baseZ: sz, phase: i * 1.25 };
        scene.add(mesh);
        this.puffs.push(mesh);
      }
    }
    this.elapsed = 0;
  }

  /** Smoothly drifts and recycles rising steam/incense particles every frame. */
  update(dt) {
    this.elapsed += dt;
    for (const p of this.puffs) {
      const u = p.userData;
      const cycle = (this.elapsed * 0.55 + u.phase) % 1.0;
      p.position.set(
        u.baseX + Math.sin(this.elapsed * 2.0 + u.phase) * 0.04,
        u.baseY + cycle * 0.75,
        u.baseZ + Math.cos(this.elapsed * 1.7 + u.phase) * 0.03
      );
      const s = 0.7 + cycle * 1.1;
      p.scale.setScalar(s);
    }
    for (const f of this.altarFlames) {
      const n = 1 + Math.sin(this.elapsed * 9.5 + f.phase) * 0.09 + Math.cos(this.elapsed * 15 + f.phase) * 0.06;
      f.flame.scale.set(0.65 * n, 1.55 * n, 0.65 * n);
      f.glow.scale.setScalar(0.95 + (n - 1) * 1.4);
    }
  }
}
