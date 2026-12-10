import * as THREE from "three";

/**
 * Generates painterly foliage and bark textures plus curved branching trunks for natural trees.
 */
export class OrganicTreeHelper {
  static _foliageCache = new Map();

  /** Creates a cached painterly leaf-dapple CanvasTexture to eliminate smooth plastic shading. */
  static createFoliageTexture(baseHex, highlightHex, shadowHex) {
    const key = `${baseHex}:${highlightHex}:${shadowHex}`;
    if (this._foliageCache.has(key)) return this._foliageCache.get(key);
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 3 === 0 ? highlightHex : shadowHex;
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * 128, Math.random() * 128,
        3 + Math.random() * 5, 2 + Math.random() * 3,
        Math.random() * Math.PI, 0, Math.PI * 2
      );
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
    for (let i = 0; i < pos.count; i++) {
      const ringIndex = Math.floor(i / 8);
      const t = ringIndex / 10;
      const center = curve.getPointAt(Math.min(1, t));
      const scale = 1 - t * (1 - radiusTop / radiusBottom);
      pos.setXYZ(
        i,
        center.x + (pos.getX(i) - center.x) * scale,
        center.y + (pos.getY(i) - center.y) * scale,
        center.z + (pos.getZ(i) - center.z) * scale
      );
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    return mesh;
  }

  /** Creates a non-plastic organic foliage cluster from jittered overlapping sub-tufts. */
  static createCanopyTuft(radius, material) {
    const geo = new THREE.IcosahedronGeometry(radius, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
      const noise = 0.84 + 0.32 * Math.sin(v.x * 7.3 + v.y * 5.1 + v.z * 6.7);
      v.multiplyScalar(noise);
      pos.setXYZ(i, v.x, v.y * 0.78, v.z);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /** Creates a delicate alpha-cutout painted bamboo leaf spray texture. */
  static createBambooLeafTexture() {
    if (this._bambooLeafTex) return this._bambooLeafTex;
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
