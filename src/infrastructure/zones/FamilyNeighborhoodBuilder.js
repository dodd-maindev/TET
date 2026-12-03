import * as THREE from "three";
import { ProceduralTextureFactory } from "../ProceduralTextureFactory.js";
import { FoliagePropFactory } from "../FoliagePropFactory.js";
import { FamilyHomeDefinition } from "../../domain/FamilyHomeDefinition.js";

/**
 * Builds 6 walled extended-family and friend homesteads across the expanded Tet village.
 */
export class FamilyNeighborhoodBuilder {
  /** Constructs walled homesteads for Grandparents, Uncles, Aunts, and Friends. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const homes = FamilyHomeDefinition.getAllHomes();

    const yardMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextureFactory.createRedBrickTexture(5, 5), roughness: 0.88,
    });

    homes.forEach((cfg, idx) => {
      scene.add(this.createWalledHomestead(cfg, yardMat, archFactory, lanternLights, swayTargets, idx % 2 === 0));
    });
  }

  /** Creates a family homestead enclosed by 4-sided brick walls and a roofed entrance gate. */
  createWalledHomestead(cfg, yardMat, archFactory, lanternLights, swayTargets, withLight) {
    const plot = new THREE.Group();
    plot.position.set(cfg.x, 0, cfg.z);
    plot.rotation.y = cfg.rotY;

    const yardW = cfg.w + 4.4;
    const yardD = cfg.d + 6.4;
    const yard = new THREE.Mesh(new THREE.BoxGeometry(yardW, 0.08, yardD), yardMat);
    yard.position.set(0, 0.04, 0.8);
    yard.receiveShadow = true;
    plot.add(yard);

    const house = archFactory.createTraditionalHouse({ width: cfg.w, depth: cfg.d, wallHeight: cfg.h });
    house.position.set(0, 0.08, -1.8);
    plot.add(house);

    this.addFullBrickEnclosure(plot, yardW, yardD, archFactory);

    const tree = FoliagePropFactory.createBlossomTree(cfg.treeColor, 0.85);
    tree.position.set(cfg.w / 2 + 0.5, 0.08, 2.2);
    plot.add(tree);

    const lantern = archFactory.createRedLantern(lanternLights, swayTargets, withLight);
    lantern.position.set(0, cfg.h + 0.45, cfg.d / 2 - 1.3);
    plot.add(lantern);
    return plot;
  }

  /** Builds a complete 4-sided low brick wall with twin gate pillars and small tiled roof. */
  addFullBrickEnclosure(plot, yardW, yardD, archFactory) {
    const backZ = 0.8 - yardD / 2;
    const frontZ = 0.8 + yardD / 2;

    const backWall = archFactory.createBrickWall(yardW + 0.2, 1.25);
    backWall.position.set(0, 0.06, backZ);
    plot.add(backWall);

    const segLen = (yardW - 2.6) / 2;
    for (const side of [-1, 1]) {
      const sideWall = archFactory.createBrickWall(yardD, 1.25);
      sideWall.rotation.y = Math.PI / 2;
      sideWall.position.set(side * (yardW / 2), 0.06, 0.8);
      plot.add(sideWall);

      const frontSeg = archFactory.createBrickWall(segLen, 1.2);
      frontSeg.position.set(side * (1.3 + segLen / 2), 0.06, frontZ);
      plot.add(frontSeg);

      const gatePillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.2, 0.55), archFactory.brickWallMaterial);
      gatePillar.position.set(side * 1.4, 1.15, frontZ);
      gatePillar.castShadow = true;
      plot.add(gatePillar);
    }

    const gateRoof = archFactory.createCurvedRoof(3.6, 1.5, 0.85, 1);
    gateRoof.position.set(0, 2.25, frontZ);
    plot.add(gateRoof);
  }
}
