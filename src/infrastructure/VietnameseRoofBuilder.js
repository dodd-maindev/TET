import * as THREE from "three";

const SOFFIT_MAT = new THREE.MeshStandardMaterial({ color: 0x3d2111, roughness: 0.90 });

/**
 * Generates authentic 4-slope concave Vietnamese terracotta roofs with sealed timber soffits,
 * ridge end-caps, and upturned dao mai corner eave ornaments.
 */
export class VietnameseRoofBuilder {
  /** Builds a level-eave 4-slope concave hipped roof mesh with ridge beam, finials, and upturned corners. */
  static createConcaveRoof(width, depth, height, roofMaterial, ridgeMaterial) {
    const group = new THREE.Group(), segX = 16, segZ = 12;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position, halfW = width / 2, halfD = depth / 2;
    const ridgeRatio = Math.max(0.08, Math.min(0.62, (width - depth * 0.85) / Math.max(0.1, width)));
    const hipSpan = Math.max(0.1, 1 - ridgeRatio);

    for (let i = 0; i < pos.count; i += 1) {
      const nx = Math.abs(pos.getX(i)) / halfW, nz = Math.abs(pos.getZ(i)) / halfD;
      const hipX = Math.max(0, (nx - ridgeRatio) / hipSpan);
      const t = Math.max(0, 1 - Math.max(nz, hipX));
      let y = height * Math.pow(t, 1.38);
      y += Math.pow(nx * nz, 6) * height * 0.06;
      pos.setY(i, y);
    }

    geo.computeVertexNormals();
    const roofMesh = new THREE.Mesh(geo, roofMaterial);
    roofMesh.castShadow = true; roofMesh.receiveShadow = false;
    group.add(roofMesh);

    const soffit = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, 0.14, depth * 0.92), SOFFIT_MAT);
    soffit.position.y = 0.05; group.add(soffit);

    const ridgeLen = Math.max(0.6, width * ridgeRatio + 0.35);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(ridgeLen, 0.22, 0.24), ridgeMaterial);
    ridge.position.y = height + 0.06; group.add(ridge);

    for (const side of [-1, 1]) {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), ridgeMaterial);
      finial.position.set(side * (ridgeLen / 2 + 0.08), height + 0.2, 0); finial.rotation.z = -side * 0.55;
      group.add(finial);
    }

    const eaveGeo = new THREE.ConeGeometry(0.11, 0.34, 5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const dao = new THREE.Mesh(eaveGeo, ridgeMaterial);
      dao.position.set(sx * (halfW - 0.04), height * 0.12 + 0.08, sz * (halfD - 0.04));
      dao.rotation.set(sz * 0.65, 0, -sx * 0.65);
      group.add(dao);
    }
    return group;
  }
}
