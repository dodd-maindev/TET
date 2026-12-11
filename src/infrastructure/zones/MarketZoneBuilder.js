import * as THREE from "three";
import { ProceduralTextureFactory } from "../ProceduralTextureFactory.js";
import { FoliagePropFactory } from "../FoliagePropFactory.js";
import { MarketGateAndStallFactory } from "./MarketGateAndStallFactory.js";

/**
 * Builds the expanded rural Cho Tet marketplace at (-56, 0, 8) with Cổng Chợ,
 * 8 rustic bamboo-and-timber village stalls, overhead festive pennants, and peach trees.
 */
export class MarketZoneBuilder {
  /** Constructs expanded Tet Market grounds, East Entrance Gate, 8 stalls, and lanterns. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const market = new THREE.Group();
    market.position.set(-56, 0, 8);

    const plazaMat = new THREE.MeshStandardMaterial({ map: ProceduralTextureFactory.createRedBrickTexture(9, 8), roughness: 0.88 });
    const courtyard = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.08, 24.0), plazaMat);
    courtyard.position.set(0, 0.04, 0); courtyard.receiveShadow = true; market.add(courtyard);

    const apronMat = new THREE.MeshStandardMaterial({ map: ProceduralTextureFactory.createRedBrickTexture(3, 3), roughness: 0.88 });
    const apron = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.075, 7.6), apronMat);
    apron.position.set(15.2, 0.038, -0.2); apron.receiveShadow = true; market.add(apron);

    const gate = MarketGateAndStallFactory.createEntranceGate(archFactory, lanternLights, swayTargets);
    gate.position.set(13.8, 0.08, -0.2); gate.rotation.y = Math.PI / 2; market.add(gate);

    const layout = [
      [8.2, -5.6, 0.0, "banh_chung", "#b91c1c"],
      [3.0, -5.8, 0.0, "interactive_clean", "#d97706"],
      [-2.4, -5.8, 0.0, "interactive_clean", "#c2410c"],
      [-7.8, -5.6, 0.14, "dong_rice", "#15803d"],
      [8.2, 5.8, Math.PI, "five_fruit", "#ca8a04"],
      [2.4, 6.0, Math.PI, "interactive_clean", "#dc2626"],
      [-3.2, 6.0, Math.PI, "incense_scroll", "#991b1b"],
      [-9.2, 5.4, Math.PI - 0.22, "tea_jam", "#b45309"],
    ];

    const stalls = layout.map(([x, z, rotY, theme, awningHex], idx) => {
      const stall = MarketGateAndStallFactory.createArtisanalStall(theme, awningHex, archFactory);
      stall.position.set(x, 0.08, z); stall.rotation.y = rotY;
      market.add(stall);
      const lantern = archFactory.createRedLantern(lanternLights, swayTargets, idx === 0 || idx === 6);
      lantern.scale.setScalar(0.66); lantern.position.set(0, 2.14, 0.30);
      lantern.userData.lanternGlow = { scale: 0.72, poolY: 0.96, poolRadius: 1.85 };
      stall.add(lantern);
      return stall;
    });

    this.addGateFloraAndPennants(market);
    scene.userData.marketStalls = stalls;
    scene.add(market);
  }

  /** Adds welcoming Tet blossom/kumquat pots beside the gate and overhead avenue pennants. */
  addGateFloraAndPennants(market) {
    for (const [fx, fz, isPeach] of [[11.2, -3.7, true], [11.2, 3.3, false], [-12.2, -3.5, false]]) {
      const tree = isPeach ? FoliagePropFactory.createBlossomTree(0xf472b6, 0.85) : FoliagePropFactory.createKumquatTree();
      if (!isPeach) tree.scale.setScalar(0.85);
      tree.position.set(fx, 0.08, fz); market.add(tree);
    }
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
    const cols = [0xdc2626, 0xfacc15, 0xea580c, 0xec4899].map((c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide }));
    for (const rx of [-5.5, 0.5, 6.5]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 11.4, 6), ropeMat);
      rope.rotation.x = Math.PI / 2; rope.position.set(rx, 3.45, 0.1); market.add(rope);
      for (let i = 0; i < 8; i += 1) {
        const flag = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 3), cols[i % cols.length]);
        flag.rotation.x = Math.PI; flag.position.set(rx, 3.28, -4.6 + i * 1.32); market.add(flag);
      }
    }
  }
}
