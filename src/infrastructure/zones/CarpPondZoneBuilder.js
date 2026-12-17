import * as THREE from "three";
import { CarpFishFactory } from "../CarpFishFactory.js";
import { LotusPavilionFactory } from "./LotusPavilionFactory.js";
import { PondFrogFactory } from "./PondFrogFactory.js";
import { RiverLotusBuilder } from "./RiverLotusBuilder.js";
import { UnderwaterFloraBuilder } from "./UnderwaterFloraBuilder.js";
import { WaterBodyBuilder } from "./WaterBodyBuilder.js";
import { PondRockAndLotusBuilder } from "./PondRockAndLotusBuilder.js";
import { WildlifeEntity } from "../../domain/entity/WildlifeEntity.js";

const ORIGIN = [-3, 51.5];

/**
 * Builds the 28m x 24m Lotus Carp Pond as a real-depth basin (wading shelf, sloping banks, ~1m deep
 * centre) with the open-air Chua Sen pavilion, railed bridge, rooted boulders, lily pads, koi, and frogs.
 */
export class CarpPondZoneBuilder {
  /** Builds the pond basin, pavilion, bridge, wildlife, and shoreline blocking. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const pondZone = new THREE.Group();
    pondZone.position.set(ORIGIN[0], 0, ORIGIN[1]);
    const outline = [[-13.8, -1.8], [-11.2, -9.2], [-0.5, -11.6], [10.8, -8.8], [13.8, 0.4], [10.6, 9.6], [-0.5, 11.6], [-11.4, 8.6], [-13.8, 3.2]];
    const body = WaterBodyBuilder.build(scene, pondZone, {
      tag: "pond", outline, offset: ORIGIN, surfaceY: 0.22,
      maxDepth: 0.95, rampWidth: 1.8, absorb: 0.38, flowDir: [0.55, 0.35], shoreMax: 7, resolution: 80,
    });
    const lotusPads = PondRockAndLotusBuilder.build(scene, pondZone, body, ORIGIN);
    RiverLotusBuilder.populatePond(pondZone);
    UnderwaterFloraBuilder.populateAquaticLife(scene, pondZone, {
      centerLocal: [0, 0.2], maxRadius: 10.6, waterY: 0.22, seedBase: 3, plantCount: 60, stoneCount: 46,
      bedY: (lx, lz) => body.sampleBedY(ORIGIN[0] + lx, ORIGIN[1] + lz),
      excludeFn: (lx, lz) => Math.hypot(lx + 0.5, lz - 0.3) < 3.6 || (Math.abs(lx + 0.5) < 1.6 && lz < -1.2 && lz > -11.2),
    });
    const pavilion = LotusPavilionFactory.createPavilion(archFactory, lanternLights, swayTargets);
    pavilion.position.set(-0.5, 0, 0.3); pavilion.rotation.y = Math.PI; pondZone.add(pavilion);
    const bridge = LotusPavilionFactory.createRailedBridge(9.4, archFactory);
    bridge.position.set(-0.5, 0, -6.7); pondZone.add(bridge);
    scene.add(pondZone);
    WaterBodyBuilder.extendToBed(pavilion, body); WaterBodyBuilder.extendToBed(bridge, body);
    WaterBodyBuilder.markUnderwater(pondZone);

    (scene.userData.waterBlockZones ||= []).push({
      id: "carp-pond", type: "ellipse", cx: -3, cz: 51.5, rx: 12.2, rz: 10.4,
      walkableObbs: [
        { cx: -3.50, cz: 44.1, hx: 1.18, hz: 5.55, yaw: 0 },
        { cx: -3.50, cz: 51.8, hx: 2.55, hz: 2.55, yaw: 0 },
      ],
    });
    const carpList = this.createSwimmingCarp(scene);
    const frogs = [[0, 0.96], [2, 1.06], [4, 1.0], [6, 1.10]].map(([idx, sc], i) => {
      const f = PondFrogFactory.createFrog(sc);
      f.userData.startPadIdx = idx; new WildlifeEntity({ id: `pond-frog-${i}`, species: "frog", medium: "water", meshRoot: f, radius: 0.14 }); scene.add(f); WaterBodyBuilder.markUnderwater(f); return f;
    });
    scene.userData.pondWildlife = {
      carpList, frogs, lotusPads,
      bounds: {
        cx: -3, cz: 51.5, rx: 11.0, rz: 9.0, pavX: -3.5, pavZ: 51.8, pavR: 3.85,
        boulders: [[-10.8, 55.3, 1.05], [4.2, 56.1, 1.05], [4.6, 49.5, 1.05], [-10.2, 49.0, 1.05]],
        sampleBedY: body.sampleBedY, surfaceY: 0.22,
      },
    };
    scene.userData.pondSkipObjects = [...frogs, ...lotusPads.map((p) => p.mesh)];
    return carpList;
  }

  /** Spawns 9 vibrant plump koi (Orange, Gold, Kohaku, Sanke, Calico, Asagi) clear of the pavilion. */
  createSwimmingCarp(scene) {
    const variants = ["orange", "gold", "kohaku", "sanke", "calico", "asagi", "kohaku", "gold", "orange"];
    return variants.map((v, i) => {
      const carp = CarpFishFactory.createCarp(v, 0.94 + (i % 3) * 0.08);
      const a = (i / variants.length) * Math.PI * 2 + 0.3, r = 5.2 + (i % 3) * 1.25;
      carp.position.set(ORIGIN[0] + Math.cos(a) * r, 0.072, ORIGIN[1] + Math.sin(a) * r);
      Object.assign(carp.userData, { angle: a, radius: r, speed: 0.36, wiggleOffset: i * 1.3 });
      new WildlifeEntity({ id: `pond-koi-${i}`, species: v, medium: "water", meshRoot: carp, radius: 0.24 });
      WaterBodyBuilder.markUnderwater(carp, true);
      scene.add(carp);
      return carp;
    });
  }
}
