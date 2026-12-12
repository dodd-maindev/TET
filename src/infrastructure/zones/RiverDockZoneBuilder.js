import * as THREE from "three";
import { ContactShadowFactory } from "../ContactShadowFactory.js";
import { CarpFishFactory } from "../CarpFishFactory.js";
import { WaterDecorFactory } from "./WaterDecorFactory.js";
import { RiverBoatFactory } from "./RiverBoatFactory.js";
import { RiverLotusBuilder } from "./RiverLotusBuilder.js";
import { UnderwaterFloraBuilder } from "./UnderwaterFloraBuilder.js";
import { WaterBodyBuilder } from "./WaterBodyBuilder.js";
import { PondRockAndLotusBuilder } from "./PondRockAndLotusBuilder.js";
import { UnderwaterTintPatcher } from "../water/UnderwaterTintPatcher.js";

/** Full winding countryside river polygon (world XZ) flowing past east/south village edges. */
export const WORLD_RIVER_POLY = [
  [172, -10], [74, 34], [48, 46], [41, 55], [34, 65], [24, 70], [-32, 174],
  [14, 176], [42, 136], [68, 102], [94, 80], [126, 60], [174, 36],
];

/**
 * Builds the wide countryside River Dock zone (Ben song) as a real-depth river channel with
 * clear emerald water, rooted boulders, wooden pier, sculpted sampan boat & swimming river fish.
 */
