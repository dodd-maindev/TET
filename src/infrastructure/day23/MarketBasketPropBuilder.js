import * as THREE from "three";
import { MarketTextureFactory } from "./MarketTextureFactory.js";
import { CarpFishFactory } from "../CarpFishFactory.js";

/**
 * Builds sculpted oval woven Tet market baskets ("Lan Di Cho") anchored at the top grip (0,0,0)
 * with braided rim collars, twin curved handles, and live toggleable 3D grocery contents.
 */
export class MarketBasketPropBuilder {
  /** Creates a complete handheld woven market basket (origin at handle grip top). */
  static createBasket(variant = "crimson") {
    const g = new THREE.Group();
    const isCrimson = variant === "crimson";
    const tex = MarketTextureFactory.getWeaveTexture(isCrimson ? "#991b1b" : "#92400e", isCrimson ? "#fca5a5" : "#facc15", 3);
    const bodyMat = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.015, roughness: 0.65, side: THREE.DoubleSide });
    const rimMat = new THREE.MeshStandardMaterial({ color: isCrimson ? 0xdc2626 : 0xb45309, roughness: 0.45 });
    const strapMat = new THREE.MeshStandardMaterial({ color: isCrimson ? 0xb91c1c : 0x78350f, roughness: 0.4 });

    const pts = [[0, 0], [0.095, 0.006], [0.122, 0.10], [0.138, 0.215], [0.128, 0.228]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), bodyMat);
    body.scale.set(1.36, 1.0, 0.82); body.position.y = -0.33; g.add(body);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(0.10, 16), rimMat);
    floor.rotation.x = -Math.PI / 2; floor.scale.set(1.32, 0.80, 1); floor.position.y = -0.315; g.add(floor);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.013, 8, 24), rimMat);
    collar.rotation.x = Math.PI / 2; collar.scale.set(1.36, 0.82, 1); collar.position.y = -0.102; g.add(collar);

    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.088, -0.102, s * 0.052), new THREE.Vector3(-0.060, -0.020, s * 0.025),
        new THREE.Vector3(0, 0, s * 0.012), new THREE.Vector3(0.060, -0.020, s * 0.025),
        new THREE.Vector3(0.088, -0.102, s * 0.052),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.0085, 6, false), strapMat));
    }

    const items = this.buildContentGroups();
    Object.values(items).forEach((sub) => { sub.visible = false; g.add(sub); });
    g.userData.items = items;
    return g;
  }

  /** Pre-builds miniature 3D groceries seated naturally inside the basket opening. */
  static buildContentGroups() {
    const leafTex = MarketTextureFactory.getLeafVeinTexture();
    const brocadeTex = MarketTextureFactory.getBrocadeTexture("#b91c1c");
    const dongLeaves = new THREE.Group();
    const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.55 });
    for (let i = 0; i < 3; i += 1) {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.24, 10), leafMat);
      roll.rotation.set(0.32, 0, -0.22 + i * 0.22); roll.position.set(-0.05 + i * 0.04, -0.11, -0.02 + (i % 2) * 0.03);
      dongLeaves.add(roll);
    }
    const ricePouch = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 }));
    ricePouch.scale.set(1.2, 0.85, 0.9); ricePouch.position.set(0.07, -0.14, 0.02); dongLeaves.add(ricePouch);

    const carpBag = new THREE.Group();
    const waterBag = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.58, roughness: 0.18 }));
    waterBag.scale.set(1.15, 0.95, 0.95); waterBag.position.set(-0.08, -0.13, 0); carpBag.add(waterBag);
    const miniCarp = CarpFishFactory.createCarp("orange", 0.14); miniCarp.position.set(-0.08, -0.13, 0); miniCarp.rotation.y = 0.7; carpBag.add(miniCarp);

    const crownParcel = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.09), new THREE.MeshStandardMaterial({ map: brocadeTex, roughness: 0.42 }));
    box.position.set(0.01, -0.12, -0.01); box.rotation.y = 0.25; crownParcel.add(box);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.016, 0.02), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6 }));
    trim.position.set(0.01, -0.082, -0.01); crownParcel.add(trim);

    const flowerBunch = new THREE.Group();
    const stemWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.026, 0.11, 10), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 }));
    stemWrap.position.set(0.09, -0.11, 0.01); stemWrap.rotation.z = -0.32; flowerBunch.add(stemWrap);
    const bloomMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    for (const [fx, fy, fz] of [[0.10, -0.05, 0.01], [0.13, -0.06, -0.02], [0.08, -0.06, 0.04]]) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.028, 1), bloomMat); m.position.set(fx, fy, fz); flowerBunch.add(m);
    }
    const photoPrint = new THREE.Group(); photoPrint.position.set(0.03, -0.072, 0.035); photoPrint.rotation.set(-0.22, 0.18, -0.08);
    photoPrint.add(new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.088, 0.012), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4 })));
    const pInner = new THREE.Mesh(new THREE.PlaneGeometry(0.092, 0.066), new THREE.MeshBasicMaterial({ color: 0xfef3c7 })); pInner.position.z = 0.007; photoPrint.add(pInner);
    return { dongLeaves, carpBag, crownParcel, flowerBunch, photoPrint };
  }

  /** Syncs visible 3D offerings inside the player's basket based on Day 23 purchase flags. */
  static syncPlayerBasket(basket, state) {
    const it = basket?.userData?.items; if (!it) return;
    it.carpBag.visible = Boolean(state.hasCarp);
    it.crownParcel.visible = Boolean(state.hasCrowns);
    it.flowerBunch.visible = Boolean(state.hasFlowers);
    if (it.photoPrint) it.photoPrint.visible = Boolean(state.printedMomPhoto);
  }

  /** Syncs green Dong leaves & sticky rice inside Mom's basket. */
  static syncMomBasket(basket, hasShopped) {
    const it = basket?.userData?.items;
    if (it?.dongLeaves) it.dongLeaves.visible = Boolean(hasShopped);
  }
}
