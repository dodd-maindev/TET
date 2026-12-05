import * as THREE from "three";
import { MarketTextureFactory } from "../day23/MarketTextureFactory.js";

/**
 * Builds detailed 3D food and fruit displays for rural Tet Market stalls:
 * Banh Chung / Gio Lua / Dua Hanh / Xoi Gac, La Dong / Sticky Rice / Mung Beans, and Five-Fruit pyramids.
 */
export class MarketFoodStallGoodsBuilder {
  /** Populates stacked Banh Chung with lat ties, sliced Gio Lua, Dua Hanh jars, and Xoi Gac tray. */
  static buildBanhChung(add, mkTray, leafMat, weaveMat) {
    mkTray(-0.92, 0.06, 0.44);
    const latMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
    const tagMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    for (let i = 0; i < 3; i += 1) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.36), leafMat);
      b.position.set(-0.92, 0.98 + i * 0.135, 0.06); b.rotation.y = i * 0.08; add(b);
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.375, 0.138, 0.026), latMat); s1.position.copy(b.position); s1.rotation.y = b.rotation.y; add(s1);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.138, 0.375), latMat); s2.position.copy(b.position); s2.rotation.y = b.rotation.y; add(s2);
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.008, 0.09), tagMat);
      tag.position.set(-0.92, b.position.y + 0.071, 0.06); tag.rotation.y = Math.PI / 4 + b.rotation.y; add(tag);
    }
    mkTray(-0.08, -0.02, 0.38);
    const gioMeatMat = new THREE.MeshStandardMaterial({ color: 0xfecdd3, roughness: 0.55 });
    for (const [gx, gz, rz] of [[-0.20, -0.04, 0.18], [0.06, -0.06, -0.14]]) {
      const gio = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.28, 14), leafMat);
      gio.rotation.z = rz; gio.position.set(gx, 1.06, gz); add(gio);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.086, 14), gioMeatMat);
      cap.rotation.x = -Math.PI / 2; cap.position.set(gx - Math.sin(rz) * 0.142, 1.06 + Math.cos(rz) * 0.142, gz); add(cap);
    }
    mkTray(0.58, 0.10, 0.34);
    const xoi = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.68 }));
    xoi.scale.y = 0.55; xoi.position.set(0.58, 0.92, 0.10); add(xoi);
    const bean = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72 }));
    bean.scale.y = 0.45; bean.position.set(0.58, 1.04, 0.10); add(bean);
    const jarMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.22, metalness: 0.14 });
    for (const [jx, jz] of [[1.15, -0.12], [1.44, 0.14]]) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.34, 14), jarMat); jar.position.set(jx, 1.05, jz); add(jar);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), tagMat); lid.position.set(jx, 1.21, jz); add(lid);
    }
  }

  /** Populates layered La Dong sheaves, coiled bamboo lat, sticky rice & mung bean thungs + wooden scoop. */
  static buildDongRice(add, leafMat, weaveMat) {
    for (let i = 0; i < 6; i += 1) {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.088, 0.76, 12), leafMat);
      roll.rotation.set(0.28, 0, -0.40 + i * 0.16); roll.position.set(-1.18 + i * 0.14, 1.24, -0.14); add(roll, true);
    }
    for (let r = 0; r < 2; r += 1) {
      const latRing = new THREE.Mesh(new THREE.TorusGeometry(0.19 - r * 0.03, 0.024, 8, 20), weaveMat);
      latRing.rotation.x = Math.PI / 2 - 0.14; latRing.position.set(-0.22, 0.92 + r * 0.05, 0.22); add(latRing, true);
    }
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
    for (const [bx, col, withScoop] of [[0.42, 0xf8fafc, true], [1.16, 0xfacc15, false]]) {
      const bsk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.28, 16), weaveMat);
      bsk.position.set(bx, 1.02, 0.02); add(bsk, true);
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }));
      mound.scale.y = 0.52; mound.position.set(bx, 1.15, 0.02); add(mound, true);
      if (withScoop) {
        const scoop = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.12, 10), woodMat);
        scoop.rotation.set(0.45, 0.3, -0.35); scoop.position.set(bx + 0.05, 1.26, 0.10); add(scoop, true);
      }
    }
  }

  /** Populates striped watermelons, curved banana hands, dimpled pomelos, tangerines & dragonfruits. */
  static buildFiveFruit(add, mkTray) {
    mkTray(-0.92, 0.06, 0.42);
    const pomMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.5 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 });
    for (const [px, py, pz] of [[-1.06, 1.02, 0.16], [-0.78, 1.02, 0.16], [-0.92, 1.02, -0.10], [-0.92, 1.19, 0.04]]) {
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 10), pomMat); pom.position.set(px, py, pz); add(pom);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 0.10), leafMat); leaf.position.set(px + 0.03, py + 0.135, pz); add(leaf);
    }
    const banMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.58 });
    for (let row = 0; row < 2; row += 1) {
      for (let i = -3; i <= 3; i += 1) {
        const ban = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.17, 4, 8), banMat);
        ban.position.set(-0.22 + i * 0.064, 0.99 + row * 0.09, 0.02 + row * 0.06 + Math.abs(i) * 0.025);
        ban.rotation.set(0.55, 0, i * 0.07); add(ban);
      }
    }
    const tangMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42 });
    mkTray(0.42, -0.04, 0.32);
    for (const [tx, ty, tz] of [[0.32, 0.98, 0.05], [0.50, 0.98, 0.05], [0.41, 0.98, -0.12], [0.41, 1.10, -0.01]]) {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), tangMat); t.scale.y = 0.85; t.position.set(tx, ty, tz); add(t);
    }
    const melMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getWatermelonTexture(), roughness: 0.36 });
    const tagMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    for (const [mx, mz] of [[0.96, 0.10], [1.34, -0.06]]) {
      const ml = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 12), melMat); ml.scale.set(0.95, 1.16, 0.95); ml.position.set(mx, 1.07, mz); add(ml);
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.01), tagMat); tag.rotation.z = Math.PI / 4; tag.position.set(mx, 1.09, mz + 0.165); add(tag);
    }
  }
}
