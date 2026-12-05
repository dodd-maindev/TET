import * as THREE from "three";
import { MarketTextureFactory } from "../day23/MarketTextureFactory.js";
import { MarketStallGoodsFactory } from "./MarketStallGoodsFactory.js";

/**
 * Builds the walkable Cho Tet entrance archway and timber-bamboo village market stalls.
 */
export class MarketGateAndStallFactory {
  /** Creates the wide walkable East Entrance Gate ("CHO TET QUE HUONG"). */
  static createEntranceGate(archFactory, lanternLights, swayTargets) {
    const gate = new THREE.Group();
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.85 });
    const coupletMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 });
    for (const s of [-1, 1]) {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.34, 0.74), plinthMat);
      plinth.position.set(s * 2.45, 0.17, 0); gate.add(plinth);
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 2.75, 0.54), archFactory.brickWallMaterial);
      pillar.position.set(s * 2.45, 1.52, 0); pillar.castShadow = true; gate.add(pillar);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 0.04), coupletMat);
      strip.position.set(s * 2.45, 1.65, 0.28); gate.add(strip);
    }

    const crossbeam = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 0.42), archFactory.woodMaterial);
    crossbeam.position.set(0, 2.92, 0); gate.add(crossbeam);
    const roof = archFactory.createCurvedRoof(6.4, 2.05, 0.95, 1);
    roof.position.set(0, 3.12, 0); gate.add(roof);

    const signMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getGateBannerTexture(), roughness: 0.45 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.64, 0.10), signMat);
    sign.position.set(0, 2.48, 0.12); gate.add(sign);

    for (const lx of [-1.85, 1.85]) {
      const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
      lantern.position.set(lx, 2.25, 0.22); gate.add(lantern);
    }
    return gate;
  }

  /** Creates a rustic bamboo-post village stall with textured awning, hanging non la, and goods. */
  static createArtisanalStall(theme, awningHex, archFactory) {
    const stall = new THREE.Group();
    const weaveTex = MarketTextureFactory.getWeaveTexture("#92400e", "#eab308", 2);
    const skirtMat = new THREE.MeshStandardMaterial({ map: weaveTex, bumpMap: weaveTex, bumpScale: 0.015, roughness: 0.8 });
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.72 });
    const awningMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getAwningTexture(awningHex), roughness: 0.72 });
    const nonMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getWeaveTexture("#d97706", "#fef08a", 2), roughness: 0.75, side: THREE.DoubleSide });

    const top = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 1.56), archFactory.woodMaterial);
    top.position.y = 0.84; top.castShadow = true; stall.add(top);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.80, 1.42), skirtMat);
    body.position.y = 0.40; body.castShadow = true; stall.add(body);

    for (const x of [-1.64, 1.64]) {
      for (const z of [-0.66, 0.66]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 2.65, 8), bambooMat);
        post.position.set(x, 1.325, z); stall.add(post);
      }
    }
    const awning = new THREE.Mesh(new THREE.BoxGeometry(4.08, 0.09, 2.38), awningMat);
    awning.position.set(0, 2.68, 0.14); awning.rotation.x = 0.22; awning.castShadow = true; stall.add(awning);

    const nonLa = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 14, 1, true), nonMat);
    nonLa.position.set(1.66, 2.02, 0.70); nonLa.rotation.set(0.35, 0, -0.35); stall.add(nonLa);

    if (theme === "interactive_clean") {
      const groundBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.20, 0.36, 14), skirtMat);
      groundBasket.position.set(1.98, 0.18, 0.35); stall.add(groundBasket);
    }
    stall.userData.decor = MarketStallGoodsFactory.populate(stall, theme);
    return stall;
  }
}
