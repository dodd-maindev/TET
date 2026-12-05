import * as THREE from "three";
import { ProceduralTextureFactory } from "../ProceduralTextureFactory.js";
import { CurvedPathBuilder } from "../CurvedPathBuilder.js";
import { VillageFloraFactory } from "../VillageFloraFactory.js";
import { WildGrassFactory } from "../WildGrassFactory.js";
import { GrassTerrainTextureFactory } from "../GrassTerrainTextureFactory.js";

/**
 * Builds the spacious village terrain, organic grass lawns, winding brick roads, and trees.
 */
export class VillageTerrainBuilder {
  /** Adds expanded 360x360 folk-art terrain, grass islands, winding brick roads, and trees. */
  build(scene) {
    const groundMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextureFactory.createPaperGroundTexture(),
      roughness: 0.94,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    this.addOrganicGrassIslands(scene);
    this.addWindingRoads(scene);
    scene.add(WildGrassFactory.createInstancedWildGrass(460));
    this.addVillageTrees(scene);
  }

  /** Places soft textured grass meadows beneath gardens, groves, and temple grounds. */
  addOrganicGrassIslands(scene) {
    const grassMat = GrassTerrainTextureFactory.createMeadowMaterial("lush");
    const lightGrassMat = GrassTerrainTextureFactory.createMeadowMaterial("sunlit");

    const patches = [
      [grassMat, [[-74, -56], [-44, -62], [-30, -38], [-40, -20], [-66, -22], [-76, -38]]],
      [grassMat, [[32, -62], [68, -64], [74, -36], [58, -22], [36, -30]]],
      [lightGrassMat, [[-72, 30], [-30, 32], [-26, 66], [-54, 72], [-76, 52]]],
      [lightGrassMat, [[-22, 28], [20, 28], [22, 66], [-6, 70], [-26, 52]]],
    ];
    for (const [mat, pts] of patches) scene.add(CurvedPathBuilder.createOrganicPatch(pts, 0.03, mat));
  }

  /** Constructs curving red-brick main roads and narrow village alleys connecting all zones. */
  addWindingRoads(scene) {
    const brickMat = new THREE.MeshStandardMaterial({ map: ProceduralTextureFactory.createRedBrickTexture(1, 1), roughness: 0.86 });
    const stoneLaneMat = new THREE.MeshStandardMaterial({ color: 0xcab896, roughness: 0.9 });
    const mainRoads = [
      [[-4, -84], [-4, -60], [-10, -34], [0, -10], [5, 14], [-3, 34]],
      [[-56, 8], [-32, 6], [0, -2], [26, 8], [54, 4]],
      [[-54, -40], [-28, -48], [-4, -54], [24, -48], [52, -44]],
      [[-48, 48], [-26, 40], [-3, 34], [22, 40], [42, 48]],
    ];
    for (const pts of mainRoads) scene.add(CurvedPathBuilder.createCurvedRoad(pts, 3.2, 0.06, brickMat, 60));
    const alleys = [
      [[-54, -40], [-62, -16], [-56, 8], [-58, 30], [-48, 48]], [[52, -44], [60, -20], [54, 4], [54, 26], [42, 46]],
      [[-28, -22], [-26, -10], [-32, 6]], [[26, -24], [28, -10], [26, 8]],
      [[-26, 22], [-30, 32], [-26, 40]], [[26, 24], [30, 34], [22, 40]],
    ];
    for (const pts of alleys) scene.add(CurvedPathBuilder.createCurvedRoad(pts, 2.0, 0.05, stoneLaneMat, 40));
  }

  /** Scatters natural branching village trees around lanes and outer village borders. */
  addVillageTrees(scene) {
    const treeCoords = [
      [-26, -66], [18, -66], [70, -58], [-74, -12], [74, -14],
      [-72, 24], [74, 24], [-28, 70], [-20, -26], [20, -30],
      [-20, 20], [20, 20], [12, -40], [-20, -44], [40, -20], [-40, -18],
    ];
    for (const [x, z] of treeCoords) {
      const tree = VillageFloraFactory.createVillageTree(0.95 + Math.random() * 0.45);
      tree.position.set(x, 0, z);
      scene.add(tree);
    }
  }
}
