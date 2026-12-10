import * as THREE from "three";

/**
 * Generates painterly foliage textures, smooth curved branches, rounded tufts, and bamboo leaf cards.
 */
export class OrganicTreeHelper {
  static _foliageCache = new Map();

  /** Creates a cached painterly leaf-dapple CanvasTexture for foliage surfaces. */
  static createFoliageTexture(baseHex, highlightHex, shadowHex) {
    const key = `${baseHex}:${highlightHex}:${shadowHex}`;
    if (this._foliageCache.has(key)) return this._foliageCache.get(key);
    if (typeof document === "undefined") {
      const t = new THREE.DataTexture(new Uint8Array([90, 146, 64, 255]), 1, 1); t.needsUpdate = true;
      this._foliageCache.set(key, t); return t;
    }
    const canvas = document.createElement("canvas");
    canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 220; i += 1) {
      ctx.fillStyle = i % 3 === 0 ? highlightHex : shadowHex;
      ctx.beginPath();
      ctx.ellipse(Math.random() * 128, Math.random() * 128, 3 + Math.random() * 5, 2 + Math.random() * 3, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    this._foliageCache.set(key, texture);
    return texture;
  }

  /** Builds a tapered curved branch tube along 3D control points. */
  static createCurvedBranch(points, radiusBottom, radiusTop, material) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const geo = new THREE.TubeGeometry(curve, 10, radiusBottom, 7, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const t = Math.min(1, Math.floor(i / 8) / 10);
      const center = curve.getPointAt(t), scale = 1 - t * (1 - radiusTop / Math.max(0.001, radiusBottom));
      pos.setXYZ(i, center.x + (pos.getX(i) - center.x) * scale, center.y + (pos.getY(i) - center.y) * scale, center.z + (pos.getZ(i) - center.z) * scale);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    return mesh;
  }

  /** Creates a soft rounded organic foliage cluster with upward-biased spherical normals. */
  static createCanopyTuft(radius, material) {
    const geo = new THREE.SphereGeometry(radius, 9, 7);
    const pos = geo.attributes.position, nrm = geo.attributes.normal;
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i), vy = pos.getY(i) * 0.78, vz = pos.getZ(i);
      const bump = 0.88 + 0.18 * Math.sin(vx * 5.3 + vy * 4.1 + vz * 5.7);
      pos.setXYZ(i, vx * bump, vy * bump, vz * bump);
      const nx = vx, ny = vy + radius * 0.45, nz = vz, nl = Math.hypot(nx, ny, nz) || 1;
      nrm.setXYZ(i, nx / nl, ny / nl, nz / nl);
    }
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  /** Creates a delicate alpha-cutout painted bamboo leaf spray texture. */
  static createBambooLeafTexture() {
    if (this._bambooLeafTex) return this._bambooLeafTex;
    if (typeof document === "undefined") return new THREE.DataTexture(new Uint8Array([77, 140, 70, 255]), 1, 1);
    const canvas = document.createElement("canvas");
    canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const blades = [
      [64, 60, -0.75, 48, 8], [64, 58, -0.35, 54, 9], [64, 56, 0.05, 56, 9],
      [64, 58, 0.45, 52, 8], [64, 62, 0.85, 44, 7], [64, 76, -0.55, 40, 7], [64, 76, 0.6, 40, 7],
    ];
    for (const [x, y, ang, len, wid] of blades) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = ang > 0 ? "#4d8c46" : "#3a7334";
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.45, -wid, len, 4);
      ctx.quadraticCurveTo(len * 0.45, wid * 0.6, 0, 0); ctx.fill(); ctx.restore();
    }
    this._bambooLeafTex = new THREE.CanvasTexture(canvas);
    this._bambooLeafTex.colorSpace = THREE.SRGBColorSpace;
    return this._bambooLeafTex;
  }
}
