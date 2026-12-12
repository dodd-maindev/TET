import * as THREE from "three";
import { VillageFloraFactory } from "../VillageFloraFactory.js";
import { TetArchitectureDecorFactory } from "../TetArchitectureDecorFactory.js";

/**
 * Builds an ornate traditional Vietnamese Tam Quan Village Gate (Cong lang) with painted plaques & decorated Banyan.
 */
export class VillageGateZoneBuilder {
  /** Constructs the 3-arch brick gate, double signboard, couplets, roofs, and decorated Banyan tree. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const gate = new THREE.Group();
    gate.position.set(-4, 0, -60);
    const base = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.35, 3.2), archFactory.stoneMaterial);
    base.position.y = 0.175; base.receiveShadow = true; gate.add(base);

    for (const x of [-5.2, -2.5, 2.5, 5.2]) {
      const h = Math.abs(x) < 3.0 ? 5.2 : 3.8;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 1.3), archFactory.stoneMaterial);
      plinth.position.set(x, 0.55, 0); gate.add(plinth);
      const pillar = new THREE.Mesh(archFactory.createBrickBoxGeo(1.05, h, 1.05), archFactory.brickWallMaterial);
      pillar.position.set(x, 0.35 + h / 2, 0); pillar.castShadow = true; gate.add(pillar);
    }

    this.addSignboardAndCouplets(gate, archFactory);
    this.addRoofsAndWings(gate, archFactory, lanternLights, swayTargets);

    const banyan = VillageFloraFactory.createBanyanTree(1.3);
    banyan.position.set(-11.5, 0, 1.5);
    gate.add(banyan);
    scene.add(gate);
  }

  /** Adds double-sided painted Hoanh Phi ("LANG TET VIET NAM") and vertical Tet couplets on main columns. */
  addSignboardAndCouplets(gate, archFactory) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.0, 1.0), archFactory.wallMaterial);
    beam.position.set(0, 4.95, 0); gate.add(beam);

    for (const zSign of [-1, 1]) {
      const board = TetArchitectureDecorFactory.createPaintedSignboard("LÀNG TẾT VIỆT NAM", 3.5, 0.76);
      board.position.set(0, 4.95, zSign * 0.54);
      if (zSign < 0) board.rotation.y = Math.PI;
      gate.add(board);

      const cpl = TetArchitectureDecorFactory.createPaintedCoupletPair("Xuân Sang Đắc Lộc", "Tết Đến An Khang", 2.55, 0.36);
      cpl.left.position.set(-2.5, 2.6, zSign * 0.56); cpl.right.position.set(2.5, 2.6, zSign * 0.56);
      if (zSign < 0) { cpl.left.rotation.y = Math.PI; cpl.right.rotation.y = Math.PI; }
      gate.add(cpl.left, cpl.right);
    }
  }

  /** Adds double-tiered central roof, side roofs, brick wing walls, firecrackers, and hanging lanterns. */
  addRoofsAndWings(gate, archFactory, lanternLights, swayTargets) {
    const mainRoof = archFactory.createCurvedRoof(7.6, 3.6, 2.1, true);
    mainRoof.position.set(0, 5.4, 0); gate.add(mainRoof);
    for (const side of [-1, 1]) {
      const sideRoof = archFactory.createCurvedRoof(3.8, 2.8, 1.35);
      sideRoof.position.set(side * 3.9, 4.1, 0); gate.add(sideRoof);
      const wing = archFactory.createBrickWall(5.5, 1.55);
      wing.position.set(side * 8.2, 0, 0.6); wing.rotation.y = -side * 0.22; gate.add(wing);
      const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
      lantern.position.set(side * 2.5, 3.9, -0.95); gate.add(lantern);
      const fc = TetArchitectureDecorFactory.createFirecrackerString(swayTargets);
      fc.position.set(side * 3.9, 3.95, 0.85); gate.add(fc);
    }
  }
}
