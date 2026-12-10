import * as THREE from "three";
import { ContactShadowFactory } from "./ContactShadowFactory.js";

const BARK_CACHE = new Map();
const BARK_PALETTES = {
  village: { base: "#6e5138", ridge: "#866648", groove: "#47311f", moss: "rgba(96,126,56,0.34)", seed: 19 },
  banyan: { base: "#6a5b4c", ridge: "#847362", groove: "#463a2f", moss: "rgba(86,118,54,0.42)", seed: 53 },
  blossom: { base: "#583c2c", ridge: "#6f4e3b", groove: "#382217", moss: "rgba(104,126,64,0.28)", seed: 89 },
};

/** Generates painterly furrowed bark materials, tapered branches, and low buttress root flares. */
export class TreeBarkAndRootFactory {
  /** Returns a cached vertical-grain furrowed bark MeshLambertMaterial for tree trunks and boughs. */
  static createBarkMaterial(variant = "village") {
    if (BARK_CACHE.has(variant)) return BARK_CACHE.get(variant);
    const pal = BARK_PALETTES[variant] || BARK_PALETTES.village;
    if (typeof document === "undefined") {
      const fallback = new THREE.MeshLambertMaterial({ color: pal.base });
      BARK_CACHE.set(variant, fallback);
      return fallback;
    }
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = pal.base; ctx.fillRect(0, 0, 256, 256);
    let seed = pal.seed;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 140; i += 1) {
      const x = rand() * 256, y = rand() * 256, h = 28 + rand() * 72, w = 2 + rand() * 4;
      ctx.fillStyle = i % 2 === 0 ? pal.groove : pal.ridge;
      ctx.globalAlpha = 0.35 + rand() * 0.35;
      for (const oy of [-256, 0, 256]) ctx.fillRect(x, y + oy, w, h);
    }
    for (let i = 0; i < 36; i += 1) {
      ctx.fillStyle = pal.moss; ctx.globalAlpha = 0.4 + rand() * 0.35;
      ctx.beginPath(); ctx.ellipse(rand() * 256, rand() * 256, 5 + rand() * 10, 3 + rand() * 6, rand() * 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 3);
    const mat = new THREE.MeshLambertMaterial({ map: tex });
    BARK_CACHE.set(variant, mat);
    return mat;
  }

  /** Builds a smooth indexed tapered branch along 3D Catmull-Rom control points. */
  static createTaperedBranch(points, radiusBottom, radiusTop, material, segs = 9, radialSegs = 7) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const geo = new THREE.TubeGeometry(curve, segs, radiusBottom, radialSegs, false);
    const pos = geo.attributes.position, stride = radialSegs + 1;
    for (let i = 0; i < pos.count; i += 1) {
      const t = Math.min(1, Math.floor(i / stride) / segs);
      const ctr = curve.getPointAt(t), sc = 1 - t * (1 - radiusTop / Math.max(0.001, radiusBottom));
      pos.setXYZ(i, ctr.x + (pos.getX(i) - ctr.x) * sc, ctr.y + (pos.getY(i) - ctr.y) * sc, ctr.z + (pos.getZ(i) - ctr.z) * sc);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  /** Adds low splayed surface roots (world max.y < 0.30m even at 1.4x scale) plus soft contact shadow. */
  static addButtressRoots(tree, count, trunkR, spread, barkMat) {
    const rStart = Math.min(0.08, trunkR * 0.16), rEnd = Math.max(0.02, rStart * 0.3);
    const startY = 0.12;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + (i % 2) * 0.3;
      const ca = Math.cos(a), sa = Math.sin(a), r0 = trunkR * 0.62;
      tree.add(this.createTaperedBranch(
        [[ca * r0, startY, sa * r0], [ca * (r0 + spread * 0.45), 0.06, sa * (r0 + spread * 0.45)], [ca * spread, -0.04, sa * spread]],
        rStart, rEnd, barkMat, 5, 5
      ));
    }
    tree.add(ContactShadowFactory.createDisc(spread * 1.15, 0.32, 0.04));
  }
}
