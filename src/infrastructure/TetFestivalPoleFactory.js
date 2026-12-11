import * as THREE from "three";
import { NpcMeshMerger } from "./npc/NpcMeshMerger.js";
import { OrganicTreeHelper } from "./OrganicTreeHelper.js";
import { NomCalligraphyBannerFactory } from "./day23/NomCalligraphyBannerFactory.js";

const CACHE = { pillars: {}, neuGeo: null, leafMat: null, chimeGeo: null, chimeMat: null, bannerMat: null, armGeo: null };
const BAM_TINTS = [0x588234, 0x5f8c37, 0x679439, 0x6f9b3b, 0x76a23d, 0x7da73e, 0x82a840, 0x86ab42];

/**
 * Builds distinct ornate red-lacquer Lantern Arch Pillars and organic multi-node bamboo Cay Neu poles.
 */
export class TetFestivalPoleFactory {
  /** Builds a cached 1-draw-call crimson-lacquer & stone festival pillar with pagoda cap & brass bracket. */
  static createLanternArchPillar(facingSign = 1) {
    const k = facingSign >= 0 ? 1 : -1;
    if (!CACHE.pillars[k]) {
      const parts = [
        { geo: new THREE.BoxGeometry(0.54, 0.28, 0.54), colorHex: 0x9a948a, pos: [0, 0.14, 0] },
        { geo: new THREE.BoxGeometry(0.38, 0.20, 0.38), colorHex: 0x78716c, pos: [0, 0.38, 0] },
        { geo: new THREE.CylinderGeometry(0.16, 0.19, 0.08, 12), colorHex: 0xe5a928, pos: [0, 0.52, 0] },
        { geo: new THREE.CylinderGeometry(0.105, 0.135, 5.04, 12), colorHex: 0x8c1c16, pos: [0, 3.00, 0] },
        { geo: new THREE.ConeGeometry(0.46, 0.24, 4), colorHex: 0xa3241c, pos: [0, 5.66, 0], rot: [0, Math.PI / 4, 0] },
        { geo: new THREE.CylinderGeometry(0.11, 0.18, 0.09, 10), colorHex: 0xe5a928, pos: [0, 5.79, 0] },
        { geo: new THREE.SphereGeometry(0.085, 10, 8), colorHex: 0xfbbf24, pos: [0, 5.91, 0] },
        { geo: new THREE.BoxGeometry(0.24, 0.055, 0.055), colorHex: 0xe5a928, pos: [k * 0.16, 5.20, 0] },
        { geo: new THREE.SphereGeometry(0.045, 8, 6), colorHex: 0xfbbf24, pos: [k * 0.27, 5.20, 0] },
      ];
      for (const ry of [1.65, 3.05, 4.45, 5.45]) {
        parts.push({ geo: new THREE.CylinderGeometry(0.142, 0.142, 0.055, 12), colorHex: 0xe5a928, pos: [0, ry, 0] });
      }
      CACHE.pillars[k] = NpcMeshMerger.mergeParts(parts);
      parts.forEach((p) => p.geo.dispose());
    }
    const m = new THREE.Mesh(CACHE.pillars[k], NpcMeshMerger.getVertexLambert());
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  /** Lazily caches shared merged bamboo culm+lime ring, foliage cards, khanh chimes & Chu Nom banner. */
  static getCayNeuAssets() {
    if (!CACHE.neuGeo) {
      const parts = [
        { geo: new THREE.TorusGeometry(0.46, 0.045, 6, 18), colorHex: 0xe7e5e4, pos: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0] },
        { geo: new THREE.CylinderGeometry(0.24, 0.28, 0.14, 10), colorHex: 0x9a3412, pos: [0, 0.07, 0] },
        { geo: new THREE.CylinderGeometry(0.18, 0.24, 0.08, 10), colorHex: 0x5c4028, pos: [0, 0.14, 0] },
        { geo: new THREE.TorusGeometry(0.46, 0.028, 6, 16), colorHex: 0x85a943, pos: [0, 8.35, 0], rot: [Math.PI / 2, 0, 0] },
        { geo: new THREE.BoxGeometry(0.42, 0.042, 0.042), colorHex: 0x82a840, pos: [0.20, 9.16, 0] },
      ];
      for (let i = 0; i < 8; i += 1) {
        const y0 = i * 1.15, r0 = 0.105 - i * 0.007, r1 = 0.098 - i * 0.007, bend = i > 5 ? (i - 5) * 0.022 : 0;
        parts.push({ geo: new THREE.CylinderGeometry(r1, r0, 1.15, 8), colorHex: BAM_TINTS[i], pos: [bend, y0 + 0.575, 0], rot: [0, 0, i > 5 ? -0.02 : 0] });
        if (i < 7) parts.push({ geo: new THREE.CylinderGeometry(r1 + 0.014, r1 + 0.014, 0.045, 8), colorHex: 0xa6bd58, pos: [bend, y0 + 1.15, 0] });
      }
      const cParts = [];
      for (let c = 0; c < 3; c += 1) {
        const a = (c / 3) * Math.PI * 2 + 0.4, cx = Math.cos(a) * 0.44, cz = Math.sin(a) * 0.44;
        cParts.push({ geo: new THREE.CylinderGeometry(0.007, 0.007, 0.30, 5), colorHex: 0xdc2626, pos: [cx, 8.20, cz] });
        cParts.push({ geo: new THREE.BoxGeometry(0.14, 0.11, 0.024), colorHex: 0xb45309, pos: [cx, 8.00, cz], rot: [0, a, 0] });
        cParts.push({ geo: new THREE.SphereGeometry(0.024, 6, 6), colorHex: 0xfbbf24, pos: [cx, 7.91, cz] });
      }
      CACHE.neuGeo = NpcMeshMerger.mergeParts(parts); parts.forEach((p) => p.geo.dispose());
      CACHE.chimeGeo = NpcMeshMerger.mergeParts(cParts); cParts.forEach((p) => p.geo.dispose());
      CACHE.leafMat = new THREE.MeshLambertMaterial({ map: OrganicTreeHelper.createBambooLeafTexture(), alphaTest: 0.35, side: THREE.DoubleSide });
      CACHE.leafGeo = new THREE.PlaneGeometry(1.18, 1.08);
      CACHE.bannerMat = new THREE.MeshLambertMaterial({ map: NomCalligraphyBannerFactory.createTexture(), side: THREE.DoubleSide });
      CACHE.bannerGeo = new THREE.PlaneGeometry(0.56, 2.05);
      CACHE.goldBarGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.66, 8);
      CACHE.goldMat = new THREE.MeshLambertMaterial({ color: 0xfbbf24 });
    }
    return CACHE;
  }

  /** Creates an organic multi-node bamboo Cay Neu with lime base, leaf crown, khanh chimes & Chu Nom banner. */
  static createTraditionalCayNeu(swayTargets, lanternFactoryFn) {
    const a = this.getCayNeuAssets(), g = new THREE.Group();
    const culm = new THREE.Mesh(a.neuGeo, NpcMeshMerger.getVertexLambert()); culm.castShadow = true;
    const chimes = new THREE.Mesh(a.chimeGeo, NpcMeshMerger.getVertexLambert());
    g.add(culm, chimes);
    for (let i = 0; i < 6; i += 1) {
      const card = new THREE.Mesh(a.leafGeo, a.leafMat), ang = (i / 6) * Math.PI * 2;
      card.position.set(Math.cos(ang) * 0.24, 8.85 + (i % 2) * 0.28, Math.sin(ang) * 0.24);
      card.rotation.y = ang; g.add(card);
    }
    const banner = new THREE.Group(); banner.position.set(0.45, 7.25, 0);
    const bar = new THREE.Mesh(a.goldBarGeo, a.goldMat); bar.rotation.z = Math.PI / 2; bar.position.y = 1.04;
    banner.add(bar, new THREE.Mesh(a.bannerGeo, a.bannerMat)); g.add(banner); swayTargets?.push(banner);
    if (lanternFactoryFn) {
      const lan = lanternFactoryFn(); lan.position.set(0.36, 8.615, 0); g.add(lan); swayTargets?.push(lan);
    }
    return g;
  }
}
