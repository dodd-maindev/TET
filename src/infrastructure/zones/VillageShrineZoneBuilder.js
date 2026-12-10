import * as THREE from "three";
import { VillageFloraFactory } from "../VillageFloraFactory.js";
import { TetArchitectureDecorFactory } from "../TetArchitectureDecorFactory.js";

/**
 * Builds the Village Temple/Shrine (Chua / Mieu lang) at (52, -44) with Tam Quan gate, painted plaque & Banyan.
 */
export class VillageShrineZoneBuilder {
  /** Constructs the 3-tier temple, enclosing walls, ornate temple gate, Cay Neu, and Giant Banyan. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const zone = new THREE.Group();
    zone.position.set(52, 0, -44); zone.rotation.y = Math.PI + 0.35;

    const yard = new THREE.Mesh(new THREE.BoxGeometry(19, 0.35, 19), archFactory.stoneMaterial);
    yard.position.y = 0.175; yard.receiveShadow = true; zone.add(yard);

    const shrine = archFactory.createTraditionalHouse({
      width: 7.4, depth: 5.8, wallHeight: 2.8, roofTiers: 3, crimsonPillars: true, plaqueTitle: "PHÚC ÂM THỔ ĐỊA",
    });
    shrine.position.set(0, 0.35, -4.2); zone.add(shrine);

    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 1.05, 12), archFactory.stoneMaterial);
    burner.position.set(0, 0.88, 2.2); zone.add(burner);

    this.addTempleGateAndWalls(zone, archFactory, lanternLights, swayTargets);
    this.addCayNeuAndGiantBanyan(zone, archFactory, lanternLights, swayTargets);
    scene.add(zone);
  }

  /** Adds brick enclosure walls and an ornate Tam Quan temple gate with painted signboard & couplets. */
  addTempleGateAndWalls(zone, archFactory, lanternLights, swayTargets) {
    const backWall = archFactory.createBrickWall(19.2, 1.45);
    backWall.position.set(0, 0.3, -9.5); zone.add(backWall);

    for (const side of [-1, 1]) {
      const sideWall = archFactory.createBrickWall(19.0, 1.45);
      sideWall.rotation.y = Math.PI / 2; sideWall.position.set(side * 9.5, 0.3, 0); zone.add(sideWall);
      const frontSeg = archFactory.createBrickWall(5.2, 1.45);
      frontSeg.position.set(side * 6.9, 0.3, 9.5); zone.add(frontSeg);

      for (const [px, h] of [[2.1, 4.4], [4.2, 3.3]]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.85, h, 0.85), archFactory.brickWallMaterial);
        pillar.position.set(side * px, 0.3 + h / 2, 9.5); pillar.castShadow = true; zone.add(pillar);
      }
      const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
      lantern.position.set(side * 2.1, 3.6, 10.2); zone.add(lantern);
    }

    const gateRoof = archFactory.createCurvedRoof(6.6, 3.0, 1.8, 2);
    gateRoof.position.set(0, 4.7, 9.5); zone.add(gateRoof);
    const signboard = TetArchitectureDecorFactory.createPaintedSignboard("MIẾU THỔ ĐỊA", 2.9, 0.68);
    signboard.position.set(0, 4.3, 9.96); zone.add(signboard);
    const cpl = TetArchitectureDecorFactory.createPaintedCoupletPair("Thần Linh Phù Hộ", "Bản Thổ Bình An", 2.1, 0.30);
    cpl.left.position.set(-2.1, 2.4, 9.96); cpl.right.position.set(2.1, 2.4, 9.96);
    zone.add(cpl.left, cpl.right);
  }

  /** Adds the Tet Cay Neu pole inside the courtyard and a monumental Banyan tree before the gate. */
  addCayNeuAndGiantBanyan(zone, archFactory, lanternLights, swayTargets) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.12, 8.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.75 })
    );
    pole.position.set(5.5, 4.4, 2.5); zone.add(pole);
    const banner = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 0.05), archFactory.crimsonMaterial);
    banner.position.set(4.9, 6.8, 2.5); zone.add(banner);
    const topLantern = archFactory.createRedLantern(lanternLights, swayTargets, false);
    topLantern.position.set(4.9, 8.1, 2.5); zone.add(topLantern);

    const giantBanyan = VillageFloraFactory.createBanyanTree(1.38);
    giantBanyan.position.set(-7.5, 0, 14.5); zone.add(giantBanyan);
  }
}
