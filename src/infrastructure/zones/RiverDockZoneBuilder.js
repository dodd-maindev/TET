import * as THREE from "three";
import { CurvedPathBuilder } from "../CurvedPathBuilder.js";
import { TetWaterShaderFactory } from "../TetWaterShaderFactory.js";
import { ContactShadowFactory } from "../ContactShadowFactory.js";
import { CarpFishFactory } from "../CarpFishFactory.js";
import { WaterDecorFactory } from "./WaterDecorFactory.js";
import { RiverBoatFactory } from "./RiverBoatFactory.js";
import { RiverLotusBuilder } from "./RiverLotusBuilder.js";

/** Full winding countryside river polygon (world XZ) flowing past east/south village edges. */
export const WORLD_RIVER_POLY = [
  [172, -10], [74, 34], [48, 46], [41, 55], [34, 65], [24, 70], [-32, 174],
  [14, 176], [42, 136], [68, 102], [94, 80], [126, 60], [174, 36],
];

/**
 * Builds the wide countryside River Dock zone (Ben song) with translucent flowing water,
 * jade riverbed, boulders, wooden pier, sculpted sampan boat & swimming ambient river fish.
 */
export class RiverDockZoneBuilder {
  /** Constructs the wide river bed/surface, pier, boat, ambient river fish, and shoreline collider. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const dockZone = new THREE.Group();
    dockZone.position.set(44, 0, 50);
    const localOutline = WORLD_RIVER_POLY.map(([wx, wz]) => [wx - 44, wz - 50]);
    const bedMesh = CurvedPathBuilder.createOrganicPatch(localOutline, 0.045, TetWaterShaderFactory.createBedMaterial({ center: [68, 66], radius: 95 }));
    const surfMesh = CurvedPathBuilder.createOrganicPatch(localOutline, 0.20, TetWaterShaderFactory.createSurfaceMaterial({ center: [68, 66], radius: 95 }));
    surfMesh.renderOrder = 2; dockZone.add(bedMesh, surfMesh);
    TetWaterShaderFactory.registerWaterMesh(scene, bedMesh, "river-bed");
    TetWaterShaderFactory.registerWaterMesh(scene, surfMesh, "river");
    TetWaterShaderFactory.updateWakes(scene, "river", [{ x: 43.2, z: 59.6, yaw: 0.65, curvature: 0 }]);

    WaterDecorFactory.populateUnderwaterBed(dockZone, [14.0, 10.0], 20.0, 32);
    [[2.5, -2.5], [14.5, -9.5], [29.5, -15.5], [-8.0, 14.5], [22.0, 22.0], [45.0, 4.0]].forEach(([rx, rz], i) => {
      const rock = WaterDecorFactory.createMossyBoulder(1.12 + (i % 2) * 0.25, 20 + i);
      rock.position.set(rx, 0.22, rz); dockZone.add(rock);
    });
    RiverLotusBuilder.populate(dockZone);

    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 7.8), archFactory.woodMaterial);
    pier.position.set(-1.5, 0.42, 3.0); pier.rotation.y = -0.35; pier.castShadow = true; pier.receiveShadow = true;
    dockZone.add(pier);
    for (const [px, pz] of [[-2.6, 0.2], [-0.4, 0.8], [-3.8, 5.2], [-1.2, 5.8]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.5, 8), archFactory.woodMaterial);
      post.position.set(px, 0.55, pz); post.castShadow = true; dockZone.add(post);
    }
    const hangPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.35, 8), archFactory.woodMaterial);
    hangPost.position.set(-1.62, 2.12, 5.8); dockZone.add(hangPost);
    const hangArm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.06), archFactory.woodMaterial);
    hangArm.position.set(-1.38, 2.76, 5.8); dockZone.add(hangArm);
    const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
    lantern.position.set(-1.2, 2.0, 5.8); dockZone.add(lantern);

    const boat = RiverBoatFactory.createSampanBoat(archFactory);
    boat.position.set(43.2, 0.34, 59.6); boat.rotation.y = 0.65;
    const boatShadow = ContactShadowFactory.createDisc(1.15, 0.44, 0);
    boatShadow.position.set(43.2, 0.062, 59.6); boatShadow.rotation.y = 0.65; boatShadow.scale.set(0.95, 2.75, 1.0);
    boat.userData.shadowMesh = boatShadow;
    scene.add(boat, boatShadow);

    // 10 vibrant ambient river fish swimming naturally throughout the countryside river channel
    const spawnPts = [[52, 54], [60, 48], [72, 44], [84, 40], [50, 66], [62, 62], [74, 58], [46, 78], [58, 74], [38, 88]];
    const variants = ["kohaku", "gold", "sanke", "calico", "orange"];
    const fishList = spawnPts.map(([fx, fz], i) => {
      const fish = CarpFishFactory.createCarp(variants[i % variants.length], 0.64 + (i % 3) * 0.10);
      fish.position.set(fx, 0.14, fz); fish.rotation.y = (i * 1.1) % (Math.PI * 2);
      fish.userData.homeX = fx; fish.userData.homeZ = fz; fish.userData.speed = 1.05 + (i % 3) * 0.28;
      fish.userData.goalX = fx + 8; fish.userData.goalZ = fz - 4; fish.userData.goalTimer = 2 + (i % 4);
      scene.add(fish); return fish;
    });

    scene.userData.riverBoat = boat;
    scene.userData.riverWildlife = { fishList, riverPoly: WORLD_RIVER_POLY };
    (scene.userData.pondSkipObjects ||= []).push(...fishList, boatShadow);
    (scene.userData.waterBlockZones ||= []).push({
      id: "river-dock", type: "polygon", points: WORLD_RIVER_POLY,
      walkableObbs: [{ cx: 42.5, cz: 53.0, hx: 1.72, hz: 4.15, yaw: -0.35 }],
    });
    scene.add(dockZone);
    return boat;
  }
}
