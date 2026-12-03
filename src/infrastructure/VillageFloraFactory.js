import * as THREE from "three";
import { OrganicTreeHelper } from "./OrganicTreeHelper.js";

/**
 * Generates painterly branching village trees, ancient Banyan trees, and realistic bamboo.
 */
export class VillageFloraFactory {
  /** Creates a natural branching village tree with textured matte foliage layers. */
  static createVillageTree(scale = 1) {
    const tree = new THREE.Group();
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x523622, roughness: 0.96 });
    const leafTex = OrganicTreeHelper.createFoliageTexture("#4c7c44", "#74a660", "#32592d");
    const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.94, metalness: 0.0 });
    tree.add(OrganicTreeHelper.createCurvedBranch([[0, 0, 0], [0.12, 1.3, -0.08], [-0.08, 2.5, 0.1]], 0.3, 0.14, barkMat));

    const tips = [[-1.3, 3.2, 0.6], [1.35, 3.3, -0.5], [0.2, 3.7, 1.1], [-0.4, 3.6, -1.1], [0, 4.1, 0]];
    for (const [x, y, z] of tips) {
      tree.add(OrganicTreeHelper.createCurvedBranch([[0, 2.2, 0], [x * 0.5, 2.8, z * 0.5], [x, y, z]], 0.12, 0.04, barkMat));
      const tuft = OrganicTreeHelper.createCanopyTuft(0.95 + Math.random() * 0.3, leafMat);
      tuft.position.set(x, y + 0.15, z);
      tree.add(tuft);
    }
    tree.scale.setScalar(scale);
    return tree;
  }

  /** Creates a monumental ancient Banyan tree (Cay da dai thu) with hanging aerial roots. */
  static createBanyanTree(scale = 1) {
    const tree = new THREE.Group();
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x4a3121, roughness: 0.96 });
    const leafTex = OrganicTreeHelper.createFoliageTexture("#35693d", "#5c9457", "#234729");
    const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.94, metalness: 0.0 });
    tree.add(OrganicTreeHelper.createCurvedBranch([[0, 0, 0], [0.25, 2.0, -0.15], [-0.1, 4.2, 0.1]], 0.95, 0.5, barkMat));

    const boughs = [
      [-3.4, 5.2, 1.6], [3.5, 5.4, -1.4], [1.2, 5.8, 3.2],
      [-1.8, 5.5, -3.1], [3.0, 5.0, 2.0], [-3.2, 5.0, -1.8], [0, 6.6, 0],
    ];
    for (const [bx, by, bz] of boughs) {
      tree.add(OrganicTreeHelper.createCurvedBranch([[0, 3.6, 0], [bx * 0.5, 4.7, bz * 0.5], [bx, by, bz]], 0.32, 0.12, barkMat));
      for (let k = 0; k < 2; k++) {
        const tuft = OrganicTreeHelper.createCanopyTuft(1.65 + k * 0.35, leafMat);
        tuft.position.set(bx + (k - 0.5) * 0.9, by + 0.3, bz + (k - 0.5) * 0.7);
        tree.add(tuft);
      }
      if (Math.hypot(bx, bz) > 2.2) {
        tree.add(OrganicTreeHelper.createCurvedBranch(
          [[bx * 0.65, by - 0.6, bz * 0.65], [bx * 0.68, by * 0.45, bz * 0.68], [bx * 0.72, 0, bz * 0.72]], 0.06, 0.09, barkMat
        ));
      }
    }
    tree.scale.setScalar(scale);
    return tree;
  }

  /** Creates a realistic cluster of tall bamboo stalks with drooping painted leaf cards. */
  static createBambooCluster(stalkCount = 10) {
    const cluster = new THREE.Group();
    const stalkMat = new THREE.MeshStandardMaterial({ color: 0x5c964c, roughness: 0.68 });
    const leafMat = new THREE.MeshStandardMaterial({
      map: OrganicTreeHelper.createBambooLeafTexture(), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.85,
    });
    const cardGeo = new THREE.PlaneGeometry(1.5, 1.4);

    for (let i = 0; i < stalkCount; i++) {
      const a = (i / stalkCount) * Math.PI * 2;
      const d = 0.25 + (i % 3) * 0.42;
      const h = 5.2 + (i % 4) * 1.1;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, h, 7), stalkMat);
      stalk.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d);
      stalk.rotation.set(Math.sin(a) * 0.05, 0, Math.cos(a) * 0.05);
      stalk.castShadow = true;
      cluster.add(stalk);

      for (const hFrac of [0.72, 0.92]) {
        for (const rotY of [a, a + Math.PI / 2]) {
          const card = new THREE.Mesh(cardGeo, leafMat);
          card.position.set(stalk.position.x, h * hFrac, stalk.position.z);
          card.rotation.y = rotY;
          cluster.add(card);
        }
      }
    }
    return cluster;
  }
}
