import * as THREE from "three";
import { RIPPLE_RING_VERT, RIPPLE_RING_FRAG } from "../infrastructure/PondSwimVfxShaders.js";
import { TetWaterShaderFactory } from "../infrastructure/TetWaterShaderFactory.js";

/** Pooled ripple rings, foam splash crowns, and sunlit water spray droplets for leaping fish. */
export class FishLeapVfxPool {
  /** Pre-allocates recycled rings, crown rings, and spray droplet meshes attached to scene. */
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = "fish-leap-splash-vfx";
    scene?.add(this.group);
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    this.rings = Array.from({ length: 16 }, (_, i) => {
      const mat = new THREE.ShaderMaterial({
        uniforms: { uProgress: { value: 0 }, uSeed: { value: i * 2.17 }, uStrength: { value: 0.4 } },
        vertexShader: RIPPLE_RING_VERT, fragmentShader: RIPPLE_RING_FRAG, transparent: true, depthWrite: false,
      });
      const mesh = new THREE.Mesh(quadGeo, mat);
      mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 4; mesh.visible = false; mesh.frustumCulled = false;
      this.group.add(mesh);
      return { mesh, mat, active: false, t: 0, dur: 1.4, minR: 0.16, maxR: 1.0 };
    });
    const crownGeo = new THREE.RingGeometry(0.06, 0.22, 16);
    this.crowns = Array.from({ length: 8 }, () => {
      const mat = new THREE.MeshBasicMaterial({ color: 0xf4fcff, transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(crownGeo, mat);
      mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 5; mesh.visible = false; mesh.frustumCulled = false;
      this.group.add(mesh);
      return { mesh, mat, active: false, t: 0, dur: 0.34, scale: 1 };
    });
    const dropGeo = new THREE.SphereGeometry(0.025, 5, 4);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xeefbff, transparent: true, opacity: 0.85 });
    this.drops = Array.from({ length: 48 }, () => {
      const mesh = new THREE.Mesh(dropGeo, dropMat);
      mesh.renderOrder = 5; mesh.visible = false; mesh.frustumCulled = false;
      this.group.add(mesh);
      return { mesh, active: false, t: 0, dur: 0.55, vx: 0, vy: 0, vz: 0, surfY: 0.22 };
    });
  }

  /** Emits water ripples, splash foam crown, and upward spray plume at surface impact. */
  emitSplash(tag, x, surfY, z, intensity = 1.0) {
    TetWaterShaderFactory.pushRipple(this.scene, tag, x, z, 1.3 * intensity);
    for (let k = 0; k < 2; k++) {
      const r = this.rings.find((o) => !o.active); if (!r) break;
      r.active = true; r.t = -k * 0.12; r.dur = 1.25 + k * 0.35;
      r.minR = 0.14 + k * 0.08; r.maxR = (k === 0 ? 1.05 : 0.74) * intensity;
      r.mat.uniforms.uStrength.value = (k === 0 ? 0.36 : 0.24) * intensity;
      r.mat.uniforms.uSeed.value = Math.random() * 14;
      r.mesh.position.set(x, surfY + 0.015, z); r.mesh.scale.setScalar(r.minR); r.mesh.visible = false;
    }
    const c = this.crowns.find((o) => !o.active);
    if (c) {
      c.active = true; c.t = 0; c.scale = 0.85 + intensity * 0.55;
      c.mesh.position.set(x, surfY + 0.02, z); c.mesh.scale.setScalar(0.5);
      c.mat.opacity = 0.82; c.mesh.visible = true;
    }
    const count = Math.min(16, Math.round(9 * intensity));
    for (let i = 0; i < count; i++) {
      const d = this.drops.find((o) => !o.active); if (!d) break;
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.45, spd = (0.45 + Math.random() * 0.85) * intensity;
      d.active = true; d.t = 0; d.dur = 0.42 + Math.random() * 0.24; d.surfY = surfY;
      d.vx = Math.cos(a) * spd; d.vy = (1.35 + Math.random() * 1.35) * intensity; d.vz = Math.sin(a) * spd;
      d.mesh.position.set(x + Math.cos(a) * 0.08, surfY + 0.03, z + Math.sin(a) * 0.08);
      d.mesh.scale.setScalar(0.75 + Math.random() * 0.7); d.mesh.visible = true;
    }
  }

  /** Advances expanding splash rings, foam crowns, and ballistic water droplets. */
  update(dt) {
    for (const r of this.rings) {
      if (!r.active) continue;
      if ((r.t += dt) < 0) continue;
      if (r.t >= r.dur) { r.active = false; r.mesh.visible = false; continue; }
      const p = r.t / r.dur; r.mesh.visible = true;
      r.mat.uniforms.uProgress.value = p;
      r.mesh.scale.setScalar(r.minR + (r.maxR - r.minR) * (1 - (1 - p) ** 2));
    }
    for (const c of this.crowns) {
      if (!c.active) continue;
      if ((c.t += dt) >= c.dur) { c.active = false; c.mesh.visible = false; continue; }
      const p = c.t / c.dur;
      c.mesh.scale.setScalar(c.scale * (0.55 + p * 1.45));
      c.mat.opacity = 0.82 * (1 - p) ** 1.4;
    }
    for (const d of this.drops) {
      if (!d.active) continue;
      d.t += dt; d.vy -= 8.6 * dt;
      d.mesh.position.x += d.vx * dt; d.mesh.position.y += d.vy * dt; d.mesh.position.z += d.vz * dt;
      if (d.t >= d.dur || d.mesh.position.y < d.surfY - 0.02) { d.active = false; d.mesh.visible = false; }
    }
  }
}
