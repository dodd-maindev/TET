import * as THREE from "three";
import { MarketTextureFactory } from "./MarketTextureFactory.js";
import { Day23BreakfastTextureFactory } from "./Day23BreakfastTextureFactory.js";

/**
 * Builds authentic Day 23 indoor Xoi Gac breakfast platter, 5 hollow Bat Trang porcelain
 * bowls with rosewood chopsticks, and Mom's market-bought La Dong bundle.
 */
export class Day23KitchenFoodProps {
  /** Builds a glazed platter of molded Xoi Gac Dau Xanh plus 5 hollow Bat Trang bowls. */
  static buildBreakfastSet(gold, visible) {
    const breakfast = new THREE.Group(); breakfast.visible = visible; void gold;
    const ceramicMat = new THREE.MeshStandardMaterial({ map: Day23BreakfastTextureFactory.getBatTrangBowlTexture(), roughness: 0.18, metalness: 0.04, side: THREE.DoubleSide });
    const leafMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getLeafVeinTexture("#15803d", "#4ade80"), roughness: 0.48 });
    const xoiTex = Day23BreakfastTextureFactory.getXoiGacGrainTexture(), beanTex = Day23BreakfastTextureFactory.getMungBeanTexture();
    const xoiMat = new THREE.MeshStandardMaterial({ map: xoiTex, bumpMap: xoiTex, bumpScale: 0.012, roughness: 0.28 });
    const beanMat = new THREE.MeshStandardMaterial({ map: beanTex, bumpMap: beanTex, bumpScale: 0.008, roughness: 0.55 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.45 });

    const platter = new THREE.Group(); platter.position.set(7.70, 0.74, 1.80);
    const pPts = [[0, 0], [0.16, 0], [0.175, 0.014], [0.255, 0.038], [0.242, 0.044], [0.165, 0.022], [0, 0.018]].map(([x, y]) => new THREE.Vector2(x, y));
    platter.add(new THREE.Mesh(new THREE.LatheGeometry(pPts, 24), ceramicMat));
    const liner = new THREE.Mesh(new THREE.CircleGeometry(0.195, 20), leafMat); liner.rotation.x = -Math.PI / 2; liner.position.y = 0.024; platter.add(liner);

    const xoiDome = new THREE.Group(); xoiDome.position.y = 0.024;
    const xPts = [[0.01, 0], [0.145, 0], [0.152, 0.024], [0.138, 0.052], [0.105, 0.072], [0, 0.078]].map(([x, y]) => new THREE.Vector2(x, y));
    xoiDome.add(new THREE.Mesh(new THREE.LatheGeometry(xPts, 22), xoiMat));
    const bPts = [[0.01, 0.068], [0.096, 0.068], [0.101, 0.086], [0.084, 0.098], [0, 0.102]].map(([x, y]) => new THREE.Vector2(x, y));
    xoiDome.add(new THREE.Mesh(new THREE.LatheGeometry(bPts, 20), beanMat));
    platter.add(xoiDome); breakfast.add(platter);

    const bPts2 = [[0, 0], [0.044, 0], [0.048, 0.012], [0.076, 0.036], [0.092, 0.068], [0.085, 0.070], [0.068, 0.038], [0.040, 0.016], [0, 0.014]].map(([x, y]) => new THREE.Vector2(x, y));
    const bowlGeo = new THREE.LatheGeometry(bPts2, 22), stickGeo = new THREE.CylinderGeometry(0.0022, 0.0042, 0.22, 6);
    const bowlDefs = [["grandpa", "Ông", 6.95, 1.80, Math.PI / 2], ["grandma", "Bà", 8.45, 1.80, -Math.PI / 2], ["dad", "Bố", 7.25, 1.30, 0], ["mom", "Mẹ", 8.15, 1.30, 0], ["player", "Bát bạn", 7.70, 2.32, Math.PI]];
    const breakfastBowls = bowlDefs.map(([id, label, bx, bz, yaw]) => {
      const g = new THREE.Group(); g.position.set(bx, 0.74, bz); g.rotation.y = yaw;
      g.add(new THREE.Mesh(bowlGeo, ceramicMat));
      for (const s of [-0.012, 0.012]) { const ch = new THREE.Mesh(stickGeo, woodMat); ch.rotation.x = Math.PI / 2; ch.position.set(0.125 + s, 0.005, 0); g.add(ch); }
      const scoop = new THREE.Group(); scoop.position.y = 0.036; scoop.visible = false;
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.060, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), xoiMat); mound.scale.set(1.05, 0.68, 1.05); scoop.add(mound);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.015, 12), beanMat); cap.position.y = 0.035; scoop.add(cap);
      g.add(scoop); breakfast.add(g); return { id, label, x: bx, z: bz, group: g, scoop, served: false };
    });
    return { breakfast, xoiDome, breakfastBowls };
  }

  /** Creates Mom's market-bought green La Dong & sticky rice bundle placed neatly in the kitchen. */
  static buildMomDongBundle() {
    const g = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.03, 16), new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getWeaveTexture("#b45309", "#facc15", 2), roughness: 0.8 }));
    tray.position.y = 0.015; g.add(tray);
    const leafMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getLeafVeinTexture(), roughness: 0.5 });
    for (let i = 0; i < 4; i += 1) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.42, 10), leafMat); r.rotation.set(1.25, 0, -0.25 + i * 0.16); r.position.set(-0.08 + i * 0.05, 0.08, 0); g.add(r); }
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 }));
    sack.scale.y = 0.72; sack.position.set(0.11, 0.09, 0.05); g.add(sack);
    return g;
  }
}
