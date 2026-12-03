import * as THREE from "three";
import { OrganicTreeHelper } from "./OrganicTreeHelper.js";

/**
 * Generates organic branching Peach, Apricot, and Kumquat trees with painterly foliage.
 */
export class FoliagePropFactory {
  /** Creates a gnarled branching Peach (pink) or Apricot (yellow) blossom tree. */
  static createBlossomTree(blossomColor, scale = 1) {
    const tree = new THREE.Group();
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x432818, roughness: 0.96 });
    const isPink = blossomColor === 0xf472b6;
    const tex = OrganicTreeHelper.createFoliageTexture(
      isPink ? "#f472b6" : "#facc15",
      isPink ? "#fbcfe8" : "#fef08a",
      isPink ? "#db2777" : "#ca8a04"
    );
    const blossomMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.0 });

    tree.add(OrganicTreeHelper.createCurvedBranch([[0, 0, 0], [0.15, 1.0, 0.08], [-0.1, 2.0, -0.05]], 0.24, 0.11, barkMat));

    const branchEnds = [
      [-1.15, 2.75, 0.55], [1.25, 2.85, -0.45],
      [0.35, 3.25, 0.95], [-0.55, 3.15, -0.85], [0.05, 3.55, 0.05],
    ];
    for (const [bx, by, bz] of branchEnds) {
      const mid = [bx * 0.45, 1.85 + (by - 1.85) * 0.45, bz * 0.45];
      tree.add(OrganicTreeHelper.createCurvedBranch([[0, 1.75, 0], mid, [bx, by, bz]], 0.1, 0.035, barkMat));

      for (let j = 0; j < 3; j++) {
        const puff = OrganicTreeHelper.createCanopyTuft(0.45 + (j % 2) * 0.18, blossomMat);
        puff.position.set(bx + (j - 1) * 0.35, by + (j === 1 ? 0.22 : -0.08), bz + (j - 1) * 0.22);
        tree.add(puff);
      }
    }

    tree.scale.setScalar(scale);
    return tree;
  }

  /** Creates a lush branching Kumquat tree in a terracotta pot dotted with orange fruits. */
  static createKumquatTree() {
    const group = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.42, 0.65, 12),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 })
    );
    pot.position.y = 0.325;
    group.add(pot);

    const leafTex = OrganicTreeHelper.createFoliageTexture("#2f6f3e", "#4d9157", "#1e4d2b");
    const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.93 });
    for (const [x, y, z, r] of [[0, 1.35, 0, 0.85], [0, 2.05, 0, 0.62], [0.35, 1.2, 0.25, 0.52], [-0.35, 1.25, -0.2, 0.52]]) {
      const tuft = OrganicTreeHelper.createCanopyTuft(r, leafMat);
      tuft.position.set(x, y, z);
      group.add(tuft);
    }

    const fruitMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const h = 0.95 + (i % 4) * 0.36;
      const rad = 0.72 - (h - 0.95) * 0.28;
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), fruitMat);
      fruit.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad);
      group.add(fruit);
    }
    return group;
  }
}
