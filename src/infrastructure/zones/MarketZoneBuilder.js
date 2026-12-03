import * as THREE from "three";
import { ProceduralTextureFactory } from "../ProceduralTextureFactory.js";

/**
 * Builds the bustling Tet Market zone (Cho Tet) at (-27, 5) with angled festive stalls.
 */
export class MarketZoneBuilder {
  /** Constructs the brick market plaza, 6 angled stalls, goods, and hanging lanterns. */
  build(scene, archFactory, lanternLights, swayTargets) {
    const market = new THREE.Group();
    market.position.set(-56, 0, 8);

    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(10.5, 10.8, 0.08, 24),
      new THREE.MeshStandardMaterial({ map: ProceduralTextureFactory.createRedBrickTexture(5, 5), roughness: 0.88 })
    );
    plaza.position.y = 0.04;
    plaza.receiveShadow = true;
    market.add(plaza);

    const awningColors = [0xdc2626, 0xea580c, 0xca8a04, 0xb91c1c, 0xd97706, 0x991b1b];
    const layout = [
      [-5.5, -4.8, 0.35], [0.2, -6.2, 0.0], [5.8, -4.5, -0.38],
      [-5.8, 4.5, 2.75], [0.0, 6.2, Math.PI], [5.6, 4.6, -2.75],
    ];

    layout.forEach(([x, z, rotY], idx) => {
      const stall = this.createMarketStall(awningColors[idx], archFactory);
      stall.position.set(x, 0.08, z);
      stall.rotation.y = rotY;
      market.add(stall);

      const lantern = archFactory.createRedLantern(lanternLights, swayTargets, idx % 2 === 0);
      lantern.position.set(x, 2.9, z);
      market.add(lantern);
    });

    scene.add(market);
  }

  /** Creates a wooden Tet market stall stocked with Banh Chung, watermelons, and marigolds. */
  createMarketStall(awningColor, archFactory) {
    const stall = new THREE.Group();
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.6), archFactory.woodMaterial);
    counter.position.y = 0.45;
    counter.castShadow = true;
    stall.add(counter);

    for (const x of [-1.6, 1.6]) {
      for (const z of [-0.68, 0.68]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), archFactory.woodMaterial);
        post.position.set(x, 1.3, z);
        stall.add(post);
      }
    }

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 0.14, 2.3),
      new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.72 })
    );
    awning.position.set(0, 2.65, 0.12);
    awning.rotation.x = 0.22;
    awning.castShadow = true;
    stall.add(awning);

    const banhMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
    for (let i = 0; i < 3; i++) {
      const banh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.5), banhMat);
      banh.position.set(-0.9, 1.01 + i * 0.22, 0);
      stall.add(banh);
    }

    const melon = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.5 })
    );
    melon.position.set(0.15, 1.15, 0);
    stall.add(melon);

    const marigold = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 })
    );
    marigold.position.set(1.05, 1.16, 0);
    stall.add(marigold);
    return stall;
  }
}
