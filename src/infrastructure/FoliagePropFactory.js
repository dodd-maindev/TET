import * as THREE from "three";
import { TreeBarkAndRootFactory } from "./TreeBarkAndRootFactory.js";
import { TreeCanopyFactory } from "./TreeCanopyFactory.js";
import { GlbPropRegistryService } from "./GlbPropRegistryService.js";

/**
 * Generates gnarled Peach, Apricot, and Kumquat trees with painterly alpha-cutout canopy sprays.
 */
export class FoliagePropFactory {
  /** Creates a gnarled branching Peach (pink) or Apricot (yellow) blossom tree. */
  static createBlossomTree(blossomColor, scale = 1) {
    const isPeach = blossomColor === 0xf472b6;
    const glb = GlbPropRegistryService.createClone(isPeach ? "peach_tree" : "apricot_tree", scale);
    if (glb) { glb.userData.blossomEmit = { isPeach, scale }; return glb; }
    const tree = new THREE.Group();
    const barkMat = TreeBarkAndRootFactory.createBarkMaterial("blossom");
    const blossomMat = TreeCanopyFactory.createFoliageMaterial(blossomColor === 0xf472b6 ? "peach" : "apricot");
    tree.add(TreeBarkAndRootFactory.createTaperedBranch([[0, 0, 0], [0.15, 1.0, 0.08], [-0.1, 2.0, -0.05]], 0.24, 0.11, barkMat));
    TreeBarkAndRootFactory.addButtressRoots(tree, 4, 0.24, 0.62, barkMat);

    const branchEnds = [[-1.15, 2.75, 0.55], [1.25, 2.85, -0.45], [0.35, 3.25, 0.95], [-0.55, 3.15, -0.85], [0.05, 3.55, 0.05]];
    branchEnds.forEach(([bx, by, bz], i) => {
      const mid = [bx * 0.45, 1.85 + (by - 1.85) * 0.45, bz * 0.45];
      tree.add(TreeBarkAndRootFactory.createTaperedBranch([[0, 1.75, 0], mid, [bx, by, bz]], 0.10, 0.035, barkMat, 7, 6));
      for (let j = 0; j < 2; j += 1) {
        const puff = TreeCanopyFactory.createCanopyCluster(0.56 + j * 0.12, blossomMat, { cardCount: 10, flattenY: 0.76, seed: 200 + i * 9 + j });
        puff.position.set(bx + (j - 0.5) * 0.34, by + (j === 1 ? 0.18 : -0.05), bz + (j - 0.5) * 0.24);
        tree.add(puff);
      }
    });
    tree.scale.setScalar(scale);
    tree.userData.blossomEmit = { isPeach, scale };
    return tree;
  }

  /** Creates a lush branching Kumquat tree in a terracotta pot dotted with orange fruits. */
  static createKumquatTree() {
    const glb = GlbPropRegistryService.createClone("kumquat_pot");
    if (glb) return glb;
    const group = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.42, 0.65, 12),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 })
    );
    pot.position.y = 0.325; pot.castShadow = true; group.add(pot);

    const leafMat = TreeCanopyFactory.createFoliageMaterial("kumquat");
    const specs = [[0, 1.35, 0, 0.82], [0, 2.05, 0, 0.58], [0.35, 1.2, 0.25, 0.50], [-0.35, 1.25, -0.2, 0.50]];
    specs.forEach(([x, y, z, r], i) => {
      const tuft = TreeCanopyFactory.createCanopyCluster(r, leafMat, { cardCount: 12, flattenY: 0.85, seed: 300 + i * 7 });
      tuft.position.set(x, y, z); group.add(tuft);
    });

    const fruitMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.52 });
    const fruitGeo = new THREE.SphereGeometry(0.095, 8, 8);
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2, h = 0.95 + (i % 4) * 0.36, rad = 0.72 - (h - 0.95) * 0.28;
      const fruit = new THREE.Mesh(fruitGeo, fruitMat);
      fruit.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad); group.add(fruit);
    }
    return group;
  }
}
