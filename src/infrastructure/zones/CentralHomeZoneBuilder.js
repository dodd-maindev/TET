import * as THREE from "three";
import { ProceduralTextureFactory } from "../ProceduralTextureFactory.js";
import { HouseArchitectureTextureFactory } from "../HouseArchitectureTextureFactory.js";
import { TetArchitectureDecorFactory } from "../TetArchitectureDecorFactory.js";
import { TetStreetDecorFactory } from "../TetStreetDecorFactory.js";
import { FoliagePropFactory } from "../FoliagePropFactory.js";
import { CourtyardStoneTeaSetFactory } from "./CourtyardStoneTeaSetFactory.js";

/** Builds the central Character Home zone (Nha nhan vat) with lush Tet gate & courtyard decor. */
export class CentralHomeZoneBuilder {
  /** Constructs the 3-compartment house, brick yard, walls, couplets, firecrackers, Banh Chung pot, and flora. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const group = new THREE.Group();
    group.position.set(0, 0, -1); group.rotation.y = Math.PI + 0.04;
    const yardMat = new THREE.MeshStandardMaterial({ map: ProceduralTextureFactory.createRedBrickTexture(6, 5), roughness: 0.85 });
    const yard = new THREE.Mesh(new THREE.BoxGeometry(15, 0.1, 13.5), yardMat);
    yard.position.y = 0.05; yard.receiveShadow = true; group.add(yard);

    const house = archFactory.createTraditionalHouse({ width: 9.8, depth: 5.0, wallHeight: 2.8, plaqueTitle: "GIA ĐẠO BÌNH AN" });
    house.position.set(0, 0.1, -3.4); group.add(house);

    this.addGardenWalls(group, archFactory);
    this.addCoupletsLanternsAndBunting(group, archFactory, lanternLights, swayTargets);
    this.addFrontDoors(group, scene);
    this.addCourtyardProps(group, scene);
    scene.add(group);
  }

  /** Adds hinged wooden double doors with brass rings, lucky diamond PHUC seals, and interior glow. */
  addFrontDoors(group, scene) {
    const doorWood = new THREE.MeshStandardMaterial({ map: HouseArchitectureTextureFactory.createTimberGrainTexture(), roughness: 0.62 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.3 });
    const sealMat = new THREE.MeshBasicMaterial({ map: HouseArchitectureTextureFactory.createLuckySealTexture(), transparent: true });
    const recess = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 2.16), new THREE.MeshBasicMaterial({ color: 0xffc878 }));
    recess.position.set(0, 1.73, -0.84); group.add(recess);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.12, 0.14), doorWood); lintel.position.set(0, 2.84, -0.78); group.add(lintel);
    const makeLeaf = (side) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.22, 0.14), doorWood); jamb.position.set(side * 0.83, 1.75, -0.78); group.add(jamb);
      const pivot = new THREE.Group(); pivot.position.set(side * 0.78, 0.65, -0.72);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.16, 0.08), doorWood); panel.position.set(-side * 0.38, 1.08, 0); pivot.add(panel);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), brass); ring.position.set(-side * 0.66, 1.05, 0.055); pivot.add(ring);
      const seal = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), sealMat); seal.position.set(-side * 0.38, 1.28, 0.045); pivot.add(seal);
      group.add(pivot); return pivot;
    };
    scene.userData.homeDoors = { leftPivot: makeLeaf(-1), rightPivot: makeLeaf(1) };
  }

  /** Encloses the courtyard with low weathered Vietnamese brick walls and a tiled Tet entrance gate. */
  addGardenWalls(group, archFactory) {
    const backWall = archFactory.createBrickWall(15.2, 1.3); backWall.position.set(0, 0.05, -6.7); group.add(backWall);
    for (const side of [-1, 1]) {
      const sideWall = archFactory.createBrickWall(13.4, 1.25); sideWall.rotation.y = Math.PI / 2; sideWall.position.set(side * 7.5, 0.05, 0); group.add(sideWall);
      const frontSeg = archFactory.createBrickWall(5.6, 1.25); frontSeg.position.set(side * 4.7, 0.05, 6.7); group.add(frontSeg);
      const post = new THREE.Mesh(archFactory.createBrickBoxGeo(0.6, 2.70, 0.6), archFactory.brickWallMaterial); post.position.set(side * 1.9, 1.35, 6.7); group.add(post);
    }
    archFactory.addBrickCornerPillars(group, [[-7.5, -6.7], [7.5, -6.7], [-7.5, 6.7], [7.5, 6.7]], 0.05, 1.25);
    const gateRoof = archFactory.createCurvedRoof(4.6, 1.8, 1.0, 1); gateRoof.position.set(0, 2.74, 6.7); group.add(gateRoof);
    const gateSign = TetArchitectureDecorFactory.createPaintedSignboard("CHÚC MỪNG NĂM MỚI", 3.15, 0.48);
    gateSign.position.set(0, 2.46, 7.03); group.add(gateSign);
  }

  /** Adds painted veranda & gate couplets, veranda bunting garland, firecracker tassels, and lanterns. */
  addCoupletsLanternsAndBunting(group, archFactory, lanternLights, swayTargets) {
    const porchCpl = TetArchitectureDecorFactory.createPaintedCoupletPair("Tết Đến Xuân Về", "Gia Đạo Bình An", 1.85, 0.30);
    porchCpl.left.position.set(-1.9, 1.85, -0.55); porchCpl.right.position.set(1.9, 1.85, -0.55); group.add(porchCpl.left, porchCpl.right);
    const gateCpl = TetArchitectureDecorFactory.createPaintedCoupletPair("An Khang Thịnh Vượng", "Vạn Sự Như Ý", 1.45, 0.24);
    gateCpl.left.position.set(-1.9, 1.38, 7.02); gateCpl.right.position.set(1.9, 1.38, 7.02); group.add(gateCpl.left, gateCpl.right);

    const bunting = TetArchitectureDecorFactory.createVerandaTetBunting(9.0);
    bunting.position.set(0, 3.16, -0.56); group.add(bunting);
    const isMobile = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches));
    for (const x of [-1.9, 1.9]) {
      const lantern = archFactory.createRedLantern(lanternLights, swayTargets, !isMobile || x < 0);
      lantern.position.set(x * 1.65, 2.85, -0.2); group.add(lantern);
      const fc = TetArchitectureDecorFactory.createFirecrackerString(swayTargets);
      fc.position.set(x * 1.18, 2.58, 6.75); group.add(fc);
    }
  }

  /** Adds apricot/peach trees, kumquat & marigold pots, stone tea set, and Banh Chung boiling corner. */
  addCourtyardProps(group, scene) {
    const maiTree = FoliagePropFactory.createBlossomTree(0xfacc15, 1.0); maiTree.position.set(-5.2, 0.1, 2.2); group.add(maiTree);
    const daoTree = FoliagePropFactory.createBlossomTree(0xf472b6, 1.05); daoTree.position.set(5.85, 0.1, 0.25); group.add(daoTree);
    for (const x of [-4.2, 4.2]) {
      const kumquat = FoliagePropFactory.createKumquatTree(); kumquat.scale.setScalar(0.65); kumquat.position.set(x, 0.1, 5.85); group.add(kumquat);
      const pot = TetStreetDecorFactory.createMarigoldPot(); pot.position.set(x * 1.18, 0.1, 5.45); group.add(pot);
    }
    const banhChung = TetArchitectureDecorFactory.createBanhChungPotCorner();
    banhChung.position.set(-5.9, 0.1, -4.8); group.add(banhChung);
    CourtyardStoneTeaSetFactory.attachToCourtyard(group, scene);
  }
}
