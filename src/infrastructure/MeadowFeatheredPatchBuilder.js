import * as THREE from "three";
import { MeadowBoundaryMask } from "./MeadowBoundaryMask.js";

/**
 * Builds smooth closed-spline meadows with an outward-feathered grass-blade ribbon border
 * so meadows blend organically into sandy soil without sharp polygon edges.
 */
export class MeadowFeatheredPatchBuilder {
  /** Creates a meadow group containing the inner tiled turf base and soft feathered border ribbon. */
  static createFeatheredMeadow(outlineXZ, yHeight, baseMat, borderMat) {
    const group = new THREE.Group();
    group.userData.noCollide = true;
    const pts = MeadowBoundaryMask.getClosedSpline(outlineXZ, 64);

    const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const inner = new THREE.Mesh(new THREE.ShapeGeometry(shape), baseMat);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = Math.min(yHeight, 0.022);
    inner.receiveShadow = true;
    group.add(inner);

    if (borderMat && borderMat.visible !== false) group.add(this.createBorderRibbon(pts, yHeight, borderMat));
    return group;
  }

  /** Builds a 64-segment closed ribbon around the spline perimeter tapering gently onto adjacent dirt. */
  static createBorderRibbon(pts, yHeight, borderMat) {
    const n = pts.length;
    const cx = pts.reduce((a, p) => a + p[0], 0) / n;
    const cz = pts.reduce((a, p) => a + p[1], 0) / n;
    const pos = [], uvs = [], idx = [];
    let cumDist = 0;

    for (let i = 0; i <= n; i += 1) {
      const k = i % n, prev = pts[(k - 1 + n) % n], cur = pts[k], next = pts[(k + 1) % n];
      if (i > 0) cumDist += Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
      let tx = next[0] - prev[0], tz = next[1] - prev[1];
      const tLen = Math.hypot(tx, tz) || 1;
      tx /= tLen; tz /= tLen;
      let nx = -tz, nz = tx;
      if (nx * (cur[0] - cx) + nz * (cur[1] - cz) < 0) { nx = -nx; nz = -nz; }
      const feather = 1.25 + 0.35 * Math.sin(k * 0.85) + 0.20 * Math.cos(k * 1.65);
      pos.push(
        cur[0] - nx * 0.25, yHeight + 0.002, cur[1] - nz * 0.25,
        cur[0] + nx * feather, yHeight - 0.006, cur[1] + nz * feather
      );
      uvs.push(cumDist * 0.35, 0, cumDist * 0.35, 1);
      if (i < n) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, borderMat);
    mesh.receiveShadow = true;
    mesh.renderOrder = 1;
    return mesh;
  }
}
