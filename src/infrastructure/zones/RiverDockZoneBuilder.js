import * as THREE from "three";
import { CurvedPathBuilder } from "../CurvedPathBuilder.js";

/**
 * Builds the winding River Dock zone (Ben song) at (23, 26) with a wooden pier and sampan boat.
 */
export class RiverDockZoneBuilder {
  /** Constructs the organic river bend, wooden pier, reeds, lantern, and bobbing boat. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const dockZone = new THREE.Group();
    dockZone.position.set(44, 0, 50);

    const riverOutline = [
      [-6, 16], [-3, 5], [4, -4], [18, -10], [34, -10], [38, 28], [-6, 28],
    ];
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x3b9ab2, roughness: 0.18, metalness: 0.18, transparent: true, opacity: 0.9,
    });
    dockZone.add(CurvedPathBuilder.createOrganicPatch(riverOutline, 0.1, riverMat));

    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 7.8), archFactory.woodMaterial);
    pier.position.set(-1.5, 0.42, 3.0);
    pier.rotation.y = -0.35;
    pier.castShadow = true;
    dockZone.add(pier);

    for (const [px, pz] of [[-2.6, 0.2], [-0.4, 0.8], [-3.8, 5.2], [-1.2, 5.8]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.5, 8), archFactory.woodMaterial);
      post.position.set(px, 0.55, pz);
      dockZone.add(post);
    }

    const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
    lantern.position.set(-1.2, 2.0, 5.8);
    dockZone.add(lantern);

    const boat = this.createSampanBoat(archFactory);
    boat.position.set(4.5, 0.32, 6.2);
    boat.rotation.y = 0.55;
    dockZone.add(boat);

    scene.add(dockZone);
    return boat;
  }

  /** Creates a traditional curved wooden Vietnamese sampan boat with bamboo canopy. */
  createSampanBoat(archFactory) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.95, 5.2, 6), archFactory.woodMaterial);
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.0, 1.0, 0.48);
    hull.castShadow = true;
    boat.add(hull);

    const canopy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.82, 2.0, 10, 1, true, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.85, side: THREE.DoubleSide })
    );
    canopy.rotation.z = Math.PI / 2;
    canopy.rotation.y = Math.PI / 2;
    canopy.position.y = 0.32;
    boat.add(canopy);
    return boat;
  }
}
