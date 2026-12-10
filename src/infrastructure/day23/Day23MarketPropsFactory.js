import * as THREE from "three";
import { CarpFishFactory } from "../CarpFishFactory.js";
import { TaoQuanCrownBuilder } from "./TaoQuanCrownBuilder.js";
import { FlowerBetelBuilder } from "./FlowerBetelBuilder.js";
import { MarketTextureFactory } from "./MarketTextureFactory.js";
import { ScenePerformanceOptimizer } from "../ScenePerformanceOptimizer.js";

/**
 * Builds artisanal Day 23 Market props positioned atop the expanded 8-stall Cho Tet layout
 * and batches them into Lambert chunks for 120 FPS rendering at Cho Tet.
 */
export class Day23MarketPropsFactory {
  /** Constructs all Day 23 market stall props and returns clickable option groups. */
  static build(scene) {
    const root = new THREE.Group();
    const gold = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
    const enamelMat = new THREE.MeshLambertMaterial({ map: MarketTextureFactory.getEnamelRimTexture(), side: THREE.DoubleSide });
    const brassMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
    const waterM = new THREE.MeshLambertMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
    const rippleMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
    const weedMat = new THREE.MeshLambertMaterial({ color: 0x15803d });

    const carpOptions = [-0.95, 0, 0.95].map((ox, idx) => {
      const g = new THREE.Group(); g.position.set(-58.4 + ox, 0.96, 2.25);
      const basin = this.makeBasin(enamelMat, brassMat, waterM, rippleMat, weedMat);
      ScenePerformanceOptimizer.optimizeStaticVillage(basin, [], [], 0);
      g.add(basin);
      const fishList = [], count = idx === 2 ? 2 : 3, variant = idx === 0 ? "gold" : "orange";
      for (let i = 0; i < count; i += 1) {
        const f = CarpFishFactory.createCarp(variant, idx === 1 ? 0.26 : 0.19);
        f.userData.ang = (i / count) * Math.PI * 2; f.userData.spd = idx === 1 ? 2.6 : 0.7;
        g.add(f); fishList.push(f);
      }
      g.userData = { optionIndex: idx, isCorrect: idx === 1, fishList }; root.add(g); return g;
    });

    const crownOptions = [-0.95, 0, 0.95].map((ox, idx) => {
      const wingFlags = idx === 0 ? [true, true, true] : idx === 1 ? [true, false, true] : [false, false, true];
      const g = TaoQuanCrownBuilder.createCrownSetTray(wingFlags, gold);
      g.position.set(-53.6 + ox, 0.96, 13.95); g.rotation.y = Math.PI;
      ScenePerformanceOptimizer.optimizeStaticVillage(g, [], [], 0);
      g.userData = { optionIndex: idx, isCorrect: idx === 1 }; root.add(g); return g;
    });

    const qualities = ["wilted", "sparse", "lush"];
    const flowerOptions = [-0.95, 0, 0.95].map((ox, idx) => {
      const g = FlowerBetelBuilder.createMarigoldBetelDish(qualities[idx]);
      g.position.set(-53.0 + ox, 0.96, 2.25);
      ScenePerformanceOptimizer.optimizeStaticVillage(g, [], [], 0);
      g.userData = { optionIndex: idx, isCorrect: idx === 2 }; root.add(g); return g;
    });

    this.addCuThemBaskets(root);
    root.visible = false; scene.add(root);
    return { root, carpOptions, crownOptions, flowerOptions };
  }

  /** Creates a flared Vietnamese floral-enamel/copper market tub with ripple ring & aquatic weed. */
  static makeBasin(enamelMat, brassMat, waterM, rippleMat, weedMat) {
    const g = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.23, 0.15, 18, 1, true), enamelMat); rim.position.y = 0.075; g.add(rim);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.017, 6, 18), brassMat); lip.rotation.x = Math.PI / 2; lip.position.y = 0.15; g.add(lip);
    const bot = new THREE.Mesh(new THREE.CircleGeometry(0.23, 14), brassMat); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.01; g.add(bot);
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.31, 16), waterM); w.rotation.x = -Math.PI / 2; w.position.y = 0.115; g.add(w);
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.18, 16), rippleMat);
    ripple.rotation.x = -Math.PI / 2; ripple.position.y = 0.118; g.add(ripple);
    for (const [wx, wz] of [[-0.14, -0.09], [0.15, 0.08]]) {
      const wd = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.08, 4, 6), weedMat);
      wd.rotation.set(0.4, 0.6, 0.8); wd.position.set(wx, 0.112, wz); g.add(wd);
    }
    return g;
  }

  /** Builds Grandma Them's woven sedge mat, bamboo stool, carrying pole, and artisanal flower baskets. */
  static addCuThemBaskets(root) {
    const fg = new THREE.Group();
    const weaveMat = new THREE.MeshLambertMaterial({ map: MarketTextureFactory.getWeaveTexture("#b45309", "#facc15", 2) });
    const mat = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.03, 1.85), new THREE.MeshLambertMaterial({ color: 0xeab308 }));
    mat.position.set(-66.6, 0.095, 8.2); fg.add(mat);
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.38, 12), new THREE.MeshLambertMaterial({ color: 0x92400e }));
    stool.position.set(-65.8, 0.27, 8.2); fg.add(stool);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 6), new THREE.MeshLambertMaterial({ color: 0xca8a04 }));
    pole.rotation.x = Math.PI / 2; pole.position.set(-67.1, 0.13, 8.2); fg.add(pole);
    for (const bz of [7.65, 8.75]) {
      const bsk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.20, 0.24, 14), weaveMat);
      bsk.position.set(-66.65, 0.22, bz); fg.add(bsk);
      const top = FlowerBetelBuilder.createMarigoldBetelDish(bz < 8.2 ? "lush" : "sparse");
      top.scale.setScalar(0.92); top.position.set(-66.65, 0.32, bz); fg.add(top);
    }
    ScenePerformanceOptimizer.optimizeStaticVillage(fg, [], [], 0); root.add(fg);
  }
}
