import * as THREE from "three";
import { FoliagePropFactory } from "../FoliagePropFactory.js";

/**
 * Builds the organic Spring Garden zone (Vuon xuan) with Peach, Apricot, and Kumquat groves.
 */
export class SpringGardenZoneBuilder {
  /** Constructs Peach, Apricot, and Kumquat groves (blossom petals handled village-wide by BlossomPetalFallSystem). */
  build(scene) {
    const garden = new THREE.Group();
    garden.position.set(-54, 0, -40);

    const blossomSpecs = [
      [-12.5, -13.0, 0xf472b6, 1.32], [-1.5, -15.5, 0xfacc15, 1.18],
      [9.5, -11.5, 0xf472b6, 1.28], [16.0, -2.5, 0xfacc15, 1.22],
      [12.5, 8.0, 0xf472b6, 1.25], [2.5, 13.5, 0xfacc15, 1.15],
      [-8.5, 12.5, 0xf472b6, 1.30], [-15.5, 2.5, 0xfacc15, 1.20],
      [-4.5, -3.5, 0xf472b6, 1.10], [5.0, 2.0, 0xfacc15, 1.08],
    ];
    for (let idx = 0; idx < blossomSpecs.length; idx++) {
      const [x, z, color, scale] = blossomSpecs[idx];
      const tree = FoliagePropFactory.createBlossomTree(color, scale);
      tree.position.set(x, 0, z);
      tree.rotation.y = (idx * 2.399 + 0.4) % (Math.PI * 2);
      garden.add(tree);
    }

    const kumquatCoords = [
      [-9.5, -7.5], [4.5, -9.5], [11.5, -4.5],
      [8.5, 11.5], [-3.0, 7.5], [-12.5, 7.0], [-14.0, -5.0],
    ];
    for (const [x, z] of kumquatCoords) {
      const kumquat = FoliagePropFactory.createKumquatTree();
      kumquat.scale.setScalar(0.85); kumquat.position.set(x, 0, z);
      garden.add(kumquat);
    }
    scene.add(garden);
    return [];
  }
}
