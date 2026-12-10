import * as THREE from "three";

/** Generates smooth curved ribbon lane meshes with soft end-cap fades and organic ground patches. */
export class CurvedPathBuilder {
  /** Builds a flat curved ribbon geometry following a CatmullRomCurve3 with upward normals and fade UVs. */
  static createCurvedRoad(controlPointsXZ, width, yOffset, material, segments = 48, fadeOptions = null) {
    const curve = new THREE.CatmullRomCurve3(controlPointsXZ.map(([x, z]) => new THREE.Vector3(x, yOffset, z)));
    const points = curve.getPoints(segments), positions = [], uvs = [], indices = [], halfW = width / 2;
    const cumDist = [0];
    for (let i = 1; i < points.length; i += 1) cumDist.push(cumDist[i - 1] + points[i].distanceTo(points[i - 1]));
    const totalLen = cumDist[cumDist.length - 1] || 1;

    for (let i = 0; i < points.length; i += 1) {
      const p = points[i], tangent = curve.getTangent(i / segments).normalize(), perp = new THREE.Vector3(-tangent.z, 0, tangent.x);
      const left = p.clone().addScaledVector(perp, halfW), right = p.clone().addScaledVector(perp, -halfW);
      let endFade = 1.0;
      if (fadeOptions?.fadeStart && cumDist[i] < 1.6) endFade = Math.min(endFade, cumDist[i] / 1.6);
      if (fadeOptions?.fadeEnd && totalLen - cumDist[i] < 1.8) endFade = Math.min(endFade, (totalLen - cumDist[i]) / 1.8);
      positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
      uvs.push(0, endFade, 1, endFade);
      if (i < points.length - 1) {
        const b = i * 2;
        indices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true; mesh.renderOrder = 2; mesh.userData.noCollide = true; mesh.userData.noBatch = true;
    return mesh;
  }

  /** Builds a single seamless curved road ribbon (compatibility helper). */
  static createCurbedRoad(controlPointsXZ, width, yOffset, roadMat, _curbMat = null, segments = 48) {
    return this.createCurvedRoad(controlPointsXZ, width, yOffset, roadMat, segments);
  }

  /** Builds an organic closed spline shape (for ponds, rivers, or grass lawns). */
  static createOrganicPatch(outlineXZ, yHeight, material) {
    const pts = outlineXZ.map(([x, z]) => new THREE.Vector2(x, -z));
    const shape = new THREE.Shape(new THREE.SplineCurve(pts).getPoints(48));
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), material);
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = yHeight; mesh.receiveShadow = true;
    return mesh;
  }
}
