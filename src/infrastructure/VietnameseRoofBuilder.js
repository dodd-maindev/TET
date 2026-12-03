import * as THREE from "three";

/**
 * Generates authentic concave curved Vietnamese terracotta roofs with upturned eaves.
 */
export class VietnameseRoofBuilder {
  /**
   * Builds a concave curved gable/hipped roof mesh with upturned corner eaves (dau dao).
   * @param {number} width
   * @param {number} depth
   * @param {number} height
   * @param {THREE.Material} roofMaterial
   * @param {THREE.Material} ridgeMaterial
   * @returns {THREE.Group}
   */
  static createConcaveRoof(width, depth, height, roofMaterial, ridgeMaterial) {
    const group = new THREE.Group();
    const segX = 16;
    const segZ = 12;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const halfW = width / 2;
    const halfD = depth / 2;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const nx = Math.abs(x) / halfW;
      const nz = Math.abs(z) / halfD;

      // Hip slope along X at ends + concave catenary slope along Z
      const ridgeProfile = Math.max(0, 1 - Math.max(0, nx - 0.65) / 0.35);
      const zCurve = Math.pow(1 - nz, 1.55);
      let y = height * zCurve * (0.25 + 0.75 * ridgeProfile);

      // Subtle upturned eaves at corners (dau dao)
      const cornerFactor = Math.pow(nx * nz, 3);
      y += cornerFactor * height * 0.28;
      pos.setY(i, y);
    }

    geo.computeVertexNormals();
    const roofMesh = new THREE.Mesh(geo, roofMaterial);
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    group.add(roofMesh);

    const ridgeLen = width * 0.68;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(ridgeLen, 0.22, 0.24), ridgeMaterial);
    ridge.position.y = height + 0.06;
    group.add(ridge);

    for (const side of [-1, 1]) {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), ridgeMaterial);
      finial.position.set(side * (ridgeLen / 2 + 0.08), height + 0.2, 0);
      finial.rotation.z = -side * 0.55;
      group.add(finial);
    }

    return group;
  }
}
