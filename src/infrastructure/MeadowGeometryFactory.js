import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Builds sleek low-poly upward-normal BufferGeometries for overlapping grass tufts and wildflowers.
 */
export class MeadowGeometryFactory {
  /** Merges 9 sleek arching blades with ground-matched upward normals into one lush tuft. */
  static createTurfGeometry() {
    const blades = [], mtx = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), scl = new THREE.Vector3(), eul = new THREE.Euler();
    const pts = [-0.036, 0, 0, 0.036, 0, 0, -0.020, 0.175, 0.030, 0.020, 0.175, 0.030, 0, 0.35, 0.11];
    const up = [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0];
    for (let i = 0; i < 9; i += 1) {
      const inner = i < 3, nRing = inner ? 3 : 6, k = inner ? i : i - 3;
      const a = (k / nRing) * Math.PI * 2 + (inner ? 0.35 : (i % 2) * 0.24);
      const r = inner ? 0.04 + k * 0.028 : 0.16 + (k % 3) * 0.048;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(up, 3));
      g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
      mtx.compose(pos.set(Math.cos(a) * r, 0, Math.sin(a) * r), q.setFromEuler(eul.set(inner ? 0.18 : 0.28 + (k % 3) * 0.08, a, 0)), scl.set(1, inner ? 0.86 + (k % 2) * 0.24 : 0.64 + (k % 3) * 0.20, 1));
      g.applyMatrix4(mtx); blades.push(g);
    }
    const merged = mergeGeometries(blades, false);
    blades.forEach((b) => b.dispose());
    const nArr = new Float32Array(merged.attributes.position.count * 3);
    for (let k = 1; k < nArr.length; k += 3) nArr[k] = 1;
    merged.setAttribute("normal", new THREE.Float32BufferAttribute(nArr, 3));
    merged.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 120);
    return merged;
  }

  /** Builds a slender curved stem + 3-petal tiny wildflower head with upward normals. */
  static createFlowerGeometry() {
    const pos = [-0.014, 0, 0, 0.014, 0, 0, -0.009, 0.23, 0.015, 0.009, 0.23, 0.015, 0, 0.44, 0.04];
    const idx = [0, 1, 2, 2, 1, 3, 2, 3, 4];
    for (let p = 0; p < 3; p += 1) {
      const a = (p / 3) * Math.PI * 2, b = 5 + p * 3;
      pos.push(0, 0.43, 0.04, Math.cos(a - 0.35) * 0.062, 0.49, 0.04 + Math.sin(a - 0.35) * 0.062, Math.cos(a + 0.35) * 0.062, 0.49, 0.04 + Math.sin(a + 0.35) * 0.062);
      idx.push(b, b + 1, b + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const nArr = new Float32Array(pos.length);
    for (let k = 1; k < nArr.length; k += 3) nArr[k] = 1;
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nArr, 3));
    g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 120);
    return g;
  }
}
