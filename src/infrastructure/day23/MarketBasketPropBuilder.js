import * as THREE from "three";
import { MarketTextureFactory } from "./MarketTextureFactory.js";
import { CarpFishFactory } from "../CarpFishFactory.js";
import { StaticMeshBatcher } from "../StaticMeshBatcher.js";

const MAT_CACHE = new Map();
const lam = (k, opts) => { if (!MAT_CACHE.has(k)) MAT_CACHE.set(k, new THREE.MeshLambertMaterial(opts)); return MAT_CACHE.get(k); };

/**
 * Builds sculpted oval woven Tet market baskets ("Lan Di Cho") anchored at the top grip (0,0,0)
 * using cached Lambert shaders and batched static basket geometry.
 */
export class MarketBasketPropBuilder {
  /** Creates a complete handheld woven market basket (origin at handle grip top). */
  static createBasket(variant = "crimson", decorativeOnly = false) {
    const g = new THREE.Group(), isCrimson = variant === "crimson";
    const tex = MarketTextureFactory.getWeaveTexture(isCrimson ? "#991b1b" : "#92400e", isCrimson ? "#fca5a5" : "#facc15", 3);
    const bodyMat = lam(`bBody:${variant}`, { map: tex, side: THREE.DoubleSide });
    const rimMat = lam(`bRim:${variant}`, { color: isCrimson ? 0xdc2626 : 0xb45309 });
    const strapMat = lam(`bStrap:${variant}`, { color: isCrimson ? 0xb91c1c : 0x78350f });

    const pts = [[0, 0], [0.095, 0.006], [0.122, 0.10], [0.138, 0.215], [0.128, 0.228]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), bodyMat); body.scale.set(1.36, 1.0, 0.82); body.position.y = -0.33; g.add(body);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(0.10, 14), rimMat); floor.rotation.x = -Math.PI / 2; floor.scale.set(1.32, 0.80, 1); floor.position.y = -0.315; g.add(floor);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.013, 8, 22), rimMat); collar.rotation.x = Math.PI / 2; collar.scale.set(1.36, 0.82, 1); collar.position.y = -0.102; g.add(collar);

    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.088, -0.102, s * 0.052), new THREE.Vector3(-0.060, -0.020, s * 0.025), new THREE.Vector3(0, 0, s * 0.012), new THREE.Vector3(0.060, -0.020, s * 0.025), new THREE.Vector3(0.088, -0.102, s * 0.052)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.0085, 6, false), strapMat));
    }
    StaticMeshBatcher.batchStaticMeshes(g, [], [], 0);
    const items = this.buildContentGroups(decorativeOnly);
    Object.values(items).forEach((sub) => { sub.visible = false; g.add(sub); });
    g.userData.items = items;
    return g;
  }

  /** Pre-builds miniature 3D groceries seated inside the basket (dong-only for background shoppers). */
  static buildContentGroups(decorativeOnly = false) {
    const leafMat = lam("bLeaf", { map: MarketTextureFactory.getLeafVeinTexture() });
    const dongLeaves = new THREE.Group();
    for (let i = 0; i < 3; i += 1) {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.24, 8), leafMat);
      roll.rotation.set(0.32, 0, -0.22 + i * 0.22); roll.position.set(-0.05 + i * 0.04, -0.11, -0.02 + (i % 2) * 0.03); dongLeaves.add(roll);
    }
    const ricePouch = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), lam("bRice", { color: 0xfef3c7 }));
    ricePouch.scale.set(1.2, 0.85, 0.9); ricePouch.position.set(0.07, -0.14, 0.02); dongLeaves.add(ricePouch);
    StaticMeshBatcher.batchStaticMeshes(dongLeaves, [], [], 0);
    if (decorativeOnly) return { dongLeaves };

    const carpBag = new THREE.Group();
    const waterBag = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), lam("bWater", { color: 0xbae6fd, transparent: true, opacity: 0.58 }));
    waterBag.scale.set(1.15, 0.95, 0.95); waterBag.position.set(-0.08, -0.13, 0); carpBag.add(waterBag);
    const miniCarp = CarpFishFactory.createCarp("orange", 0.14); miniCarp.position.set(-0.08, -0.13, 0); miniCarp.rotation.y = 0.7; carpBag.add(miniCarp);

    const crownParcel = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.09), lam("bBroc", { map: MarketTextureFactory.getBrocadeTexture("#b91c1c") }));
    box.position.set(0.01, -0.12, -0.01); box.rotation.y = 0.25; crownParcel.add(box);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.016, 0.02), lam("bGold", { color: 0xfacc15 }));
    trim.position.set(0.01, -0.082, -0.01); crownParcel.add(trim);
    StaticMeshBatcher.batchStaticMeshes(crownParcel, [], [], 0);

    const flowerBunch = new THREE.Group();
    const stemWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.026, 0.11, 8), lam("bRed", { color: 0xdc2626 }));
    stemWrap.position.set(0.09, -0.11, 0.01); stemWrap.rotation.z = -0.32; flowerBunch.add(stemWrap);
    const bloomMat = lam("bYel", { color: 0xfacc15 });
    for (const [fx, fy, fz] of [[0.10, -0.05, 0.01], [0.13, -0.06, -0.02], [0.08, -0.06, 0.04]]) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.028, 1), bloomMat); m.position.set(fx, fy, fz); flowerBunch.add(m);
    }
    StaticMeshBatcher.batchStaticMeshes(flowerBunch, [], [], 0);
    const photoPrint = new THREE.Group(); photoPrint.position.set(0.03, -0.072, 0.035); photoPrint.rotation.set(-0.22, 0.18, -0.08);
    photoPrint.add(new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.088, 0.012), lam("bFrame", { color: 0xb91c1c })));
    const pInner = new THREE.Mesh(new THREE.PlaneGeometry(0.092, 0.066), new THREE.MeshBasicMaterial({ color: 0xfef3c7 })); pInner.position.z = 0.007; photoPrint.add(pInner);
    return { dongLeaves, carpBag, crownParcel, flowerBunch, photoPrint };
  }

  /** Syncs visible 3D offerings inside the player's basket based on Day 23 purchase flags. */
  static syncPlayerBasket(basket, state) {
    const it = basket?.userData?.items; if (!it) return;
    it.carpBag.visible = Boolean(state.hasCarp); it.crownParcel.visible = Boolean(state.hasCrowns);
    it.flowerBunch.visible = Boolean(state.hasFlowers);
    if (it.photoPrint) it.photoPrint.visible = Boolean(state.printedMomPhoto);
  }

  /** Syncs green Dong leaves & sticky rice inside Mom's basket. */
  static syncMomBasket(basket, hasShopped) {
    const it = basket?.userData?.items;
    if (it?.dongLeaves) it.dongLeaves.visible = Boolean(hasShopped);
  }
}
