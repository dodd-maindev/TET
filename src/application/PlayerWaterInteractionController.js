import * as THREE from "three";
import { RIPPLE_RING_VERT, RIPPLE_RING_FRAG } from "../infrastructure/PondSwimVfxShaders.js";
import { WaterShoreFieldBuilder } from "../infrastructure/water/WaterShoreFieldBuilder.js";
import { TetWaterShaderFactory } from "../infrastructure/TetWaterShaderFactory.js";

/**
 * Generates live expanding ankle ripples, shader wave pulses, and tiny splash droplets
 * whenever the player wades or stands in shallow pond or river edge water.
 */
export class PlayerWaterInteractionController {
  /** Pre-allocates recycled expanding rings and droplet meshes attached to scene. */
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group(); this.group.name = "player-water-vfx";
    scene?.add(this.group);
    this._lastX = null; this._lastZ = null; this._walkDist = 0; this._cd = 0;
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    this.rings = Array.from({ length: 14 }, (_, i) => {
      const mat = new THREE.ShaderMaterial({ uniforms: { uProgress: { value: 0 }, uSeed: { value: i * 1.7 }, uStrength: { value: 0.3 } }, vertexShader: RIPPLE_RING_VERT, fragmentShader: RIPPLE_RING_FRAG, transparent: true, depthWrite: false });
      const mesh = new THREE.Mesh(quadGeo, mat); mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 4; mesh.visible = false; mesh.frustumCulled = false;
      this.group.add(mesh);
      return { mesh, mat, active: false, t: 0, dur: 1.35, minR: 0.24, maxR: 1.1 };
    });
    const dropGeo = new THREE.SphereGeometry(0.022, 5, 4);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xe6f9fc, transparent: true, opacity: 0.78 });
    this.drops = Array.from({ length: 18 }, () => {
      const mesh = new THREE.Mesh(dropGeo, dropMat); mesh.renderOrder = 5; mesh.visible = false; mesh.frustumCulled = false;
      this.group.add(mesh);
      return { mesh, active: false, t: 0, dur: 0.48, vx: 0, vy: 0, vz: 0, surfY: 0.22 };
    });
  }

  /** Spawns one ankle ripple ring and optionally splashes water droplets on step. */
  emitStep(tag, x, y, z, isMoving) {
    TetWaterShaderFactory.pushRipple(this.scene, tag, x, z, isMoving ? 1.05 : 0.45);
    const r = this.rings.find((o) => !o.active);
    if (r) {
      r.active = true; r.t = 0; r.dur = isMoving ? 1.3 : 1.7;
      r.minR = 0.24; r.maxR = isMoving ? 1.15 : 0.78;
      r.mat.uniforms.uStrength.value = isMoving ? 0.34 : 0.18;
      r.mat.uniforms.uSeed.value = Math.random() * 12;
      r.mesh.position.set(x, y + 0.014, z); r.mesh.scale.setScalar(r.minR); r.mesh.visible = true;
    }
    if (!isMoving) return;
    for (let k = 0; k < 4; k += 1) {
      const d = this.drops.find((o) => !o.active); if (!d) break;
      const a = Math.random() * Math.PI * 2, spd = 0.45 + Math.random() * 0.65;
      d.active = true; d.t = 0; d.dur = 0.36 + Math.random() * 0.16; d.surfY = y;
      d.vx = Math.cos(a) * spd; d.vy = 0.75 + Math.random() * 0.55; d.vz = Math.sin(a) * spd;
      d.mesh.position.set(x + Math.cos(a) * 0.14, y + 0.02, z + Math.sin(a) * 0.14);
      d.mesh.scale.setScalar(0.8 + Math.random() * 0.6); d.mesh.visible = true;
    }
  }

  /** Detects shallow wading in pond/river and advances active ankle rings & droplets. */
  update(dt, playerPose) {
    this._cd = Math.max(0, this._cd - dt);
    const bodies = this.scene?.userData?.waterBodies;
    if (playerPose && bodies) {
      const moved = this._lastX === null ? 0 : Math.hypot(playerPose.x - this._lastX, playerPose.z - this._lastZ);
      this._lastX = playerPose.x; this._lastZ = playerPose.z;
      for (const body of Object.values(bodies)) {
        if (playerPose.y > body.surfaceY + 0.06) continue;
        const { inside } = WaterShoreFieldBuilder.sample(body.shoreField, playerPose.x, playerPose.z);
        if (inside < 0.45) continue;
        if (moved > 0.015) {
          this._walkDist += moved;
          if (this._walkDist >= 0.36 && this._cd <= 0) {
            this._walkDist = 0; this._cd = 0.22;
            this.emitStep(body.tag, playerPose.x, body.surfaceY, playerPose.z, true);
          }
        } else if (this._cd <= 0) {
          this._cd = 1.5;
          this.emitStep(body.tag, playerPose.x, body.surfaceY, playerPose.z, false);
        }
        break;
      }
    }
    for (const r of this.rings) {
      if (!r.active) continue;
      if ((r.t += dt) >= r.dur) { r.active = false; r.mesh.visible = false; continue; }
      const p = r.t / r.dur; r.mat.uniforms.uProgress.value = p;
      r.mesh.scale.setScalar(r.minR + (r.maxR - r.minR) * (1 - (1 - p) ** 2));
    }
    for (const d of this.drops) {
      if (!d.active) continue;
      d.t += dt; d.vy -= 4.2 * dt;
      d.mesh.position.x += d.vx * dt; d.mesh.position.y += d.vy * dt; d.mesh.position.z += d.vz * dt;
      if (d.t >= d.dur || d.mesh.position.y < d.surfY) { d.active = false; d.mesh.visible = false; }
    }
  }
}
