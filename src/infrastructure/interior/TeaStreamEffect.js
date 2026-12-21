import { TABLE_HEIGHT } from "../../domain/TeaRoom.js";
import * as THREE from "three";
/**
 * Animates a dynamic parabolic tea stream from the teapot's spout tip to the target teacup's
 * rising meniscus surface, plus surface splash ripples and rising hot tea steam wisps.
 */
export class TeaStreamEffect {
  /** Creates the zero-GC parabolic tube mesh and scratch vectors. */
  constructor(parentGroup) {
    this.segs = 14; this.radial = 7;
    this.s = new THREE.Vector3(); this.e = new THREE.Vector3(); this.c = new THREE.Vector3();
    this.p0 = new THREE.Vector3(); this.p1 = new THREE.Vector3(); this.tan = new THREE.Vector3();
    this.side = new THREE.Vector3(); this.bi = new THREE.Vector3(); this.up = new THREE.Vector3(0, 0, 1);
    this.positions = new Float32Array((this.segs + 1) * this.radial * 3);
    const idx = [];
    for (let i = 0; i < this.segs; i++) for (let j = 0; j < this.radial; j++) {
      const a = i * this.radial + j, b = i * this.radial + ((j + 1) % this.radial), c = (i + 1) * this.radial + j, d = (i + 1) * this.radial + ((j + 1) % this.radial);
      idx.push(a, c, b, b, c, d);
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setIndex(idx);
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xc2a442, roughness: 0.05, metalness: 0.02, clearcoat: 1.0, clearcoatRoughness: 0.04, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(this.geometry, mat); this.mesh.visible = false; this.mesh.frustumCulled = false; parentGroup.add(this.mesh);
  }
  /** Creates a soft blurred radial puff texture for rising hot tea steam sprites. */
  static createSteamTexture() {
    const c = document.createElement("canvas"); c.width = 64; c.height = 64;
    const ctx = c.getContext("2d"), g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255, 252, 244, 0.42)");
    g.addColorStop(0.5, "rgba(255, 250, 240, 0.16)");
    g.addColorStop(1, "rgba(255, 250, 240, 0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  /** Evaluates a point along the quadratic Bezier stream curve into outVec. */
  evalCurve(t, out) {
    const omt = 1 - t;
    return out.set(
      omt * omt * this.s.x + 2 * omt * t * this.c.x + t * t * this.e.x,
      omt * omt * this.s.y + 2 * omt * t * this.c.y + t * t * this.e.y,
      omt * omt * this.s.z + 2 * omt * t * this.c.z + t * t * this.e.z
    );
  }
  /** Updates the parabolic tea arc vertices from spout tip down to the active cup's tea surface. */
  updateStream(spoutTip, cup, timeSec) {
    if (!cup) { this.mesh.visible = false; return; }
    this.mesh.visible = true;
    spoutTip.getWorldPosition(this.s);
    this.e.set(cup.x, TABLE_HEIGHT + 0.024 + cup.fill * 0.044, cup.z);
    this.drawArc(timeSec, .0052);
  }
  drawArc(timeSec, radius) {
    this.c.set(
      THREE.MathUtils.lerp(this.s.x, this.e.x, 0.78),
      Math.max(this.s.y + 0.008, THREE.MathUtils.lerp(this.s.y, this.e.y, 0.18)),
      THREE.MathUtils.lerp(this.s.z, this.e.z, 0.78)
    );
    const pos = this.positions;
    for (let i = 0; i <= this.segs; i++) {
      const t = i / this.segs;
      this.evalCurve(t, this.p0); this.evalCurve(t + 0.01, this.p1);
      this.tan.subVectors(this.p1, this.p0).normalize();
      this.side.crossVectors(this.tan, this.up);
      if (this.side.lengthSq() < 0.001) this.side.set(1, 0, 0);
      this.side.normalize(); this.bi.crossVectors(this.tan, this.side).normalize();
      const r = radius * (1 - t * 0.34) * (1 + Math.sin(timeSec * 22 - t * 14) * 0.12);
      for (let j = 0; j < this.radial; j++) {
        const ang = (j / this.radial) * Math.PI * 2, cs = Math.cos(ang) * r, sn = Math.sin(ang) * r;
        const k = (i * this.radial + j) * 3;
        pos[k] = this.p0.x + this.side.x * cs + this.bi.x * sn;
        pos[k + 1] = this.p0.y + this.side.y * cs + this.bi.y * sn;
        pos[k + 2] = this.p0.z + this.side.z * cs + this.bi.z * sn;
      }
    }
    this.geometry.attributes.position.needsUpdate = true; this.geometry.computeVertexNormals();
  }
  /** Animates surface ripples on the actively pouring cup and rising hot steam wisps on filled cups. */
  updateCupEffects(cups, activeCup, timeSec) {
    for (const c of cups) {
      c.ripple.visible = c === activeCup && c.fill > 0.05;
      if (c.ripple.visible) {
        const ph = (timeSec * 2.6) % 1;
        c.ripple.scale.setScalar(0.35 + ph * ((0.024 + c.fill * 0.012) / 0.032));
        c.ripple.position.y = TABLE_HEIGHT + 0.026 + c.fill * 0.044; c.ripple.material.opacity = (1 - ph) * 0.55;
      }
      for (let i = 0; i < c.steams.length; i++) {
        const st = c.steams[i]; st.visible = c.fill > 0.35;
        if (!st.visible) continue;
        const p = (timeSec * 0.32 + i * 0.33 + c.x * 2) % 1, sc = 0.04 + p * 0.055;
        st.position.set(c.x + Math.sin(timeSec * 1.4 + i * 2) * 0.012, TABLE_HEIGHT + 0.08 + p * 0.14, c.z + Math.cos(timeSec * 1.1 + i) * 0.01);
        st.scale.set(sc, sc, 1); st.material.opacity = Math.sin(p * Math.PI) * 0.34 * Math.min(1, (c.fill - 0.35) / 0.45);
      }
    }
  }
}
