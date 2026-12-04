import * as THREE from "three";
import { ProceduralTextureFactory } from "../ProceduralTextureFactory.js";
import { FoliagePropFactory } from "../FoliagePropFactory.js";

/**
 * Builds the central Character Home zone (Nha nhan vat) enclosed by a brick garden wall.
 */
export class CentralHomeZoneBuilder {
  /** Constructs the 3-compartment house, brick yard, walls, couplets, and Tet flora. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const group = new THREE.Group();
    group.position.set(0, 0, -1);
    group.rotation.y = Math.PI + 0.04;

    const yardMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextureFactory.createRedBrickTexture(6, 5),
      roughness: 0.85,
    });
    const yard = new THREE.Mesh(new THREE.BoxGeometry(15, 0.1, 13.5), yardMat);
    yard.position.y = 0.05;
    yard.receiveShadow = true;
    group.add(yard);

    const house = archFactory.createTraditionalHouse({ width: 9.8, depth: 5.0, wallHeight: 2.8 });
    house.position.set(0, 0.1, -3.4);
    group.add(house);

    this.addGardenWalls(group, archFactory);
    this.addCoupletsAndLanterns(group, archFactory, lanternLights, swayTargets);
    this.addFrontDoors(group, scene);
    this.addCourtyardProps(group);
    scene.add(group);
  }

  /** Adds hinged Vietnamese wooden double doors with brass handles & warm interior glow at the house entrance. */
  addFrontDoors(group, scene) {
    const doorWood = new THREE.MeshStandardMaterial({ color: 0x5c2612, roughness: 0.58 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.3 });
    const recess = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 2.16), new THREE.MeshBasicMaterial({ color: 0xffc878 }));
    recess.position.set(0, 1.73, -0.84); group.add(recess);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.12, 0.14), doorWood); lintel.position.set(0, 2.84, -0.78); group.add(lintel);
    const makeLeaf = (side) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.22, 0.14), doorWood); jamb.position.set(side * 0.83, 1.75, -0.78); group.add(jamb);
      const pivot = new THREE.Group(); pivot.position.set(side * 0.78, 0.65, -0.72);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.16, 0.08), doorWood); panel.position.set(-side * 0.38, 1.08, 0); pivot.add(panel);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), brass); ring.position.set(-side * 0.66, 1.05, 0.055); pivot.add(ring);
      group.add(pivot); return pivot;
    };
    scene.userData.homeDoors = { leftPivot: makeLeaf(-1), rightPivot: makeLeaf(1) };
  }

  /** Encloses the courtyard with low weathered Vietnamese brick walls and front gate opening. */
  addGardenWalls(group, archFactory) {
    const backWall = archFactory.createBrickWall(15.2, 1.3);
    backWall.position.set(0, 0.05, -6.7);
    group.add(backWall);

    for (const side of [-1, 1]) {
      const sideWall = archFactory.createBrickWall(13.4, 1.25);
      sideWall.rotation.y = Math.PI / 2;
      sideWall.position.set(side * 7.5, 0.05, 0);
      group.add(sideWall);

      const frontSeg = archFactory.createBrickWall(5.2, 1.2);
      frontSeg.position.set(side * 4.9, 0.05, 6.7);
      group.add(frontSeg);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.5, 0.6), archFactory.brickWallMaterial);
      post.position.set(side * 1.9, 1.25, 6.7);
      group.add(post);
    }

    const gateRoof = archFactory.createCurvedRoof(4.6, 1.8, 1.0, 1);
    gateRoof.position.set(0, 2.55, 6.7);
    group.add(gateRoof);
  }

  /** Adds red Tet couplets and warm glowing lanterns to the front veranda and gate. */
  addCoupletsAndLanterns(group, archFactory, lanternLights, swayTargets) {
    const coupletMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 });
    for (const x of [-1.9, 1.9]) {
      const couplet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.9, 0.06), coupletMat);
      couplet.position.set(x, 1.85, -0.55);
      group.add(couplet);

      const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
      lantern.position.set(x * 1.65, 2.85, -0.2);
      group.add(lantern);
    }
  }

  /** Adds apricot/peach trees, kumquat pots, and a stone tea table in the courtyard. */
  addCourtyardProps(group) {
    const maiTree = FoliagePropFactory.createBlossomTree(0xfacc15, 1.0);
    maiTree.position.set(-5.2, 0.1, 2.2);
    group.add(maiTree);

    const daoTree = FoliagePropFactory.createBlossomTree(0xf472b6, 1.05);
    daoTree.position.set(5.2, 0.1, 2.0);
    group.add(daoTree);

    for (const x of [-2.4, 2.4]) {
      const kumquat = FoliagePropFactory.createKumquatTree();
      kumquat.scale.setScalar(0.65);
      kumquat.position.set(x, 0.1, 5.8);
      group.add(kumquat);
    }

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.8 });
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.66, 0.65, 14), stoneMat);
    table.position.set(2.3, 0.42, 3.0); table.castShadow = true; group.add(table);
    for (const sx of [1.15, 3.45]) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.44, 12), stoneMat);
      stool.position.set(sx, 0.32, 3.0); stool.castShadow = true; group.add(stool);
    }
  }
}
