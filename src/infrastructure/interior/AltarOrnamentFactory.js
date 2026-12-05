import * as THREE from "three";
import { AltarTextureFactory } from "./AltarTextureFactory.js";
import { AltarTetOfferingsFactory } from "./AltarTetOfferingsFactory.js";

/**
 * Populates the widened An Gian Tho (y = 1.28) with centered sacred ancestral items (Ngai Tho,
 * Choe Tho, Dinh Dong, Bat Huong, Ky Chen Nuoc, candles, oil lamps, flower vases) and Tet offerings.
 */
export class AltarOrnamentFactory {
  /** Shared mesh placement helper to keep ornament assembly DRY and concise. */
  static add(group, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); group.add(m); return m; }

  /** Builds all ornaments atop An Gian and returns { rightOfferingsGroup }. */
  static populate(group, { wood, gold, red }, altarFlames) {
    const bronze = new THREE.MeshStandardMaterial({ color: 0xb47b2b, metalness: 0.78, roughness: 0.28 });
    const porcelain = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.05 });
    const cobalt = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.28 });
    const waxMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xff8c00, transparent: true, opacity: 0.32, depthWrite: false });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.55, roughness: 0.15 });
    const m = (geo, mat, x, y, z) => this.add(group, geo, mat, x, y, z);

    // 1. Ngai Tho & Bai Vi at (0, -5.98) flanked by Doi Choe Tho porcelain rice/salt jars at (±0.32, -5.96)
    m(new THREE.BoxGeometry(0.42, 0.08, 0.18), wood, 0, 1.32, -5.98);
    m(new THREE.BoxGeometry(0.32, 0.04, 0.13), gold, 0, 1.38, -5.98);
    for (const sx of [-0.13, 0.13]) m(new THREE.CylinderGeometry(0.018, 0.02, 0.44, 8), gold, sx, 1.62, -5.98);
    m(new THREE.BoxGeometry(0.36, 0.05, 0.13), red, 0, 1.85, -5.98);
    m(new THREE.ConeGeometry(0.11, 0.09, 4), gold, 0, 1.92, -5.98);
    m(new THREE.BoxGeometry(0.19, 0.36, 0.03), new THREE.MeshStandardMaterial({ map: AltarTextureFactory.createAncestralTabletTexture(), roughness: 0.35 }), 0, 1.59, -5.98);
    for (const sx of [-1, 1]) {
      m(new THREE.SphereGeometry(0.052, 12, 10), porcelain, sx * 0.32, 1.345, -5.96).scale.set(1, 1.35, 1);
      m(new THREE.TorusGeometry(0.048, 0.008, 6, 14), cobalt, sx * 0.32, 1.35, -5.96).rotation.x = Math.PI / 2;
      m(new THREE.ConeGeometry(0.032, 0.035, 10), gold, sx * 0.32, 1.42, -5.96);
    }

    // 2. Dinh Dong Tam Su at (0, -5.66) + Bat Huong at (0, -5.24) + Ky 3 Chen Nuoc at (0, -4.99)
    m(new THREE.CylinderGeometry(0.105, 0.115, 0.04, 14), wood, 0, 1.30, -5.66);
    for (let i = 0; i < 3; i += 1) m(new THREE.CylinderGeometry(0.014, 0.018, 0.09, 8), bronze, Math.sin((i / 3) * Math.PI * 2) * 0.06, 1.36, -5.66 + Math.cos((i / 3) * Math.PI * 2) * 0.06);
    m(new THREE.SphereGeometry(0.092, 16, 12), bronze, 0, 1.44, -5.66).scale.set(1.08, 0.78, 1.0);
    for (const sx of [-1, 1]) m(new THREE.TorusGeometry(0.028, 0.008, 8, 12), bronze, sx * 0.105, 1.46, -5.66);
    m(new THREE.CylinderGeometry(0.078, 0.088, 0.04, 14), bronze, 0, 1.51, -5.66);
    m(new THREE.SphereGeometry(0.024, 10, 8), gold, 0, 1.54, -5.66);

    m(new THREE.CylinderGeometry(0.125, 0.132, 0.03, 18), wood, 0, 1.295, -5.24);
    m(new THREE.CylinderGeometry(0.118, 0.095, 0.19, 18), porcelain, 0, 1.40, -5.24);
    m(new THREE.CylinderGeometry(0.114, 0.110, 0.05, 18), cobalt, 0, 1.40, -5.24);
    m(new THREE.TorusGeometry(0.114, 0.008, 8, 22), gold, 0, 1.495, -5.24).rotation.x = Math.PI / 2;
    m(new THREE.CylinderGeometry(0.104, 0.104, 0.012, 16), new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.95 }), 0, 1.488, -5.24);
    const incMats = [new THREE.MeshStandardMaterial({ color: 0xdc2626 }), new THREE.MeshStandardMaterial({ color: 0x78350f }), new THREE.MeshBasicMaterial({ color: 0xff5722 })];
    for (const [rx, rz] of [[-0.07, -0.07], [0.06, 0.07], [-0.03, 0.09], [0.08, -0.04], [0, 0]]) {
      const st = new THREE.Group(); st.position.set(0, 1.49, -5.24); st.rotation.set(rx, 0, rz);
      [[0.003, 0.07, 0.035, incMats[0]], [0.003, 0.17, 0.155, incMats[1]]].forEach(([r, h, y, mat]) => this.add(st, new THREE.CylinderGeometry(r, r, h, 5), mat, 0, y, 0));
      this.add(st, new THREE.SphereGeometry(0.005, 5, 5), incMats[2], 0, 0.245, 0); group.add(st);
    }
    m(new THREE.BoxGeometry(0.24, 0.028, 0.07), wood, 0, 1.294, -4.99);
    for (const cx of [-0.075, 0, 0.075]) {
      m(new THREE.CylinderGeometry(0.025, 0.017, 0.038, 12), porcelain, cx, 1.326, -4.99);
      m(new THREE.TorusGeometry(0.024, 0.003, 6, 12), gold, cx, 1.345, -4.99).rotation.x = Math.PI / 2;
    }

    // 3. Doi Chan Nen Dong (±0.42, -5.70), Doi Den Dau Tho (±0.28, -5.42) & Lo Hoa (±1.32, -5.88)
    for (const sx of [-1, 1]) {
      const cx = sx * 0.42, cz = -5.70, lx = sx * 0.28, lz = -5.42;
      m(new THREE.CylinderGeometry(0.065, 0.085, 0.04, 14), bronze, cx, 1.30, cz);
      m(new THREE.CylinderGeometry(0.02, 0.032, 0.15, 10), bronze, cx, 1.385, cz);
      m(new THREE.CylinderGeometry(0.062, 0.042, 0.024, 14), gold, cx, 1.47, cz);
      m(new THREE.CylinderGeometry(0.025, 0.027, 0.21, 10), waxMat, cx, 1.59, cz);
      const fl = m(new THREE.SphereGeometry(0.017, 8, 8), flameMat, cx, 1.72, cz); fl.scale.set(0.65, 1.55, 0.65);
      altarFlames.push({ flame: fl, glow: m(new THREE.SphereGeometry(0.05, 10, 8), glowMat, cx, 1.72, cz), phase: sx * 1.4 });
      m(new THREE.CylinderGeometry(0.044, 0.05, 0.085, 12), bronze, lx, 1.322, lz);
      m(new THREE.CylinderGeometry(0.024, 0.034, 0.08, 10), glassMat, lx, 1.405, lz);
      const lfl = m(new THREE.SphereGeometry(0.011, 6, 6), flameMat, lx, 1.39, lz); lfl.scale.set(0.7, 1.4, 0.7);
      altarFlames.push({ flame: lfl, glow: m(new THREE.SphereGeometry(0.032, 8, 6), glowMat, lx, 1.39, lz), phase: sx * 2.1 + 0.7 });
      this.addVaseWithFlowers(group, sx * 1.32, -5.88, sx < 0 ? "dao" : "cuc", { wood, gold, porcelain, cobalt });
    }
    return AltarTetOfferingsFactory.populate(group, { wood, gold, red, porcelain, cobalt });
  }

  /** Builds a porcelain blue-and-white vase with peach blossoms (left) or Tet chrysanthemums (right). */
  static addVaseWithFlowers(group, vx, vz, kind, { wood, gold, porcelain, cobalt }) {
    const m = (geo, mat, x, y, z) => this.add(group, geo, mat, x, y, z);
    m(new THREE.CylinderGeometry(0.088, 0.095, 0.03, 14), wood, vx, 1.295, vz);
    m(new THREE.SphereGeometry(0.092, 14, 12), porcelain, vx, 1.44, vz).scale.set(1, 1.45, 1);
    m(new THREE.TorusGeometry(0.09, 0.012, 8, 16), cobalt, vx, 1.44, vz).rotation.x = Math.PI / 2;
    m(new THREE.CylinderGeometry(0.05, 0.04, 0.11, 12), porcelain, vx, 1.60, vz);
    m(new THREE.TorusGeometry(0.05, 0.006, 6, 14), gold, vx, 1.655, vz).rotation.x = Math.PI / 2;
    const stemM = new THREE.MeshStandardMaterial({ color: kind === "dao" ? 0x4a2511 : 0x166534, roughness: 0.8 });
    const petalM = new THREE.MeshStandardMaterial({ color: kind === "dao" ? 0xf472b6 : 0xfacc15, roughness: 0.45 });
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + 0.3, r = 0.055 + (i % 2) * 0.055, by = 1.72 + (i % 3) * 0.08;
      m(new THREE.CylinderGeometry(0.006, 0.009, 0.19, 6), stemM, vx + Math.cos(a) * r * 0.45, by - 0.04, vz + Math.sin(a) * r * 0.45).rotation.set(Math.sin(a) * 0.38, 0, -Math.cos(a) * 0.38);
      m(new THREE.SphereGeometry(kind === "dao" ? 0.03 : 0.04, 8, 6), petalM, vx + Math.cos(a) * r, by + 0.05, vz + Math.sin(a) * r);
    }
    m(new THREE.SphereGeometry(kind === "dao" ? 0.032 : 0.044, 8, 6), petalM, vx, 1.88, vz);
  }
}
