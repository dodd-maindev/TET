import * as THREE from "three";
import { VillageFloraFactory } from "../VillageFloraFactory.js";

/**
 * Builds an ornate traditional Vietnamese Tam Quan Village Gate (Cong lang) at (-4, -42).
 */
export class VillageGateZoneBuilder {
  /** Constructs the 3-arch brick gate, signboard, couplets, double roof, and Banyan tree. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const gate = new THREE.Group();
    gate.position.set(-4, 0, -60);

    const base = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.35, 3.2), archFactory.stoneMaterial);
    base.position.y = 0.175;
    base.receiveShadow = true;
    gate.add(base);

    for (const x of [-5.2, -2.5, 2.5, 5.2]) {
      const h = Math.abs(x) < 3.0 ? 5.2 : 3.8;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 1.3), archFactory.stoneMaterial);
      plinth.position.set(x, 0.55, 0);
      gate.add(plinth);

      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.05, h, 1.05), archFactory.brickWallMaterial);
      pillar.position.set(x, 0.35 + h / 2, 0);
      pillar.castShadow = true;
      gate.add(pillar);
    }

    this.addSignboardAndCouplets(gate, archFactory);
    this.addRoofsAndWings(gate, archFactory, lanternLights, swayTargets);

    const banyan = VillageFloraFactory.createBanyanTree(1.3);
    banyan.position.set(-11.5, 0, 1.5);
    gate.add(banyan);
    scene.add(gate);
  }

  /** Adds central red-gold signboard (Hoanh phi) and vertical couplets on the main columns. */
  addSignboardAndCouplets(gate, archFactory) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.0, 1.0), archFactory.wallMaterial);
    beam.position.set(0, 4.95, 0);
    gate.add(beam);

    const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 });
    for (const zSign of [-1, 1]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 0.12), redMat);
      board.position.set(0, 4.95, zSign * 0.54);
      gate.add(board);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.86, 0.08), archFactory.goldMaterial);
      frame.position.set(0, 4.95, zSign * 0.51);
      gate.add(frame);

      for (const x of [-2.5, 2.5]) {
        const couplet = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.6, 0.08), redMat);
        couplet.position.set(x, 2.6, zSign * 0.56);
        gate.add(couplet);
      }
    }
  }

  /** Adds double-tiered central roof, side roofs, brick wing walls, and hanging lanterns. */
  addRoofsAndWings(gate, archFactory, lanternLights, swayTargets) {
    const mainRoof = archFactory.createCurvedRoof(7.6, 3.6, 2.1, true);
    mainRoof.position.set(0, 5.4, 0);
    gate.add(mainRoof);

    for (const side of [-1, 1]) {
      const sideRoof = archFactory.createCurvedRoof(3.8, 2.8, 1.35);
      sideRoof.position.set(side * 3.9, 4.1, 0);
      gate.add(sideRoof);

      const wing = archFactory.createBrickWall(5.5, 1.55);
      wing.position.set(side * 8.2, 0, 0.6);
      wing.rotation.y = -side * 0.22;
      gate.add(wing);

      const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
      lantern.position.set(side * 2.5, 3.9, -0.95);
      gate.add(lantern);
    }
  }
}
