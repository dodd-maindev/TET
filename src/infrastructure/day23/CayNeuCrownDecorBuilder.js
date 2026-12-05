import * as THREE from "three";

const ELEMENT_COLORS = [0xdc2626, 0xfacc15, 0x16a34a, 0xf8fafc, 0x2563eb];

/**
 * Builds authentic sculpted upper crown details for the Tet Cay Neu:
 * an arching multi-tier fresh green bamboo leaf crown and Five-Element silk pennants.
 */
export class CayNeuCrownDecorBuilder {
  /** Creates a multi-tiered natural arching bamboo leaf crown (non-boxy organic twigs & blades). */
  static createNaturalLeafCrown() {
    const crown = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.7 });
    const leafMats = [0x15803d, 0x16a34a, 0x22c55e].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.58, side: THREE.DoubleSide }));
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.quadraticCurveTo(0.055, 0.24, 0, 0.54); sh.quadraticCurveTo(-0.055, 0.24, 0, 0);
    const bladeGeo = new THREE.ShapeGeometry(sh);

    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + (i % 2) * 0.22;
      const twig = new THREE.Group();
      twig.position.set(0, -0.05 + (i % 3) * 0.10, 0);
      twig.rotation.set(0.42 + (i % 2) * 0.16, a, 0);
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.42, 6), stemMat);
      branch.position.y = 0.21; twig.add(branch);
      for (let j = 0; j < 3; j += 1) {
        const leaf = new THREE.Mesh(bladeGeo, leafMats[(i + j) % 3]);
        leaf.position.set((j - 1) * 0.04, 0.22 + j * 0.08, 0);
        leaf.rotation.set(0.55 + j * 0.14, (j - 1) * 0.55, (j - 1) * 0.25);
        twig.add(leaf);
      }
      crown.add(twig);
    }
    const topShoot = new THREE.Mesh(bladeGeo, leafMats[1]);
    topShoot.position.y = 0.14; topShoot.scale.set(1.1, 1.15, 1); crown.add(topShoot);
    return crown;
  }

  /** Creates a Five-Element triangular silk flag bar (Co Ngu Hanh) for the upper Cay Neu pole. */
  static createFiveElementFlags() {
    const g = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.3 });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.58, 8), gold);
    bar.rotation.z = Math.PI / 2; g.add(bar);

    const fShape = new THREE.Shape();
    fShape.moveTo(-0.045, 0); fShape.lineTo(0.045, 0); fShape.lineTo(0, -0.24); fShape.closePath();
    const fGeo = new THREE.ShapeGeometry(fShape);
    const pennants = ELEMENT_COLORS.map((col, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.52, side: THREE.DoubleSide });
      const p = new THREE.Mesh(fGeo, mat);
      p.position.set(-0.22 + i * 0.11, -0.01, 0);
      g.add(p);
      return p;
    });
    g.userData.pennants = pennants;
    return g;
  }
}
