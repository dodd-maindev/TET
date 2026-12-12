import * as THREE from "three";

/**
 * Builds a feathered damp-earth band hugging a water outline so grass fades into wet mud
 * and then into the water, instead of a hard oval edge cut into the lawn.
 */
export class WaterShorelineBandBuilder {
  /** Creates the shoreline band mesh in world space from a smoothed world polygon. */
  static create(polygon, { y = 0.045, inner = 0.35, outer = 1.0, color = 0x433826 } = {}) {
    const n = polygon.length, sign = this.signedArea(polygon) > 0 ? 1 : -1;
    const positions = [], colors = [], indices = [], base = new THREE.Color(color);
    for (let i = 0; i < n; i += 1) {
      const [px, pz] = polygon[(i - 1 + n) % n], [cx, cz] = polygon[i], [nx, nz] = polygon[(i + 1) % n];
      let tx = nx - px, tz = nz - pz;
      const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
      const ox = tz * sign, oz = -tx * sign;
      const wobble = 1 + Math.sin(i * 1.9) * 0.22 + Math.cos(i * 0.7) * 0.18;
      positions.push(cx - ox * inner, y, cz - oz * inner, cx, y, cz, cx + ox * outer * wobble, y, cz + oz * outer * wobble);
      const wet = base.clone().multiplyScalar(0.8), dry = new THREE.Color(0x4b5a2e);
      colors.push(wet.r, wet.g, wet.b, 0.85, base.r, base.g, base.b, 0.55, dry.r, dry.g, dry.b, 0.0);
      const a = i * 3, b = ((i + 1) % n) * 3;
      indices.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 4));
    geo.setIndex(indices); geo.computeVertexNormals();
    const up = geo.attributes.normal;
    for (let i = 0; i < up.count; i += 1) up.setXYZ(i, 0, 1, 0);
    const mat = new THREE.MeshLambertMaterial({
      vertexColors: true, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true; mesh.renderOrder = 1;
    mesh.userData.noCollide = true; mesh.userData.noBatch = true; mesh.userData.noCastShadow = true;
    return mesh;
  }

  /** Signed polygon area in XZ (positive = counter-clockwise when viewed from +Y down -Z). */
  static signedArea(poly) {
    let a = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
    return a * 0.5;
  }
}
