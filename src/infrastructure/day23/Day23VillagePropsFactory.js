import * as THREE from "three";
import { CarpFishFactory } from "../CarpFishFactory.js";
import { NpcPropFactory } from "../npc/NpcPropFactory.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23CayNeuFactory } from "./Day23CayNeuFactory.js";
import { Day23PhotographerPropsBuilder } from "./Day23PhotographerPropsBuilder.js";
import { Day23RiverLitterSpawner } from "./Day23RiverLitterSpawner.js";

const PINWHEEL_SPOTS = [[-56.0, -34.0], [14.0, -45.5], [42.0, -18.0], [34.0, 22.0], [-26.0, 29.0], [-50.0, 27.0], [12.0, 38.0], [-15.5, -33.5]];

/**
 * Builds outdoor Day 23 scene props: knotted river litter, leaping/swimming carp, segmented bamboo
 * stalks, Ong Do calligraphy desk & stool, pointed banyan leaves + broom, pinwheels & photo spots.
 */
export class Day23VillagePropsFactory {
  /** Populates outdoor Day 23 props in the village scene (hidden until Day 23 starts). */
  static build(scene) {
    const root = new THREE.Group(), goldMat = new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide });
    const litterMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.78, roughness: 0.3 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0x2563eb });
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const litter = Day23RiverLitterSpawner.sampleSixPoints().map(([lx, ly, lz, isBag], idx) => { const g = this.makeLitterProp(isBag, goldMat, litterMat, capMat, hitMat); g.position.set(lx, ly, lz); g.scale.setScalar(1.25); g.userData = { idx, cleaned: false }; root.add(g); return g; });
    const riverBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 10), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 }));
    riverBasket.position.set(42.4, 0.25, 50.2); root.add(riverBasket);
    const releasedCarp = [0, 1, 2].map((i) => { const c = CarpFishFactory.createCarp("orange", 0.72); c.position.set(46.2 + i * 1.4, 0.14, 54.0 + (i - 1) * 1.1); c.visible = day23State.carpReleased; c.userData = { ...c.userData, speed: 1.15 + i * 0.14, goalX: 56 + i * 3, goalZ: 54, goalTimer: 2 + i }; root.add(c); return c; });
    scene.userData.releasedRiverCarp = releasedCarp;

    const bambooStalks = this.buildBambooStalks(root, goldMat);
    this.addOngDoDesk(root);
    const sh = new THREE.Shape(); sh.moveTo(0, -0.14); sh.quadraticCurveTo(0.11, -0.02, 0, 0.16); sh.quadraticCurveTo(-0.11, -0.02, 0, -0.14);
    const leafGeo = new THREE.ShapeGeometry(sh), leafMatA = new THREE.MeshStandardMaterial({ color: 0xa16207, side: THREE.DoubleSide }), leafMatB = new THREE.MeshStandardMaterial({ color: 0x78350f, side: THREE.DoubleSide });
    const banyanLeaves = Array.from({ length: 12 }, (_, i) => {
      const lf = new THREE.Mesh(leafGeo, i % 2 === 0 ? leafMatA : leafMatB);
      lf.rotation.set(-Math.PI / 2, 0, i * 0.8); lf.position.set(49.2 + (i % 4) * 0.85, 0.365, -48.9 + Math.floor(i / 4) * 0.92); lf.visible = !day23State.shrineSwept; root.add(lf); return lf;
    });
    const shrineBroom = NpcPropFactory.create("broom"); shrineBroom.position.set(49.1, 0.85, -49.6); shrineBroom.rotation.z = 0.22; root.add(shrineBroom);

    const [px, pz] = PINWHEEL_SPOTS[Math.floor(Math.random() * PINWHEEL_SPOTS.length)];
    const droppedPinwheel = this.makePinwheel(1.0); droppedPinwheel.position.set(px, 0.14, pz); droppedPinwheel.rotation.x = 1.25; droppedPinwheel.visible = false; root.add(droppedPinwheel);
    const homePinwheel = this.makePinwheel(1.3); homePinwheel.position.set(-2.5, 0.55, -8.1); homePinwheel.visible = day23State.pinwheelReturned; root.add(homePinwheel);

    const makeCarpet = (x, y, z) => { const m = Day23PhotographerPropsBuilder.createPoseCarpet(); m.position.set(x, y, z); m.visible = true; root.add(m); return m; };
    const photoSpots = [
      { id: "gate", vi: "Cổng Làng nắng sớm", en: "Sunlit Village Gate", ring: makeCarpet(-3.45, 0.06, -55.6), posePos: [-3.45, 0.06, -55.6], poseYaw: -0.12, x: -3.45, z: -55.6, tripodPos: [-4.0, 0.06, -51.4], tripodYaw: 3.01, npcPos: [-3.35, 0.06, -50.85], npcYaw: -2.95, easelPos: [-2.35, 0.06, -51.4], easelYaw: -0.4, shotCam: [-4.0, 1.56, -51.55], shotLook: [-3.85, 1.95, -60.0] },
      { id: "market", vi: "Cổng Chợ Tết nhộn nhịp", en: "Bustling Tet Market Gate", ring: makeCarpet(-39.1, 0.075, 6.75), posePos: [-39.1, 0.075, 6.75], poseYaw: 1.48, x: -39.1, z: 6.75, tripodPos: [-35.0, 0.06, 6.55], tripodYaw: -1.52, npcPos: [-34.42, 0.06, 5.92], npcYaw: -1.45, easelPos: [-36.6, 0.06, 5.10], easelYaw: 1.85, shotCam: [-35.15, 1.56, 6.55], shotLook: [-42.2, 1.82, 7.55] },
      { id: "pond", vi: "Ao Cá & Thủy Đình", en: "Carp Pond & Pavilion", ring: makeCarpet(-3.55, 0.61, 42.3), posePos: [-3.55, 0.61, 42.3], poseYaw: Math.PI, x: -3.55, z: 42.3, tripodPos: [-4.25, 0.05, 37.7], tripodYaw: 0.15, npcPos: [-4.90, 0.05, 37.25], npcYaw: 0.22, easelPos: [-5.65, 0.05, 37.85], easelYaw: 0.45, shotCam: [-4.20, 1.68, 37.85], shotLook: [-3.52, 1.72, 49.5] },
    ];
    const cayNeu = Day23CayNeuFactory.build(root);
    root.visible = false; scene.add(root);
    return { root, litter, releasedCarp, bambooStalks, banyanLeaves, shrineBroom, droppedPinwheel, pinwheelSpot: { x: px, z: pz }, homePinwheel, photoSpots, cayNeu };
  }

  /** Builds knotted plastic bag / bottle river litter with golden floating ring. */
  static makeLitterProp(isBag, goldMat, mat, capMat, hitMat) {
    const g = new THREE.Group();
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat); bag.scale.set(1.2, 0.55, 0.9);
    if (isBag) { g.add(bag); for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 6, 10), mat); ear.position.set(s * 0.11, 0.06, 0); g.add(ear); } }
    else { const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.28, 10), mat); bot.rotation.z = Math.PI / 2; const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 8), capMat); cap.rotation.z = Math.PI / 2; cap.position.x = 0.16; g.add(bot, cap); }
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 16), goldMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; ring.renderOrder = 6; g.add(ring);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.72, 8, 6), hitMat); g.add(hit);
    return g;
  }

  /** Builds 3 segmented bamboo culms (crooked, straight leafy prime culm, dry culm). */
  static buildBambooStalks(root, goldMat) {
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0xd9f99d }), leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, side: THREE.DoubleSide }), hitMat = new THREE.MeshBasicMaterial({ visible: false });
    return [[-49.3, 46.8, 0.22, 0x65a30d, false], [-47.0, 46.5, 0.0, 0x16a34a, true], [-44.7, 46.8, -0.20, 0xca8a04, false]].map(([bx, bz, tilt, col, isGood], idx) => {
      const g = new THREE.Group(); g.position.set(bx, 0, bz);
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 5.4, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })); stalk.position.y = 2.7; stalk.rotation.z = tilt; g.add(stalk);
      for (let y = 0.9; y <= 4.5; y += 0.9) { const nd = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.008, 6, 10), nodeMat); nd.rotation.x = Math.PI / 2; nd.position.set(-Math.sin(tilt) * (y - 2.7), y, 0); g.add(nd); }
      if (isGood) for (let i = 0; i < 12; i += 1) { const a = (i / 12) * Math.PI * 2; const lf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 0.01), leafMat); lf.position.set(Math.cos(a) * 0.26, 5.25 + (i % 2) * 0.14, Math.sin(a) * 0.26); lf.rotation.set(Math.sin(a) * 0.55, a, -Math.cos(a) * 0.55); g.add(lf); }
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.50, 20), goldMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05;
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 5.6, 8), hitMat); hit.position.y = 2.8;
      g.add(ring, hit); g.userData = { idx, isGood, stalk }; root.add(g); return g;
    });
  }

  /** Creates Ong Do's calligraphy table (top y=0.70) and matching wooden stool (top y=0.60). */
  static addOngDoDesk(root) {
    const g = new THREE.Group(); g.position.set(50.2, 0.16, 0.8);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.03, 1.25), new THREE.MeshStandardMaterial({ color: 0x991b1b })));
    const stool = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.42), new THREE.MeshStandardMaterial({ color: 0x5c2d16 })); stool.position.set(0, 0.22, -0.42); g.add(stool);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.54, 0.52), new THREE.MeshStandardMaterial({ color: 0x5c2d16 })); desk.position.set(0, 0.27, 0.22); g.add(desk);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.35), new THREE.MeshStandardMaterial({ color: 0xdc2626 })); paper.rotation.x = -Math.PI / 2; paper.position.set(-0.08, 0.545, 0.22); g.add(paper);
    const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0x18181b })); ink.position.set(0.32, 0.555, 0.22); g.add(ink); root.add(g);
  }

  /** Creates a colorful spinning 6-blade traditional bamboo pinwheel. */
  static makePinwheel(scale) {
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.85, 6), new THREE.MeshStandardMaterial({ color: 0xca8a04 })); stick.position.y = -0.15; g.add(stick);
    const rotor = new THREE.Group(); rotor.position.set(0, 0.28, 0.04);
    [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xf97316, 0xec4899].forEach((c, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.01), new THREE.MeshStandardMaterial({ color: c }));
      const a = (i / 6) * Math.PI * 2; b.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0); b.rotation.z = a; rotor.add(b);
    });
    g.add(rotor); g.userData.rotor = rotor; g.scale.setScalar(scale); return g;
  }
}
