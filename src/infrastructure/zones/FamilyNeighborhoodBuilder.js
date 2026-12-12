import * as THREE from "three";
import { ProceduralTextureFactory } from "../ProceduralTextureFactory.js";
import { FoliagePropFactory } from "../FoliagePropFactory.js";
import { TetArchitectureDecorFactory } from "../TetArchitectureDecorFactory.js";
import { TetStreetDecorFactory } from "../TetStreetDecorFactory.js";
import { FamilyHomeDefinition } from "../../domain/FamilyHomeDefinition.js";

const HOME_SIGNS = [
  "XUÂN ĐOÀN VIÊN", "AN KHANG THỊNH VƯỢNG", "VẠN SỰ NHƯ Ý",
  "PHÚC LỘC ĐẦY NHÀ", "TẤN TÀI TẤN LỘC", "CHÚC MỪNG NĂM MỚI",
];

/** Builds 6 walled extended-family and friend homesteads rich with Vietnamese Tet couplets, plaques, and flowers. */
export class FamilyNeighborhoodBuilder {
  /** Constructs walled homesteads for Grandparents, Uncles, Aunts, and Friends. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const homes = FamilyHomeDefinition.getAllHomes();
    const yardMat = new THREE.MeshStandardMaterial({ map: ProceduralTextureFactory.createRedBrickTexture(5, 5), roughness: 0.88 });
    homes.forEach((cfg, idx) => {
      scene.add(this.createWalledHomestead(cfg, idx, yardMat, archFactory, lanternLights, swayTargets, idx % 2 === 0));
    });
  }

  /** Creates a family homestead enclosed by 4-sided brick walls, Tet gate decor, and blossom tree. */
  createWalledHomestead(cfg, idx, yardMat, archFactory, lanternLights, swayTargets, withLight) {
    const plot = new THREE.Group();
    plot.position.set(cfg.x, 0, cfg.z); plot.rotation.y = cfg.rotY;
    const yardW = cfg.w + 4.4, yardD = cfg.d + 6.4;
    const yard = new THREE.Mesh(new THREE.BoxGeometry(yardW, 0.08, yardD), yardMat);
    yard.position.set(0, 0.04, 0.8); yard.receiveShadow = true; plot.add(yard);

    const signText = HOME_SIGNS[idx % HOME_SIGNS.length];
    const house = archFactory.createTraditionalHouse({ width: cfg.w, depth: cfg.d, wallHeight: cfg.h, plaqueTitle: signText });
    house.position.set(0, 0.08, -1.8); plot.add(house);

    this.addFullBrickEnclosure(plot, yardW, yardD, signText, archFactory, swayTargets);
    const bunting = TetArchitectureDecorFactory.createVerandaTetBunting(cfg.w * 0.90);
    bunting.position.set(0, cfg.h + 0.44, cfg.d / 2 - 1.46); plot.add(bunting);

    const tree = FoliagePropFactory.createBlossomTree(cfg.treeColor, 0.85);
    tree.position.set(cfg.w / 2 + 0.5, 0.08, 2.2); plot.add(tree);
    for (const side of [-1, 1]) {
      const pot = TetStreetDecorFactory.createMarigoldPot();
      pot.position.set(side * 2.05, 0.08, 0.8 + yardD / 2 - 0.85); plot.add(pot);
    }
    const lantern = archFactory.createRedLantern(lanternLights, swayTargets, withLight);
    lantern.position.set(0, cfg.h + 0.45, cfg.d / 2 - 1.3); plot.add(lantern);
    return plot;
  }

  /** Builds a complete 4-sided brick wall with painted Hoanh Phi gate roof, couplets, and firecracker tassel. */
  addFullBrickEnclosure(plot, yardW, yardD, signText, archFactory, swayTargets) {
    const backZ = 0.8 - yardD / 2, frontZ = 0.8 + yardD / 2, segLen = (yardW - 2.6) / 2;
    const backWall = archFactory.createBrickWall(yardW + 0.2, 1.25); backWall.position.set(0, 0.06, backZ); plot.add(backWall);

    const gateCpl = TetArchitectureDecorFactory.createPaintedCoupletPair("Xuân An Khang", "Tết Sum Vầy", 1.35, 0.22);
    gateCpl.left.position.set(-1.4, 1.25, frontZ + 0.30); gateCpl.right.position.set(1.4, 1.25, frontZ + 0.30);
    plot.add(gateCpl.left, gateCpl.right);

    for (const side of [-1, 1]) {
      const sideWall = archFactory.createBrickWall(yardD, 1.25);
      sideWall.rotation.y = Math.PI / 2; sideWall.position.set(side * (yardW / 2), 0.06, 0.8); plot.add(sideWall);
      const frontSeg = archFactory.createBrickWall(segLen, 1.25);
      frontSeg.position.set(side * (1.3 + segLen / 2), 0.06, frontZ); plot.add(frontSeg);
      const gatePillar = new THREE.Mesh(archFactory.createBrickBoxGeo(0.55, 2.45, 0.55), archFactory.brickWallMaterial);
      gatePillar.position.set(side * 1.4, 1.28, frontZ); gatePillar.castShadow = true; plot.add(gatePillar);
    }
    archFactory.addBrickCornerPillars(plot, [[-yardW / 2, backZ], [yardW / 2, backZ], [-yardW / 2, frontZ], [yardW / 2, frontZ]], 0.06, 1.25);
    const gateRoof = archFactory.createCurvedRoof(3.6, 1.5, 0.85, 1);
    gateRoof.position.set(0, 2.52, frontZ); plot.add(gateRoof);
    const gateBoard = TetArchitectureDecorFactory.createPaintedSignboard(signText, 2.55, 0.44);
    gateBoard.position.set(0, 2.26, frontZ + 0.30); plot.add(gateBoard);
    const fc = TetArchitectureDecorFactory.createFirecrackerString(swayTargets);
    fc.position.set(1.18, 2.15, frontZ + 0.12); plot.add(fc);
  }
}
