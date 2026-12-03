import * as THREE from "three";

/**
 * Generates smooth curved ribbon road meshes and organic ground patches from 2D/3D splines.
 */
export class CurvedPathBuilder {
  /**
   * Builds a flat curved ribbon geometry following a CatmullRomCurve3 with clean UVs.
   * @param {Array<[number, number]>} controlPointsXZ
   * @param {number} width
   * @param {number} yOffset
   * @param {THREE.Material} material
   * @param {number} segments
   * @returns {THREE.Mesh}
   */
  static createCurvedRoad(controlPointsXZ, width, yOffset, material, segments = 48) {
    const curvePoints = controlPointsXZ.map(([x, z]) => new THREE.Vector3(x, yOffset, z));
    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const points = curve.getPoints(segments);

    const positions = [];
    const uvs = [];
    const indices = [];
    const halfW = width / 2;
    let totalLen = 0;

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const tangent = curve.getTangent(i / segments).normalize();
      const perp = new THREE.Vector3(-tangent.z, 0, tangent.x);

      if (i > 0) totalLen += p.distanceTo(points[i - 1]);
      const left = p.clone().addScaledVector(perp, halfW);
      const right = p.clone().addScaledVector(perp, -halfW);

      positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
      uvs.push(0, totalLen * 0.25, 1, totalLen * 0.25);

      if (i < points.length - 1) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Builds an organic closed spline shape (for ponds, rivers, or grass lawns).
   * @param {Array<[number, number]>} outlineXZ
   * @param {number} yHeight
   * @param {THREE.Material} material
   * @returns {THREE.Mesh}
   */
  static createOrganicPatch(outlineXZ, yHeight, material) {
    const pts = outlineXZ.map(([x, z]) => new THREE.Vector2(x, -z));
    const spline = new THREE.SplineCurve(pts);
    const shape = new THREE.Shape(spline.getPoints(48));
    const geometry = new THREE.ShapeGeometry(shape);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = yHeight;
    mesh.receiveShadow = true;
    return mesh;
  }
}
