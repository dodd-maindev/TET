import * as THREE from "three";
import { RIPPLE_RING_VERT, RIPPLE_RING_FRAG, BUBBLE_VERT, BUBBLE_FRAG } from "../infrastructure/PondSwimVfxShaders.js";
import { PondWakeRibbon } from "./PondWakeRibbon.js";

/**
 * Coordinates the 3-part organic fish/frog water trail VFX inside the pond:
 * 1) Real-path curved translucent ribbon wakes, 2) imperfect expanding water ripples, 3) tiny tail bubbles.
 */
export class PondSwimVfxController {
  /** Pre-allocates wake ribbons, ripple ring pool, and bubble particle pool attached to scene. */
  constructor(scene, carpList = [], frogs = [], frogCtrl = null) {
    this.carpList = carpList; this.frogs = frogs; this.frogCtrl = frogCtrl;
    this.vfxGroup = new THREE.Group(); this.vfxGroup.name = "pond-swim-vfx";
    scene?.add(this.vfxGroup);
    this.koiRibbons = carpList.map((_, i) => new PondWakeRibbon({ parent: this.vfxGroup, widthScale: 0.98, seed: 1.7 + i * 2.3 }));
    this.frogRibbons = frogs.map((_, i) => new PondWakeRibbon({ parent: this.vfxGroup, widthScale: 0.62, seed: 15.1 + i * 3.1 }));
    this.koiTimers = carpList.map((_, i) => ({ r: 0.25 + i * 0.18, b: 0.15 + i * 0.12 }));
    this.frogTimers = frogs.map(() => ({ r: 0.25, b: 0.18, prevMode: "sitting" }));
    this.quadGeo = new THREE.PlaneGeometry(2, 2);
    this.ripples = Array.from({ length: 28 }, (_, i) => this.makeRipple(i));
    this.bubbles = Array.from({ length: 44 }, () => this.makeBubble());
  }

  /** Creates a single recycled horizontal expanding ripple ring mesh. */
  makeRipple(i) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uProgress: { value: 0 }, uSeed: { value: i * 1.93 }, uStrength: { value: 0.22 } },
      vertexShader: RIPPLE_RING_VERT, fragmentShader: RIPPLE_RING_FRAG, transparent: true, depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.quadGeo, mat);
    mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 4; mesh.visible = false; mesh.frustumCulled = false;
    this.vfxGroup.add(mesh);
    return { mesh, mat, active: false, t: 0, dur: 1.6, minR: 0.24, maxR: 0.95 };
  }

  /** Creates a single recycled tiny glossy water bubble quad. */
  makeBubble() {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uAlpha: { value: 0 } },
      vertexShader: BUBBLE_VERT, fragmentShader: BUBBLE_FRAG, transparent: true, depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.quadGeo, mat);
    mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 5; mesh.visible = false; mesh.frustumCulled = false;
    this.vfxGroup.add(mesh);
    return { mesh, mat, active: false, t: 0, dur: 1.0, vx: 0, vz: 0, size: 0.03 };
  }

  /** Spawns an organic expanding ripple at world (x, z). */
  spawnRipple(x, z, minR = 0.22, maxR = 0.92, dur = 1.6, strength = 0.21) {
    const r = this.ripples.find((o) => !o.active); if (!r) return;
    r.active = true; r.t = 0; r.dur = dur; r.minR = minR; r.maxR = maxR;
    r.mat.uniforms.uStrength.value = strength; r.mat.uniforms.uSeed.value = Math.random() * 12;
    r.mesh.position.set(x, 0.233, z); r.mesh.scale.setScalar(minR); r.mesh.visible = true;
  }

  /** Spawns a tiny glossy drifting bubble behind a swimming tail. */
  spawnBubble(x, z, yaw) {
    const b = this.bubbles.find((o) => !o.active); if (!b) return;
    const spread = (Math.random() - 0.5) * 0.26, ang = yaw + Math.PI + (Math.random() - 0.5) * 1.4;
    b.active = true; b.t = 0; b.dur = 0.8 + Math.random() * 0.55;
    b.size = 0.022 + Math.random() * 0.024;
    const spd = 0.14 + Math.random() * 0.22;
    b.vx = Math.sin(ang) * spd; b.vz = Math.cos(ang) * spd;
    b.mesh.position.set(x + Math.cos(yaw) * spread, 0.236, z - Math.sin(yaw) * spread);
    b.mesh.scale.setScalar(b.size); b.mesh.visible = true;
  }

  /** Updates ribbons, ripples, and tail bubble particles for all koi and swimming frogs. */
  update(dt, elapsed) {
    this.carpList.forEach((c, i) => {
      const y = c.rotation.y, tx = c.position.x - Math.sin(y) * 0.42, tz = c.position.z - Math.cos(y) * 0.42;
      this.koiRibbons[i].update(dt, true, tx, tz, elapsed);
      const tm = this.koiTimers[i]; tm.r -= dt; tm.b -= dt;
      if (tm.r <= 0) { tm.r = 0.72 + Math.random() * 0.45; this.spawnRipple(c.position.x, c.position.z, 0.24, 0.94, 1.65, 0.20); }
      if (tm.b <= 0) { tm.b = 0.28 + Math.random() * 0.24; this.spawnBubble(tx, tz, y); }
    });
    this.frogs.forEach((f, i) => {
      const mode = this.frogCtrl?.states?.[i]?.mode || "sitting";
      const inWater = mode === "swimming" || mode === "returning", y = f.rotation.y;
      const tx = f.position.x - Math.sin(y) * 0.14, tz = f.position.z - Math.cos(y) * 0.14;
      this.frogRibbons[i].update(dt, inWater, tx, tz, elapsed);
      const tm = this.frogTimers[i];
      if (tm.prevMode === "jumping_in" && inWater) this.spawnRipple(f.position.x, f.position.z, 0.22, 1.15, 1.45, 0.26);
      tm.prevMode = mode; if (!inWater) return;
      tm.r -= dt; tm.b -= dt;
      if (tm.r <= 0) { tm.r = 0.58 + Math.random() * 0.35; this.spawnRipple(f.position.x, f.position.z, 0.18, 0.72, 1.35, 0.18); }
      if (tm.b <= 0) { tm.b = 0.34 + Math.random() * 0.28; this.spawnBubble(tx, tz, y); }
    });
    for (const r of this.ripples) {
      if (!r.active) continue;
      if ((r.t += dt) >= r.dur) { r.active = false; r.mesh.visible = false; continue; }
      const p = r.t / r.dur; r.mat.uniforms.uProgress.value = p;
      r.mesh.scale.setScalar(r.minR + (r.maxR - r.minR) * (1 - (1 - p) ** 2));
    }
    for (const b of this.bubbles) {
      if (!b.active) continue;
      if ((b.t += dt) >= b.dur) { b.active = false; b.mesh.visible = false; continue; }
      const p = b.t / b.dur;
      b.mesh.position.x += b.vx * dt; b.mesh.position.z += b.vz * dt;
      b.mesh.scale.setScalar(b.size * (0.85 + p * 0.55));
      b.mat.uniforms.uAlpha.value = Math.min(1, p / 0.16) * (1 - p) ** 1.35;
    }
  }
}
