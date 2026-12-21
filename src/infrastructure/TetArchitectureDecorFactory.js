import * as THREE from "three";
import { StaticMeshBatcher } from "./StaticMeshBatcher.js";
const MAT_CACHE = new Map();
const RED_MAT = new THREE.MeshLambertMaterial({ color: 0xb91c1c, side: THREE.DoubleSide });
const GOLD_MAT = new THREE.MeshLambertMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
const IRON_MAT = new THREE.MeshLambertMaterial({ color: 0x3b3835 });
const WOOD_MAT = new THREE.MeshLambertMaterial({ color: 0x6b3e22 });
const LEAF_MAT = new THREE.MeshLambertMaterial({ color: 0x3b7a38 });
const EMBER_MAT = new THREE.MeshLambertMaterial({ color: 0x7c2d12, emissive: 0xf97316, emissiveIntensity: 0.75 });

const getCachedCanvasMat = (key, w, h, draw) => {
  if (MAT_CACHE.has(key)) return MAT_CACHE.get(key);
  if (typeof document === "undefined") { const m = new THREE.MeshLambertMaterial({ color: 0x991b1b }); MAT_CACHE.set(key, m); return m; }
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshLambertMaterial({ map: tex }); MAT_CACHE.set(key, mat); return mat;
};

/** Generates painted Vietnamese Tet Hoanh Phi plaques, couplets, firecrackers, bunting, and Banh Chung pots. */
export class TetArchitectureDecorFactory {
  /** Builds a deep crimson lacquer Hoanh Phi signboard with golden double border and crisp Vietnamese text. */
  static createPaintedSignboard(title, width = 3.2, height = 0.68) {
    const faceMat = getCachedCanvasMat(`sign:${title}`, 512, 128, (ctx, w, h) => {
      ctx.fillStyle = "#881313"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 6; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.lineWidth = 2; ctx.strokeRect(18, 18, w - 36, h - 36);
      for (const [cx, cy] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]]) { ctx.fillStyle = "#fde047"; ctx.fillRect(cx - 5, cy - 5, 10, 10); }
      ctx.fillStyle = "#fef08a"; ctx.font = "bold 40px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(title, w / 2, h / 2 + 2, w - 56);
    });
    const grp = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.08), GOLD_MAT);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat); face.position.z = 0.045;
    grp.add(back, face); return grp;
  }

  /** Builds a pair of vertical red Cau Doi Tet scrolls with golden rollers and vertical lettering. */
  static createPaintedCoupletPair(leftText, rightText, height = 1.85, width = 0.30) {
    const makeOne = (txt) => {
      const mat = getCachedCanvasMat(`cpl:${txt}`, 128, 512, (ctx, w, h) => {
        ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 5; ctx.strokeRect(8, 10, w - 16, h - 20);
        const words = txt.split(/\s+/), step = (h - 70) / Math.max(1, words.length);
        ctx.fillStyle = "#fef08a"; ctx.font = "bold 34px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        words.forEach((wd, i) => ctx.fillText(wd, w / 2, 46 + i * step + step * 0.45, w - 24));
      });
      const grp = new THREE.Group(), scroll = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
      scroll.position.z = 0.025; grp.add(new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, height, 0.04), RED_MAT), scroll);
      for (const y of [-height / 2, height / 2]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, width + 0.1, 6), GOLD_MAT);
        rod.rotation.z = Math.PI / 2; rod.position.y = y; grp.add(rod);
      }
      return grp;
    };
    return { left: makeOne(leftText), right: makeOne(rightText) };
  }

  /** Builds a traditional red-and-gold Vietnamese firecracker tassel (trang phao do) without runtime lights. */
  static createFirecrackerString(swayTargets = null) {
    const g = new THREE.Group(), knot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.05), RED_MAT);
    knot.rotation.z = Math.PI / 4; knot.position.y = -0.1; g.add(knot);
    const tubeGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.12, 6);
    for (let i = 0; i < 8; i += 1) {
      const m = new THREE.Mesh(tubeGeo, i % 3 === 0 ? GOLD_MAT : RED_MAT), side = i % 2 === 0 ? -1 : 1;
      m.position.set(side * 0.055, -0.24 - i * 0.085, (i % 3 - 1) * 0.02); m.rotation.z = side * 0.48; g.add(m);
    }
    if (swayTargets) { StaticMeshBatcher.batchStaticMeshes(g); swayTargets.push(g); }
    return g;
  }

  /** Builds a sagging red-and-gold festive bunting garland for house veranda tie-beams. */
  static createVerandaTetBunting(spanWidth) {
    const grp = new THREE.Group(), count = 8, triGeo = new THREE.ConeGeometry(0.12, 0.22, 3);
    triGeo.rotateZ(Math.PI); triGeo.scale(1, 1, 0.25);
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count, x = (t - 0.5) * spanWidth * 0.92, droop = -4 * t * (1 - t) * 0.26;
      const pen = new THREE.Mesh(triGeo, i % 2 === 0 ? RED_MAT : GOLD_MAT); pen.position.set(x, droop - 0.11, 0); grp.add(pen);
    }
    return grp;
  }

  /** Builds a traditional courtyard Banh Chung boiling pot over glowing embers with firewood and dong leaves. */
  static createBanhChungPotCorner() {
    const g = new THREE.Group(), brickMat = new THREE.MeshLambertMaterial({ color: 0xa1412b });
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI * 2, leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.14), brickMat);
      leg.position.set(Math.cos(a) * 0.34, 0.09, Math.sin(a) * 0.34); leg.rotation.y = a; g.add(leg);
    }
    const coals = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.06, 10), EMBER_MAT); coals.position.y = 0.03; g.add(coals);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.48, 12), IRON_MAT); pot.position.y = 0.38; pot.castShadow = true; g.add(pot);
    const lid = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.14, 12), IRON_MAT); lid.position.y = 0.68; g.add(lid);
    for (let k = 0; k < 3; k += 1) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.55, 6), WOOD_MAT);
      log.rotation.z = Math.PI / 2; log.position.set(0.72, 0.06 + (k === 2 ? 0.09 : 0), k === 2 ? 0.06 : (k - 0.5) * 0.13); g.add(log);
    }
    const leaves = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.52, 8), LEAF_MAT);
    leaves.rotation.z = Math.PI / 2; leaves.rotation.y = 0.45; leaves.position.set(-0.62, 0.11, 0.2); g.add(leaves);
    return g;
  }
}
