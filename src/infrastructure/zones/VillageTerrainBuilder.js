import * as THREE from "three";
import { VillageBaseLawnMaterialFactory } from "../VillageBaseLawnMaterialFactory.js";
import { RoadSurfaceTextureFactory } from "../RoadSurfaceTextureFactory.js";
import { VillageFloraFactory } from "../VillageFloraFactory.js";
import { GrassTerrainTextureFactory } from "../GrassTerrainTextureFactory.js";
import { MeadowBoundaryMask } from "../MeadowBoundaryMask.js";
import { MeadowFeatheredPatchBuilder } from "../MeadowFeatheredPatchBuilder.js";
import { InteractiveGrassSystem } from "../InteractiveGrassSystem.js";
import { VillageGroundDetailBuilder } from "./VillageGroundDetailBuilder.js";
import { VillageFireflySystem } from "../VillageFireflySystem.js";
import { VillageDayWildlifeSystem } from "../VillageDayWildlifeSystem.js";
import { VillageRoadNetwork } from "../VillageRoadNetwork.js";
import { VillageCountrysideBackdropBuilder } from "../VillageCountrysideBackdropBuilder.js";
import { VillageCoconutBuilder } from "./VillageCoconutBuilder.js";

export const VILLAGE_TREE_COORDS = [
  [-26, -66], [18, -66], [70, -58], [-74, -12], [74, -14],
  [-72, 24], [74, 24], [-28, 70], [-20, -26], [20, -30],
  [-20, 20], [20, 20], [12, -40], [-20, -44], [40, -20], [-40, -18],
];

/**
 * Builds the countryside terrain, feathered meadows, connected brick roads, rice paddies, turf, fireflies, and trees.
 */
export class VillageTerrainBuilder {
  /** Adds 360x360 terrain, outer rice paddies, feathered meadows, curbed roads, grass, fireflies, and trees. */
  build(scene) {
    const groundMat = VillageBaseLawnMaterialFactory.createMaterial();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    VillageCountrysideBackdropBuilder.build(scene);
    this.addOrganicGrassIslands(scene);
    this.addWindingRoads(scene);
    scene.userData.interactiveGrass = new InteractiveGrassSystem(scene);
    VillageGroundDetailBuilder.build(scene, VILLAGE_TREE_COORDS);
    scene.userData.fireflies = new VillageFireflySystem(scene, VILLAGE_TREE_COORDS);
    scene.userData.dayWildlife = new VillageDayWildlifeSystem(scene);
    this.addVillageTrees(scene);
    VillageCoconutBuilder.populate(scene);
  }

  /** Places soft feathered grass meadows beneath gardens, groves, temple grounds, and pond banks. */
  addOrganicGrassIslands(scene) {
    for (const z of MeadowBoundaryMask.getZones()) {
      scene.add(MeadowFeatheredPatchBuilder.createFeatheredMeadow(
        z.outline, 0.03,
        GrassTerrainTextureFactory.createMeadowMaterial(z.variant),
        GrassTerrainTextureFactory.createFeatheredBorderMaterial(z.variant)
      ));
    }
  }

  /** Constructs the seamless world-textured packed-earth village avenue and footpath network. */
  addWindingRoads(scene) {
    VillageRoadNetwork.buildRoads(scene, RoadSurfaceTextureFactory.createSeamlessLaneMaterial());
  }

  /** Scatters natural branching village trees around lanes and outer village borders. */
  addVillageTrees(scene) {
    for (const [x, z] of VILLAGE_TREE_COORDS) {
      const tree = VillageFloraFactory.createVillageTree(0.95 + Math.random() * 0.45);
      tree.position.set(x, 0, z); scene.add(tree);
    }
  }
}
