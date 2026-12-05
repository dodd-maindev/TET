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
      [-6.8, -5.5], [-2.5, -7.2], [2.8, -6.8], [7.2, -3.5],
      [-7.8, -0.8], [-7.2, 3.8], [7.5, 2.2], [-5.4, 7.6],
    ];
    for (const [x, z] of clusterPositions) {
      const bamboo = VillageFloraFactory.createBambooCluster(10);
      bamboo.position.set(x, 0, z);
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