export class RiverDockZoneBuilder {
  /** Constructs the real-depth river basin, rooted pier & boulders, boat, fish, and shoreline collider. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const dockZone = new THREE.Group();
    dockZone.position.set(44, 0, 50);
    const localOutline = WORLD_RIVER_POLY.map(([wx, wz]) => [wx - 44, wz - 50]);
    const body = WaterBodyBuilder.build(scene, dockZone, {
      tag: "river", outline: localOutline, offset: [44, 50], surfaceY: 0.20, maxDepth: 1.45, rampWidth: 3.5,
      absorb: 0.42, flowDir: [-0.6, 0.8], shoreMax: 14, resolution: 128, bandY: 0.041, band: { inner: 0.45, outer: 1.3 },
    });
    UnderwaterFloraBuilder.populateAquaticLife(scene, dockZone, {
      centerLocal: [14.0, 10.0], maxRadius: 15.5, waterY: 0.20, seedBase: 32, plantCount: 68, stoneCount: 48,
      bedY: (lx, lz) => body.sampleBedY(44 + lx, 50 + lz),
      excludeFn: (lx, lz) => Math.abs(lx + 1.5) < 2.8 && Math.abs(lz - 3.0) < 4.8,
    });
    [[2.5, -2.5], [14.5, -9.5], [29.5, -15.5], [-8.0, 14.5], [22.0, 22.0], [45.0, 4.0], [8.5, 7.5], [18.5, -1.5], [4.0, 20.0]].forEach(([rx, rz], i) => {
      const rad = i >= 6 ? 0.88 + (i % 2) * 0.16 : 1.12 + (i % 2) * 0.25;
      const rock = WaterDecorFactory.createMossyBoulder(rad, 20 + i);
      UnderwaterTintPatcher.apply(rock.material, { waterY: 0.20, strength: 1.8 });
      rock.position.set(rx, 0.20, rz);
      PondRockAndLotusBuilder.rootOnBed(rock, body.sampleBedY(44 + rx, 50 + rz));
      dockZone.add(rock);
      const halo = UnderwaterFloraBuilder.createRippleHalo(scene, rad * 1.9, rad * 1.75, 0.208, 2.1 + i * 1.4, 0.12);
      halo.position.set(rx, 0.208, rz); dockZone.add(halo);
    });
    RiverLotusBuilder.populate(dockZone);

    const pierGroup = new THREE.Group();
    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 7.8), archFactory.woodMaterial);
    pier.position.set(-1.5, 0.42, 3.0); pier.rotation.y = -0.35; pier.castShadow = true; pier.receiveShadow = true;
    pierGroup.add(pier);
    for (const [px, pz] of [[-2.6, 0.2], [-0.4, 0.8], [-3.8, 5.2], [-1.2, 5.8]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.5, 8), archFactory.woodMaterial);
      post.position.set(px, 0.55, pz); post.castShadow = true; pierGroup.add(post);
    }
    const hangPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.35, 8), archFactory.woodMaterial);
    hangPost.position.set(-1.62, 2.12, 5.8); pierGroup.add(hangPost);
    const hangArm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.06), archFactory.woodMaterial);
    hangArm.position.set(-1.38, 2.76, 5.8); pierGroup.add(hangArm);
    const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
    lantern.position.set(-1.2, 2.0, 5.8); pierGroup.add(lantern);
    dockZone.add(pierGroup);
    scene.add(dockZone);
    WaterBodyBuilder.extendToBed(pierGroup, body);
    WaterBodyBuilder.markUnderwater(dockZone);

    const boat = RiverBoatFactory.createSampanBoat(archFactory);
    boat.position.set(43.2, 0.34, 59.6); boat.rotation.y = 0.65;
    const boatShadow = ContactShadowFactory.createDisc(1.15, 0.38, 0);
    boatShadow.position.set(43.2, body.sampleBedY(43.2, 59.6) + 0.03, 59.6); boatShadow.rotation.y = 0.65; boatShadow.scale.set(0.95, 2.75, 1.0);
    boat.userData.shadowMesh = boatShadow;
    WaterBodyBuilder.markUnderwater(boatShadow, true);
    const boatRipple = UnderwaterFloraBuilder.createRippleHalo(scene, 1.55, 3.25, 0.212, 7.3, 0.2);
    boatRipple.position.set(43.2, 0.212, 59.6); boatRipple.rotation.y = 0.65;
    boat.userData.rippleMesh = boatRipple;
    scene.add(boat, boatShadow, boatRipple);

    const schools = [[56, 56], [66, 50], [50, 72]], offs = [[-1, -1], [1, -0.5], [-0.5, 1], [0.8, 0.8]];
    const specs = [];
    schools.forEach(([sx, sz], sid) => offs.forEach(([ox, oz], j) => specs.push([sx + ox, sz + oz, (sid + j) % 2 ? "river_gold" : "river_silver", 0.46 + ((sid + j) % 3) * 0.06, sid])));
    [[50, 60, "orange"], [54, 58, "gold"], [48, 63, "kohaku"]].forEach(([x, z, v]) => specs.push([x, z, v, 0.78, -1]));
    const fishList = specs.map(([fx, fz, v, sc, schoolId], i) => {
      const fish = CarpFishFactory.createCarp(v, sc);
      fish.position.set(fx, 0.068, fz); fish.rotation.y = (i * 0.9) % (Math.PI * 2);
      Object.assign(fish.userData, { schoolId, baseSpeed: schoolId < 0 ? 0.52 : 0.62 + (i % 3) * 0.05 });
      WaterBodyBuilder.markUnderwater(fish, true); scene.add(fish); return fish;
    });
    const boulders = [[46.5, 47.5, 1.3], [58.5, 40.5, 1.5], [73.5, 34.5, 1.3], [36.0, 64.5, 1.5], [66.0, 72.0, 1.3], [89.0, 54.0, 1.5], [52.5, 57.5, 1.1], [62.5, 48.5, 1.2], [48.0, 70.0, 1.1]];
    scene.userData.riverBoat = boat;
    scene.userData.riverWildlife = { fishList, riverPoly: WORLD_RIVER_POLY, boulders, sampleBedY: body.sampleBedY };
    (scene.userData.pondSkipObjects ||= []).push(...fishList, boatShadow, boatRipple);
    (scene.userData.waterBlockZones ||= []).push({
      id: "river-dock", type: "polygon", points: WORLD_RIVER_POLY,
      walkableObbs: [{ cx: 42.5, cz: 53.0, hx: 1.72, hz: 4.15, yaw: -0.35 }],
    });
    return boat;
  }
}
