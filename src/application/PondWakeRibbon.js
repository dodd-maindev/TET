import * as THREE from "three";
import { WAKE_RIBBON_VERT, WAKE_RIBBON_FRAG } from "../infrastructure/PondSwimVfxShaders.js";

const MAX_NODES = 20;

/**
 * Renders a soft, real-path curved translucent water ribbon trailing behind a single
 * swimming Koi or Frog without straight lines, triangle fans, or sharp edges.
 */
export class PondWakeRibbon {
  /** Allocates dynamic vertex buffers and shader material for a 20-node wake strip. */
  constructor({ parent, widthScale = 1.0, seed = 1.0, y = 0.228 } = {}) {
    this.widthScale = widthScale; this.y = y;
    this.nodes = []; this.sampleTimer = 0;
    this.posArr = new Float32Array(MAX_NODES * 2 * 3);
    this.uvArr = new Float32Array(MAX_NODES * 2 * 2);
    this.fadeArr = new Float32Array(MAX_NODES * 2);
    const idx = [];
    for (let i = 0; i < MAX_NODES - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.posArr, 3));
    this.geo.setAttribute("uv", new THREE.BufferAttribute(this.uvArr, 2));
    this.geo.setAttribute("aFade", new THREE.BufferAttribute(this.fadeArr, 1));
    this.geo.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uSeed: { value: seed } },
      vertexShader: WAKE_RIBBON_VERT, fragmentShader: WAKE_RIBBON_FRAG,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.mesh.visible = false;
    parent?.add(this.mesh);
  }

  /** Appends real tail coordinates when actively swimming and updates the curved ribbon mesh. */
  update(dt, isActive, tailX, tailZ, elapsed) {
    this.mat.uniforms.uTime.value = elapsed;
    this.sampleTimer += dt;
    for (const n of this.nodes) n.age += dt;
    while (this.nodes.length > 0 && this.nodes[this.nodes.length - 1].age >= 1.95) this.nodes.pop();

    if (isActive) {
      if (this.nodes.length === 0) {
        this.nodes.unshift({ x: tailX, z: tailZ, age: 0 });
      } else {
        const d = Math.hypot(tailX - this.nodes[0].x, tailZ - this.nodes[0].z);
        if (this.sampleTimer >= 0.065 || d >= 0.08) {
          this.sampleTimer = 0;
          this.nodes.unshift({ x: tailX, z: tailZ, age: 0 });
          if (this.nodes.length > MAX_NODES) this.nodes.pop();
        } else {
          this.nodes[0].x = tailX; this.nodes[0].z = tailZ; this.nodes[0].age = 0;
        }
      }
    }

    const nCount = this.nodes.length;
    if (nCount < 2) { this.mesh.visible = false; return; }
    this.mesh.visible = true;

    for (let i = 0; i < MAX_NODES; i++) {
      const k = Math.min(i, nCount - 1), cur = this.nodes[k];
      const prev = this.nodes[Math.max(0, k - 1)], next = this.nodes[Math.min(nCount - 1, k + 1)];
      let tx = prev.x - next.x, tz = prev.z - next.z;
      const tLen = Math.hypot(tx, tz) || 1; tx /= tLen; tz /= tLen;
      const nx = -tz, nz = tx, u = k / Math.max(1, nCount - 1);
      const halfW = (0.11 + Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5) * 0.24 + u * 0.11) * this.widthScale;
      const fade = i < nCount ? Math.max(0, 1 - cur.age / 1.95) : 0;
      const v0 = i * 6, v1 = v0 + 3, u0 = i * 4, u1 = u0 + 2;
      this.posArr[v0] = cur.x - nx * halfW; this.posArr[v0 + 1] = this.y; this.posArr[v0 + 2] = cur.z - nz * halfW;
      this.posArr[v1] = cur.x + nx * halfW; this.posArr[v1 + 1] = this.y; this.posArr[v1 + 2] = cur.z + nz * halfW;
      this.uvArr[u0] = u; this.uvArr[u0 + 1] = 0; this.uvArr[u1] = u; this.uvArr[u1 + 1] = 1;
      this.fadeArr[i * 2] = fade; this.fadeArr[i * 2 + 1] = fade;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.uv.needsUpdate = true;
    this.geo.attributes.aFade.needsUpdate = true;
  }
}
