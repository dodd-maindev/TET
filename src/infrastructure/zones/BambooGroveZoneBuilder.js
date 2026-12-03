import * as THREE from "three";
import { VillageFloraFactory } from "../VillageFloraFactory.js";

/**
 * Builds the dense arching Bamboo Grove (Vuon tre) at (-24, 26).
 */
export class BambooGroveZoneBuilder {
  /** Constructs curving bamboo clusters, mossy rocks, and a stone resting bench. */
  build(scene, archFactory) {
    const grove = new THREE.Group();
    grove.position.set(-48, 0, 48);

    const clusterPositions = [
      [-6.5, -5.5], [-2.5, -7.0], [3.5, -6.2], [7.0, -2.5],
      [-7.2, 1.2], [-5.2, 6.2], [1.0, 6.8], [5.8, 4.8],
    ];
    for (const [x, z] of clusterPositions) {
      const bamboo = VillageFloraFactory.createBambooCluster(10);
      bamboo.position.set(x, 0, z);
      grove.add(bamboo);
    }

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x8f9286, roughness: 0.92 });
    for (const [x, z, r] of [[-2.5, -1.5, 0.9], [3.0, 1.8, 0.75], [-3.2, 2.5, 0.6]]) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMat);
      rock.scale.set(1.2, 0.65, 1.0);
      rock.position.set(x, r * 0.3, z);
      grove.add(rock);
    }

    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 0.85), archFactory.stoneMaterial);
    bench.position.set(0, 0.28, 0.5);
    bench.rotation.y = 0.2;
    bench.castShadow = true;
    grove.add(bench);
    scene.add(grove);
  }
}
