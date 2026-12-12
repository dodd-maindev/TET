import * as THREE from "three";
import { ProceduralTextureFactory } from "../ProceduralTextureFactory.js";
import { TetArchitectureDecorFactory } from "../TetArchitectureDecorFactory.js";

/**
 * Builds a monumental 3-tier Village Communal House (Dinh lang) at (54, 4) with Nghi Mon gate & Tet plaques.
 */
export class CommunalHouseZoneBuilder {
  /** Constructs the grand 3-tier Dinh, festival plaza, painted Hoanh Phi/couplets, drum pavilion, and flags. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const zone = new THREE.Group();
    zone.position.set(54, 0, 4); zone.rotation.y = Math.PI + 0.25;

    const yard = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.16, 22),
      new THREE.MeshStandardMaterial({ map: ProceduralTextureFactory.createRedBrickTexture(9, 8), roughness: 0.85 })
    );
    yard.position.y = 0.08; yard.receiveShadow = true; zone.add(yard);

    const terrace = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.6, 10.5), archFactory.stoneMaterial);
    terrace.position.set(0, 0.45, -5.2); terrace.receiveShadow = true; zone.add(terrace);

    const dinh = archFactory.createTraditionalHouse({ width: 14.5, depth: 7.4, wallHeight: 3.8, roofTiers: 3, crimsonPillars: true, plaqueTitle: "" });
    dinh.position.set(0, 0.72, -5.4); zone.add(dinh);

    const plaque = TetArchitectureDecorFactory.createPaintedSignboard("ĐÌNH LÀNG XUÂN", 4.4, 0.88);
    plaque.position.set(0, 4.4, -1.2); zone.add(plaque);

    const cpl = TetArchitectureDecorFactory.createPaintedCoupletPair("Quốc Thái Dân An", "Phong Điều Vũ Thuận", 2.4, 0.34);
    cpl.left.position.set(-3.2, 2.6, -1.32); cpl.right.position.set(3.2, 2.6, -1.32);
    zone.add(cpl.left, cpl.right);

    this.addNghiMonGateAndWalls(zone, archFactory, lanternLights, swayTargets);
    this.addFestivalCourtyardProps(zone, archFactory);
    scene.add(zone);
  }

  /** Adds the ceremonial 4-pillar Nghi Mon gate, lanterns, firecracker tassels, and enclosing walls. */
  addNghiMonGateAndWalls(zone, archFactory, lanternLights, swayTargets) {
    const backWall = archFactory.createBrickWall(24.2, 1.5); backWall.position.set(0, 0.08, -11.0); zone.add(backWall);
    for (const side of [-1, 1]) {
      const sideWall = archFactory.createBrickWall(22.0, 1.5);
      sideWall.rotation.y = Math.PI / 2; sideWall.position.set(side * 12.0, 0.08, 0); zone.add(sideWall);
      const frontSeg = archFactory.createBrickWall(6.5, 1.5);
      frontSeg.position.set(side * 8.7, 0.08, 11.0); zone.add(frontSeg);
      for (const [px, h] of [[2.8, 5.8], [5.4, 4.5]]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.85, h, 0.85), archFactory.stoneMaterial);
        pillar.position.set(side * px, h / 2, 11.0); pillar.castShadow = true; zone.add(pillar);
        const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.75, 6), archFactory.goldMaterial);
        lotus.position.set(side * px, h + 0.35, 11.0); zone.add(lotus);
      }
      const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
      lantern.position.set(side * 4.2, 4.2, -1.0); zone.add(lantern);
      const fc = TetArchitectureDecorFactory.createFirecrackerString(swayTargets);
      fc.position.set(side * 5.2, 3.8, -1.0); zone.add(fc);
    }
    archFactory.addBrickCornerPillars(zone, [[-12.0, -11.0], [12.0, -11.0], [-12.0, 11.0], [12.0, 11.0]], 0.08, 1.5);
  }

  /** Adds the festival drum under a miniature stand and colorful 5-color flags. */
  addFestivalCourtyardProps(zone, archFactory) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.4, 16), archFactory.crimsonMaterial);
    drum.rotation.z = Math.PI / 2; drum.position.set(-5.2, 1.5, 3.2); drum.castShadow = true; zone.add(drum);
    const drumRoof = archFactory.createCurvedRoof(3.2, 2.8, 1.1, 1);
    drumRoof.position.set(-5.2, 2.8, 3.2); zone.add(drumRoof);

    const flagColors = [0xdc2626, 0xfacc15, 0x2563eb, 0x16a34a, 0xf97316];
    [-8.0, -4.0, 0, 4.0, 8.0].forEach((x, idx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 5.2, 6), archFactory.woodMaterial);
      pole.position.set(x, 2.6, 8.6); zone.add(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.75, 0.05), new THREE.MeshStandardMaterial({ color: flagColors[idx], roughness: 0.65 }));
      flag.position.set(x + 0.55, 4.7, 8.6); zone.add(flag);
    });
  }
}
