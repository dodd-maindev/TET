import * as THREE from "three";
import { CurvedPathBuilder } from "../CurvedPathBuilder.js";
import { CarpFishFactory } from "../CarpFishFactory.js";

/**
 * Builds the organic Carp Pond (Ao ca) at (-2, 24) with Thuy Dinh, arched bridge, and koi.
 */
export class CarpPondZoneBuilder {
  /** Constructs the organic pond, boulders, lotus pads, Water Pavilion, bridge, and carp. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const pondZone = new THREE.Group();
    pondZone.position.set(-3, 0, 48);
    pondZone.rotation.y = Math.PI;

    const pondOutline = [
      [-9.5, -2], [-7.5, -7.5], [0, -9.2], [8.5, -6.5],
      [10.2, 0.5], [7.8, 7.2], [-1.0, 8.8], [-8.5, 5.8],
    ];
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x4ca8b8, roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.88,
    });
    pondZone.add(CurvedPathBuilder.createOrganicPatch(pondOutline, 0.12, waterMat));

    this.addShoreRocksAndLotus(pondZone, pondOutline, archFactory.stoneMaterial);

    const pavilion = archFactory.createTraditionalHouse({
      width: 4.0, depth: 4.0, wallHeight: 2.1, doubleTier: true, hasGlowWindows: false,
    });
    pavilion.position.set(0.5, 0.22, -2.0);
    pondZone.add(pavilion);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.26, 6.2), archFactory.woodMaterial);
    bridge.position.set(0.5, 0.48, 3.6);
    pondZone.add(bridge);

    const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
    lantern.position.set(0.5, 2.7, 0.2);
    pondZone.add(lantern);

    const carpList = this.createSwimmingCarp(scene);
    scene.add(pondZone);
    return carpList;
  }

  /** Scatters natural embankment boulders and lotus pads around the pond. */
  addShoreRocksAndLotus(pondZone, outline, stoneMat) {
    for (const [x, z] of outline) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), stoneMat);
      rock.scale.set(1.3, 0.55, 1.1);
      rock.position.set(x * 1.02, 0.25, z * 1.02);
      pondZone.add(rock);
    }

    const padMat = new THREE.MeshStandardMaterial({ color: 0x3f8f4b, roughness: 0.75 });
    const bloomMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6 });
    for (const [x, z] of [[-5.2, -2.5], [-4.0, 3.2], [5.5, -1.8], [4.8, 3.8], [-6.2, 1.2]]) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 14), padMat);
      pad.position.set(x, 0.15, z);
      pondZone.add(pad);
      const flower = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.28, 6), bloomMat);
      flower.position.set(x, 0.28, z);
      pondZone.add(flower);
    }
  }

  /** Spawns detailed orange, golden, and Kohaku carp meshes that swim inside the pond. */
  createSwimmingCarp(scene) {
    const variants = ["orange", "kohaku", "gold", "orange", "kohaku", "gold"];
    const carpList = [];
    for (let i = 0; i < variants.length; i++) {
      const carp = CarpFishFactory.createCarp(variants[i], 0.9 + (i % 3) * 0.18);
      Object.assign(carp.userData, {
        angle: (i / variants.length) * Math.PI * 2,
        radius: 3.4 + (i % 3) * 1.45,
        speed: 0.36 + (i % 3) * 0.09,
        wiggleOffset: i * 1.3,
      });
      carp.position.set(-3, 0.18, 48);
      scene.add(carp);
      carpList.push(carp);
    }
    return carpList;
  }
}
