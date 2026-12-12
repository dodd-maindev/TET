import * as THREE from "three";
import { OrganicTreeHelper } from "./OrganicTreeHelper.js";
import { TreeBarkAndRootFactory } from "./TreeBarkAndRootFactory.js";
import { TreeCanopyFactory } from "./TreeCanopyFactory.js";
import { GlbPropRegistryService } from "./GlbPropRegistryService.js";

/**
 * Generates lush Ghibli-inspired branching village trees, ancient Banyan trees, and bamboo clusters.
 */
export class VillageFloraFactory {
  /** Creates a broad Vietnamese shade tree with furrowed bark, splayed roots, and layered leaf sprays. */
  static createVillageTree(scale = 1) {
    const glb = GlbPropRegistryService.createClone("village_tree", scale);
    if (glb) return glb;
    const tree = new THREE.Group();
    const barkMat = TreeBarkAndRootFactory.createBarkMaterial("village");
    const leafMat = TreeCanopyFactory.createFoliageMaterial("village");
    tree.add(TreeBarkAndRootFactory.createTaperedBranch([[0, 0, 0], [0.16, 1.55, -0.10], [-0.08, 3.1, 0.12]], 0.34, 0.16, barkMat));
    TreeBarkAndRootFactory.addButtressRoots(tree, 4, 0.34, 0.92, barkMat);

    const boughs = [
      [-1.55, 3.35, 0.85, 1.15], [1.65, 3.45, -0.70, 1.12],
      [0.35, 3.85, 1.45, 1.05], [-0.55, 3.75, -1.40, 1.05], [0.05, 4.45, 0.05, 1.32],
    ];
    boughs.forEach(([x, y, z, r], i) => {
      tree.add(TreeBarkAndRootFactory.createTaperedBranch([[0, 2.35, 0], [x * 0.52, 2.95, z * 0.52], [x, y, z]], 0.14, 0.045, barkMat, 7, 6));
      const cl = TreeCanopyFactory.createCanopyCluster(r, leafMat, { cardCount: 15, flattenY: 0.76, seed: 10 + i * 7 });
      cl.position.set(x, y + 0.18, z); tree.add(cl);
    });
    for (const [fx, fy, fz, r, sd] of [[-0.85, 4.15, -0.45, 1.02, 51], [0.88, 4.10, 0.55, 0.98, 63]]) {
      tree.add(TreeBarkAndRootFactory.createTaperedBranch([[-0.06, 2.85, 0.08], [fx * 0.6, 3.55, fz * 0.6], [fx, fy, fz]], 0.09, 0.03, barkMat, 6, 5));
      const cl = TreeCanopyFactory.createCanopyCluster(r, leafMat, { cardCount: 14, flattenY: 0.78, seed: sd });
      cl.position.set(fx, fy + 0.15, fz); tree.add(cl);
    }
    tree.scale.setScalar(scale);
    return tree;
  }

  /** Creates a monumental ancient Banyan tree (Cay da dai thu) with broad dome clouds and aerial roots. */
  static createBanyanTree(scale = 1) {
    const glb = GlbPropRegistryService.createClone("banyan_tree", scale);
    if (glb) return glb;
    const tree = new THREE.Group();
    const barkMat = TreeBarkAndRootFactory.createBarkMaterial("banyan");
    const leafMat = TreeCanopyFactory.createFoliageMaterial("banyan");
    tree.add(TreeBarkAndRootFactory.createTaperedBranch([[0, 0, 0], [0.28, 2.1, -0.16], [-0.12, 4.3, 0.14]], 1.02, 0.52, barkMat, 10, 8));
    TreeBarkAndRootFactory.addButtressRoots(tree, 6, 1.02, 2.1, barkMat);

    const boughs = [
      [-3.5, 5.2, 1.6], [3.6, 5.4, -1.4], [1.2, 5.8, 3.3], [-1.9, 5.5, -3.2],
      [3.1, 5.0, 2.1], [-3.2, 5.0, -1.9], [-1.3, 6.2, 1.1], [0.1, 6.7, -0.1],
    ];
    boughs.forEach(([bx, by, bz], i) => {
      tree.add(TreeBarkAndRootFactory.createTaperedBranch([[0, 3.6, 0], [bx * 0.52, 4.7, bz * 0.52], [bx, by, bz]], 0.34, 0.12, barkMat, 8, 6));
      for (let k = 0; k < (i === 7 ? 2 : 2); k += 1) {
        const rad = i === 7 ? 1.95 - k * 0.25 : 1.50 + k * 0.28;
        const cl = TreeCanopyFactory.createCanopyCluster(rad, leafMat, { cardCount: 16, flattenY: 0.74, seed: 100 + i * 11 + k });
        cl.position.set(bx + (k - 0.5) * 0.95, by + 0.3 + k * 0.22, bz + (k - 0.5) * 0.75);
        tree.add(cl);
      }
      if (Math.hypot(bx, bz) > 2.4 && i < 6) {
        tree.add(TreeBarkAndRootFactory.createTaperedBranch(
          [[bx * 0.65, by - 0.6, bz * 0.65], [bx * 0.68, by * 0.45, bz * 0.68], [bx * 0.71, 0, bz * 0.71]], 0.055, 0.08, barkMat, 6, 5
        ));
      }
    });
    tree.scale.setScalar(scale);
    return tree;
  }

  /** Creates a realistic cluster of tall bamboo stalks with unflipped painted leaf cards. */
  static createBambooCluster(stalkCount = 10, scale = 1) {
    const glb = GlbPropRegistryService.createClone("bamboo_cluster", scale);
    if (glb) return glb;
    const cluster = new THREE.Group();
    const stalkMat = new THREE.MeshLambertMaterial({ color: 0x5c964c });
    const leafMat = new THREE.MeshLambertMaterial({ map: OrganicTreeHelper.createBambooLeafTexture(), alphaTest: 0.35, side: THREE.DoubleSide });
    leafMat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection = 1.0;\nvec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;");
    };
    leafMat.customProgramCacheKey = () => "tet-bamboo-leaf-v1";
    const cardGeo = new THREE.PlaneGeometry(1.5, 1.4);

    for (let i = 0; i < stalkCount; i += 1) {
      const a = (i / stalkCount) * Math.PI * 2, d = 0.25 + (i % 3) * 0.42, h = 5.2 + (i % 4) * 1.1;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, h, 7), stalkMat);
      stalk.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d);
      stalk.rotation.set(Math.sin(a) * 0.05, 0, Math.cos(a) * 0.05);
      stalk.castShadow = true; cluster.add(stalk);
      for (const hFrac of [0.72, 0.92]) for (const rotY of [a, a + Math.PI / 2]) {
        const card = new THREE.Mesh(cardGeo, leafMat);
        card.position.set(stalk.position.x, h * hFrac, stalk.position.z);
        card.rotation.y = rotY; cluster.add(card);
      }
    }
    return cluster;
  }
}
