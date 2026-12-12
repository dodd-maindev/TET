import * as THREE from "three";
import { CurvedPathBuilder } from "../CurvedPathBuilder.js";
import { CarpFishFactory } from "../CarpFishFactory.js";
import { TetWaterShaderFactory } from "../TetWaterShaderFactory.js";
import { ContactShadowFactory } from "../ContactShadowFactory.js";
import { WaterDecorFactory } from "./WaterDecorFactory.js";
import { LotusPavilionFactory } from "./LotusPavilionFactory.js";
import { PondFrogFactory } from "./PondFrogFactory.js";
import { RiverLotusBuilder } from "./RiverLotusBuilder.js";

/**
 * Builds the widened 28m x 24m Lotus Carp Pond with ornate open-air Chua Sen pavilion,
 * railed timber bridge, mossy boulders, veined lotus pads, 6 free-roaming Koi, and 2 pond frogs.
 */
export class CarpPondZoneBuilder {
  /** Constructs the widened 2-layer pond, Chua Sen pavilion, bridge, koi, frogs, and shoreline blocking. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const pondZone = new THREE.Group();
    pondZone.position.set(-3, 0, 51.5);
    const outline = [[-13.8, -1.8], [-11.2, -9.2], [-0.5, -11.6], [10.8, -8.8], [13.8, 0.4], [10.6, 9.6], [-0.5, 11.6], [-11.4, 8.6], [-13.8, 3.2]];
    const bedMesh = CurvedPathBuilder.createOrganicPatch(outline, 0.055, TetWaterShaderFactory.createBedMaterial({ center: [-3, 51.5], radius: 14.5 }));
    const surfMesh = CurvedPathBuilder.createOrganicPatch(outline, 0.22, TetWaterShaderFactory.createSurfaceMaterial({ center: [-3, 51.5], radius: 14.5 }));
    surfMesh.renderOrder = 2; pondZone.add(bedMesh, surfMesh);
    TetWaterShaderFactory.registerWaterMesh(scene, bedMesh, "pond-bed");
    TetWaterShaderFactory.registerWaterMesh(scene, surfMesh, "pond");

    const lotusPads = this.addRocksAndLotus(pondZone);
    RiverLotusBuilder.populatePond(pondZone);
    WaterDecorFactory.populateUnderwaterBed(pondZone, [0, 0.2], 10.6, 3);

    const pavilion = LotusPavilionFactory.createPavilion(archFactory, lanternLights, swayTargets);
    pavilion.position.set(-0.5, 0, 0.3); pavilion.rotation.y = Math.PI; pondZone.add(pavilion);
    const bridge = LotusPavilionFactory.createRailedBridge(9.4, archFactory);
    bridge.position.set(-0.5, 0, -6.7); pondZone.add(bridge);

    (scene.userData.waterBlockZones ||= []).push({
      id: "carp-pond", type: "ellipse", cx: -3, cz: 51.5, rx: 12.2, rz: 10.4,
      walkableObbs: [
        { cx: -3.50, cz: 44.1, hx: 1.18, hz: 5.55, yaw: 0 },
        { cx: -3.50, cz: 51.8, hx: 2.55, hz: 2.55, yaw: 0 },
      ],
    });
    const carpList = this.createSwimmingCarp(scene);
    const frogs = [[0, 0.96], [2, 1.06], [4, 1.0], [6, 1.10]].map(([idx, sc]) => {
      const f = PondFrogFactory.createFrog(sc);
      f.userData.startPadIdx = idx; scene.add(f); return f;
    });
    scene.userData.pondWildlife = {
      carpList, frogs, lotusPads,
      bounds: { cx: -3, cz: 51.5, rx: 11.0, rz: 9.0, pavX: -3.5, pavZ: 51.8, pavR: 3.85 },
    };
    scene.userData.pondSkipObjects = [...frogs, ...lotusPads.map((p) => p.mesh)];
    scene.add(pondZone);
    return carpList;
  }

  /** Scatters 10 sunlit mossy shore boulders (keeping bridge approach open) and 9 veined lotus pads. */
  addRocksAndLotus(pondZone) {
    const rockCoords = [[-13.4, -2.0], [-10.8, -8.8], [-5.2, -10.8], [5.8, -10.4], [10.6, -8.2], [13.5, 0.4], [10.4, 9.2], [0.5, 11.4], [-11.0, 8.4], [-13.4, 3.6]];
    rockCoords.forEach(([x, z], idx) => {
      const rock = WaterDecorFactory.createMossyBoulder(0.92 + (idx % 3) * 0.16, idx + 1);
      rock.position.set(x, 0.24, z);
      const rockShadow = ContactShadowFactory.createDisc(1.20, 0.34, 0.068);
      rockShadow.position.set(x, 0.068, z); pondZone.add(rock, rockShadow);
    });
    const padCoords = [[-8.8, -5.2], [-10.2, 1.5], [-7.5, 7.6], [-2.2, 8.8], [5.8, 7.8], [9.6, 2.2], [8.5, -5.4], [-5.4, 5.2], [5.2, -3.5]];
    return padCoords.map(([lx, lz], idx) => {
      const r = 0.66 + (idx % 3) * 0.07, hasFlower = idx % 2 === 0;
      const lotus = WaterDecorFactory.createDetailedLotus(r, hasFlower);
      lotus.position.set(lx, 0.235, lz);
      const padShadow = ContactShadowFactory.createDisc(r + 0.09, 0.26, 0.068);
      padShadow.position.set(lx, 0.068, lz); pondZone.add(lotus, padShadow);
      const wx = -3 + lx, wz = 51.5 + lz, { flowerOffset: fo, perchOffset: po } = lotus.userData;
      return { mesh: lotus, x: wx, z: wz, radius: r, hasFlower, flowerX: wx + fo[0], flowerZ: wz + fo[1], perchX: wx + po[0], perchZ: wz + po[1], bobPhase: idx * 1.15, dip: 0 };
    });
  }

  /** Spawns 6 high-detail koi around open water clear of the Chua Sen plinth. */
  createSwimmingCarp(scene) {
    const variants = ["orange", "kohaku", "sanke", "gold", "kohaku", "sanke"];
    return variants.map((v, i) => {
      const carp = CarpFishFactory.createCarp(v, 0.92 + (i % 3) * 0.16);
      carp.add(ContactShadowFactory.createDisc(0.28, 0.36, -0.068));
      const a = (i / variants.length) * Math.PI * 2 + 0.3, r = 5.4 + (i % 3) * 1.2;
      carp.position.set(-3 + Math.cos(a) * r, 0.135, 51.5 + Math.sin(a) * r);
      Object.assign(carp.userData, { angle: a, radius: r, speed: 0.36, wiggleOffset: i * 1.3 });
      scene.add(carp);
      return carp;
    });
  }
}
