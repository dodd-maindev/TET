import * as THREE from "three";
import { AltarTextureFactory } from "./AltarTextureFactory.js";
import { AltarOrnamentFactory } from "./AltarOrnamentFactory.js";

/** Single-source altar coordinates shared across Day 22, Day 23, incense smoke & family routines. */
export const ALTAR_COORDS = {
  INCENSE_TOP: [0, 1.49, -5.24],
  INCENSE_SMOKE: [0, 1.56, -5.24],
  TRAY_POS: [0.98, 1.282, -5.32],
  TRAY_SCALE: 0.80,
  BOW_STAND_Z: -4.30,
};

/**
 * Builds a single wide & deep traditional Vietnamese An Gian Tho (no lower blocking table),
 * letting the player stand directly in front of Bat Huong while placing Day 23 Mam Co on the right wing.
 */
export class AncestralAltarBuilder {
  /** Constructs the An Gian Tho bay, CNC backdrop, Hoanh Phi, couplets & richly stocked ornaments. */
  static build(scene, { wood, gold, red }) {
    const group = new THREE.Group(), altarFlames = [];
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x3b180c, roughness: 0.45 });
    const addM = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); group.add(m); return m; };

    // 1. Widened carved CNC wall backing screen & gilded Hoanh Phi ("ĐỨC LƯU QUANG")
    const backMat = new THREE.MeshStandardMaterial({ map: AltarTextureFactory.createWallBackdropTexture(), roughness: 0.65 });
    addM(new THREE.BoxGeometry(3.22, 2.76, 0.04), backMat, 0, 1.38, -6.17);
    for (const sx of [-1.60, 1.60]) addM(new THREE.BoxGeometry(0.06, 2.78, 0.06), gold, sx, 1.39, -6.16);
    addM(new THREE.BoxGeometry(3.28, 0.07, 0.07), gold, 0, 2.77, -6.15);

    const hpFrame = addM(new THREE.BoxGeometry(2.28, 0.64, 0.06), gold, 0, 3.09, -6.10); hpFrame.rotation.x = 0.12;
    const hpMat = new THREE.MeshStandardMaterial({ map: AltarTextureFactory.createHoanhPhiTexture(), roughness: 0.35 });
    const hpFace = addM(new THREE.BoxGeometry(2.18, 0.56, 0.025), hpMat, 0, 3.09, -6.078); hpFace.rotation.x = 0.12;

    // 2. Paired crimson Tet couplet scrolls framing the widened altar cleanly clear of TV & An Gian
    const tl = new THREE.TextureLoader();
    for (const [sx, url] of [[-1, "/images/textures/tet-couplet-left.jpg"], [1, "/images/textures/tet-couplet-right.jpg"]]) {
      const tex = tl.load(url); tex.colorSpace = THREE.SRGBColorSpace;
      const sMat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffd28a, emissiveIntensity: 0.28, roughness: 0.5 });
      addM(new THREE.PlaneGeometry(0.42, 1.75), sMat, sx * 1.88, 2.20, -6.17);
      for (const ry of [3.09, 1.31]) {
        const rod = addM(new THREE.CylinderGeometry(0.022, 0.022, 0.50, 8), gold, sx * 1.88, ry, -6.16);
        rod.rotation.z = Math.PI / 2;
      }
    }

    // 3. Single Spacious An Gian Tho (width 3.16m x depth 1.22m, z: -6.12..-4.90, top y = 1.28)
    addM(new THREE.BoxGeometry(3.16, 0.07, 1.22), wood, 0, 1.245, -5.51);
    addM(new THREE.BoxGeometry(3.08, 0.05, 1.16), gold, 0, 1.195, -5.51);
    addM(new THREE.BoxGeometry(2.84, 0.90, 1.02), darkWood, 0, 0.72, -5.55); // Solid OBB for collision
    for (const lx of [-1.46, 1.46]) {
      addM(new THREE.BoxGeometry(0.08, 0.06, 1.20), darkWood, lx * 1.10, 1.30, -5.51);
      for (const lz of [-6.02, -5.00]) {
        addM(new THREE.BoxGeometry(0.13, 1.16, 0.13), wood, lx, 0.58, lz);
        addM(new THREE.BoxGeometry(0.16, 0.08, 0.16), gold, lx, 0.04, lz);
      }
    }
    const brocadeMat = new THREE.MeshStandardMaterial({ map: AltarTextureFactory.createBrocadeClothTexture(), roughness: 0.68 });
    addM(new THREE.BoxGeometry(3.00, 0.54, 0.02), brocadeMat, 0, 0.98, -4.90);
    addM(new THREE.BoxGeometry(3.17, 0.014, 1.23), brocadeMat, 0, 1.282, -5.51);

    // 4. Populate central ornaments & Tet wings (retaining dynamic rightOfferingsGroup handle)
    const { rightOfferingsGroup } = AltarOrnamentFactory.populate(group, { wood, gold, red }, altarFlames);
    scene.add(group);
    scene.userData.altarFlames = altarFlames;
    scene.userData.rightTetOfferingsGroup = rightOfferingsGroup;
    return group;
  }
}
