import * as THREE from "three";
import { VillageFloraFactory } from "../VillageFloraFactory.js";

/** Organic irregular thickets [localX, localZ, scale, yaw, tiltX, tiltZ] keeping Day 23 clearing and paths open. */
const BAMBOO_THICKETS = [
  [-16.4, -12.8, 1.28, 0.4, 0.04, -0.03], [-13.8, -14.2, 0.86, 2.1, -0.03, 0.02],
  [-12.1, -11.3, 1.14, 4.5, 0.02, 0.04], [-15.2, -9.2, 0.78, 1.3, -0.04, -0.02],
  [-9.4, -13.6, 1.02, 3.2, 0.03, -0.04], [-4.6, -15.2, 1.22, 5.4, -0.02, 0.03],
  [-2.1, -12.4, 0.82, 0.9, 0.04, 0.02], [2.6, -14.8, 1.30, 2.7, -0.03, -0.03],
  [5.4, -11.9, 0.94, 4.8, 0.02, 0.05], [8.9, -12.6, 1.16, 1.6, -0.04, 0.02],
  [7.2, -8.8, 0.76, 3.9, 0.03, -0.03], [-8.6, -6.8, 0.88, 2.4, -0.02, 0.04],
  [-1.8, -8.4, 0.74, 5.0, 0.03, 0.02], [-19.2, -6.4, 1.32, 1.1, 0.05, -0.02],
  [-17.4, -3.6, 0.90, 3.7, -0.03, 0.03], [-19.6, 1.4, 1.20, 5.2, 0.02, 0.04],
  [-15.1, -0.6, 0.84, 0.6, -0.04, -0.03], [-17.8, 6.2, 1.26, 2.9, 0.04, -0.02],
  [-14.2, 4.1, 0.76, 4.3, -0.02, 0.05], [-15.4, 11.6, 1.12, 1.8, 0.03, 0.03],
  [-11.8, 9.2, 0.96, 5.6, -0.04, 0.02], [-9.1, 6.4, 0.74, 0.3, 0.02, -0.04],
  [-10.6, 14.8, 1.34, 3.1, -0.03, 0.03], [-5.8, 13.4, 0.88, 4.7, 0.04, -0.02],
  [-0.4, 15.6, 1.24, 2.2, -0.02, 0.04], [3.4, 12.1, 0.82, 5.9, 0.03, -0.03],
  [7.8, 13.2, 1.18, 1.4, -0.04, 0.02],
];

/**
 * Builds the wild overlapping Bamboo Grove (Vuon tre) at (-48, 48) around the Day 23 clearing.
 */
export class BambooGroveZoneBuilder {
  /** Constructs 27 asymmetrically overlapping bamboo thickets, mossy rocks, and a stone bench. */
  build(scene, archFactory) {
    const grove = new THREE.Group();
    grove.position.set(-48, 0, 48);

    for (const [x, z, scale, yaw, tiltX, tiltZ] of BAMBOO_THICKETS) {
      const bamboo = VillageFloraFactory.createBambooCluster(10, scale);
      bamboo.position.set(x, 0, z);
      bamboo.rotation.set(tiltX, yaw, tiltZ);
      grove.add(bamboo);
    }

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x8f9286, roughness: 0.92 });
    for (const [x, z, r] of [[-5.2, -3.2, 0.8], [4.8, -3.0, 0.72], [-5.6, 2.2, 0.6]]) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMat);
      rock.scale.set(1.2, 0.65, 1.0);
      rock.position.set(x, r * 0.3, z);
      grove.add(rock);
    }

    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 0.85), archFactory.stoneMaterial);
    bench.position.set(-4.8, 0.28, 3.5);
    bench.rotation.y = 0.2;
    bench.castShadow = true;
    grove.add(bench);
    scene.add(grove);
  }
}
