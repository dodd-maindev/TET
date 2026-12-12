import * as THREE from "three";
import { MarketTextureFactory } from "./MarketTextureFactory.js";

/**
 * Builds realistic multi-petal golden Tet chrysanthemums (Cuc Dai Doa) and sculpted
 * heart-shaped betel leaves folded with scarlet phoenix wings & quartered green areca nuts.
 */
export class FlowerBetelBuilder {
  /** Creates a multi-tiered chrysanthemum flower head with 22 slender curved petals. */
  static createChrysanthemumHead(petHex, rings = 2, scale = 1) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 }));
    core.scale.y = 0.65; g.add(core);
    const ptShape = new THREE.Shape();
    ptShape.moveTo(0, 0); ptShape.quadraticCurveTo(0.011, 0.022, 0.004, 0.046);
    ptShape.quadraticCurveTo(0, 0.052, -0.004, 0.046); ptShape.quadraticCurveTo(-0.011, 0.022, 0, 0);
    const ptGeo = new THREE.ShapeGeometry(ptShape);
    const ptMat = new THREE.MeshStandardMaterial({ color: petHex, roughness: 0.45, side: THREE.DoubleSide });
    const sepMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6, side: THREE.DoubleSide });

    for (let r = 0; r < rings; r += 1) {
      const cnt = r === 0 ? 10 : 12, tilt = r === 0 ? -0.95 : -1.28, rad = r === 0 ? 0.012 : 0.018;
      for (let i = 0; i < cnt; i += 1) {
        const holder = new THREE.Group(); holder.rotation.y = (i / cnt) * Math.PI * 2 + r * 0.25;
        const p = new THREE.Mesh(ptGeo, ptMat); p.rotation.x = tilt; p.position.set(0, 0.003, rad); holder.add(p); g.add(holder);
      }
    }
    for (let s = 0; s < 5; s += 1) {
      const holder = new THREE.Group(); holder.rotation.y = (s / 5) * Math.PI * 2;
      const lf = new THREE.Mesh(ptGeo, sepMat); lf.scale.set(1.2, 0.72, 1); lf.rotation.x = -Math.PI / 2 - 0.1; lf.position.set(0, -0.008, 0.012); holder.add(lf); g.add(holder);
    }
    g.scale.setScalar(scale); return g;
  }

  /** Creates a veined heart-shaped betel leaf topped with scarlet phoenix wings & quartered areca. */
  static createPhoenixBetel(leafMat, wingMat, pithMat) {
    const g = new THREE.Group(), hShape = new THREE.Shape();
    hShape.moveTo(0, -0.055); hShape.bezierCurveTo(0.058, -0.035, 0.062, 0.035, 0, 0.072); hShape.bezierCurveTo(-0.062, 0.035, -0.058, -0.035, 0, -0.055);
    const leaf = new THREE.Mesh(new THREE.ShapeGeometry(hShape), leafMat); leaf.rotation.x = -Math.PI / 2 + 0.14; g.add(leaf);
    for (const wx of [-0.016, 0, 0.016]) {
      const w = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.048, 5), wingMat);
      w.position.set(wx, 0.025 + (wx === 0 ? 0.008 : 0), 0.004); w.rotation.set(0.32, 0, -wx * 14); g.add(w);
    }
    const wedge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.032, 6, 1, false, 0, Math.PI * 0.7), leafMat);
    wedge.position.set(0.018, 0.018, 0.024); wedge.rotation.z = 0.55; g.add(wedge);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.026, 0.014), pithMat);
    inner.position.set(0.016, 0.018, 0.024); inner.rotation.z = 0.55; g.add(inner);
    return g;
  }

  /** Creates an artisanal woven met tre offering tray with chrysanthemums & phoenix betel. */
  static createMarigoldBetelDish(quality) {
    const g = new THREE.Group();
    const weaveTex = MarketTextureFactory.getWeaveTexture("#b45309", "#facc15", 2);
    const leafTex = MarketTextureFactory.getLeafVeinTexture(quality === "wilted" ? "#3f6212" : "#15803d", "#4ade80");
    const metMat = new THREE.MeshStandardMaterial({ map: weaveTex, roughness: 0.82 });
    const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.52, side: THREE.DoubleSide });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.024, 22), metMat); base.position.y = 0.012; g.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.015, 8, 24), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.024; g.add(rim);
    const liner = new THREE.Mesh(new THREE.CircleGeometry(0.245, 20), leafMat); liner.rotation.x = -Math.PI / 2; liner.position.y = 0.026; g.add(liner);

    const isLush = quality === "lush", isWilted = quality === "wilted";
    const petHex = isWilted ? 0x92400e : quality === "sparse" ? 0xa3e635 : 0xfacc15;
    const spots = isLush
      ? [[-0.08, 0.095, -0.05], [0.08, 0.095, -0.05], [0.0, 0.13, -0.02], [-0.14, 0.075, 0.02], [0.14, 0.075, 0.02], [0.0, 0.09, -0.13]]
      : isWilted ? [[-0.07, 0.055, -0.03], [0.06, 0.052, 0.01], [0.0, 0.06, -0.09]] : [[-0.06, 0.065, -0.02], [0.06, 0.065, 0.02]];
    const stemMat = new THREE.MeshStandardMaterial({ color: isWilted ? 0x4d7c0f : 0x166534, roughness: 0.65 });

    for (const [fx, fy, fz] of spots) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, fy, 6), stemMat); stem.position.set(fx, fy * 0.5 + 0.015, fz); g.add(stem);
      const head = this.createChrysanthemumHead(petHex, isLush ? 2 : 1, isLush ? 1.05 : 0.75); head.position.set(fx, fy + 0.02, fz);
      if (isWilted) head.rotation.set(0.58, fx * 2, 0.48); else head.rotation.x = 0.25;
      g.add(head);
    }
    return g;
  }

  /** Creates a crimson-lacquer ceremonial betel dish (coi trau tem canh phuong) without marigolds. */
  static createBetelTrayOnly() {
    const g = new THREE.Group();
    const dishMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.35 }), goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.55, roughness: 0.3 });
    const leafMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getLeafVeinTexture("#15803d", "#4ade80"), roughness: 0.5, side: THREE.DoubleSide });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 }), pithMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.65 });
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.14, 0.036, 20), dishMat); dish.position.y = 0.018;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.010, 6, 22), goldMat); rim.rotation.x = Math.PI / 2; rim.position.y = 0.036;
    g.add(dish, rim);
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + 0.3, bt = this.createPhoenixBetel(leafMat, wingMat, pithMat);
      bt.scale.setScalar(1.25); bt.position.set(Math.cos(a) * 0.075, 0.042, Math.sin(a) * 0.075); bt.rotation.y = -a; g.add(bt);
    }
    return g;
  }
}
