import * as THREE from "three";
import { FIREWORK_STREAK_VERTEX, FIREWORK_STREAK_FRAGMENT } from "./FireworkStreakShader.js";

/**
 * Single-draw-call GPU pyrotechnic ring-buffer particle pool with 1 pre-allocated sky flash PointLight.
 * Created once during scene initialization (light intensity=0) so gameplay bursts cause 0 shader freezes.
 */
export class FireworkStreakParticleSystem {
  /** Allocates ring-buffer InstancedBufferGeometry, shader uniforms, and pooled sky flash PointLight. */
  constructor(scene, isMobile = false) {
    this.maxCount = isMobile ? 4800 : 12000;
    this.densityScale = isMobile ? 0.62 : 1.0;
    this.cursor = 0; this.time = 0; this.dirty = false; this._activeUntil = 0;

    const geo = new THREE.InstancedBufferGeometry();
    const base = new THREE.PlaneGeometry(1, 1, 1, 5);
    geo.index = base.index;
    geo.attributes.position = base.attributes.position;
    geo.attributes.uv = base.attributes.uv;

    const alloc = (stride) => new THREE.InstancedBufferAttribute(new Float32Array(this.maxCount * stride), stride);
    this.attrs = {
      aStartPos: alloc(3), aVel: alloc(3), aColorCore: alloc(3),
      aColorTail: alloc(3), aParams: alloc(4), aStyle: alloc(4),
    };
    for (const [k, attr] of Object.entries(this.attrs)) {
      attr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(k, attr);
    }
    geo.instanceCount = this.maxCount;

    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uAspect: { value: 1.77 } },
      vertexShader: FIREWORK_STREAK_VERTEX,
      fragmentShader: FIREWORK_STREAK_FRAGMENT,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false; this.mesh.visible = false;
    this.mesh.renderOrder = 16;
    this.mesh.userData.noBatch = true;
    scene.add(this.mesh);

    this.flashLight = new THREE.PointLight(0xffddaa, 0, 85, 1.35);
    this.flashLight.position.set(0, 24, 0);
    scene.add(this.flashLight);
  }

  /** Appends one pyrotechnic particle/streak/smoke-flash writing pure sRGB hues to avoid linear darkening. */
  spawn(pos, vel, coreHex, tailHex, life, drag, gravity, size, stretch, strobeFreq = 0, kind = 0, delay = 0) {
    const idx = this.cursor;
    this.cursor = (this.cursor + 1) % this.maxCount;
    this.dirty = true;
    this._activeUntil = Math.max(this._activeUntil, this.time + delay + life + 0.5);
    this.mesh.visible = true;
    const i3 = idx * 3, i4 = idx * 4, { aStartPos, aVel, aColorCore, aColorTail, aParams, aStyle } = this.attrs;
    aStartPos.array[i3] = pos.x; aStartPos.array[i3 + 1] = pos.y; aStartPos.array[i3 + 2] = pos.z;
    aVel.array[i3] = vel.x; aVel.array[i3 + 1] = vel.y; aVel.array[i3 + 2] = vel.z;
    aColorCore.array[i3] = ((coreHex >> 16) & 255) / 255; aColorCore.array[i3 + 1] = ((coreHex >> 8) & 255) / 255; aColorCore.array[i3 + 2] = (coreHex & 255) / 255;
    aColorTail.array[i3] = ((tailHex >> 16) & 255) / 255; aColorTail.array[i3 + 1] = ((tailHex >> 8) & 255) / 255; aColorTail.array[i3 + 2] = (tailHex & 255) / 255;
    aParams.array[i4] = this.time + delay; aParams.array[i4 + 1] = life; aParams.array[i4 + 2] = drag; aParams.array[i4 + 3] = gravity;
    aStyle.array[i4] = size; aStyle.array[i4 + 1] = stretch; aStyle.array[i4 + 2] = strobeFreq; aStyle.array[i4 + 3] = kind;
  }

  /** Pulses the pre-allocated sky PointLight when an aerial shell bursts (zero runtime light alloc). */
  pulseFlash(pos, colorHex, intensity = 28) {
    this.flashLight.position.set(pos.x, Math.max(2.0, pos.y), pos.z);
    this.flashLight.color.setHex(colorHex);
    this.flashLight.intensity = Math.max(this.flashLight.intensity, intensity);
  }

  /** Advances simulation time, updates camera aspect, uploads dirty GPU attributes, and decays flash. */
  update(dt, camera = null) {
    this.time += dt;
    this.mesh.visible = this.time < this._activeUntil;
    this.material.uniforms.uTime.value = this.time;
    if (camera?.aspect) this.material.uniforms.uAspect.value = camera.aspect;
    if (this.dirty) {
      this.dirty = false;
      for (const attr of Object.values(this.attrs)) attr.needsUpdate = true;
    }
    if (this.flashLight.intensity > 0.05) this.flashLight.intensity *= Math.exp(-dt * 6.5);
    else this.flashLight.intensity = 0;
  }
}
