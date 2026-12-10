import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const TEX_CACHE = new Map(), MAT_CACHE = new Map();
const SPRAY_PALETTES = {
  village: { base: "#5a9240", hi: "#8cc462", lo: "#346028", leaf: true, seed: 11 },
  banyan: { base: "#447a3e", hi: "#74ae58", lo: "#274f26", leaf: true, seed: 29 },
  kumquat: { base: "#357442", hi: "#589c5a", lo: "#204d2a", leaf: true, seed: 47 },
  peach: { base: "#f472b6", hi: "#fbcfe8", lo: "#db2777", leaf: false, seed: 73 },
  apricot: { base: "#facc15", hi: "#fef08a", lo: "#ca8a04", leaf: false, seed: 91 },
};

/** Generates painterly alpha-cutout canopy sprays and unflipped spherical-normal foliage clusters. */
export class TreeCanopyFactory {
  /** Paints a cached 256x256 organic leaf or 5-petal blossom spray CanvasTexture with airy outer notches. */
  static createSprayTexture(key = "village") {
    if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
    const pal = SPRAY_PALETTES[key] || SPRAY_PALETTES.village;
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const ctx = c.getContext("2d"); ctx.clearRect(0, 0, 256, 256);
    let seed = pal.seed;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const count = pal.leaf ? 36 : 30;
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.35;
      const dist = i < 12 ? rand() * 34 : 32 + rand() * 58;
      const cx = 128 + Math.cos(ang) * dist, cy = 128 + Math.sin(ang) * dist;
      const col = dist < 44 ? pal.lo : (cy < 118 ? pal.hi : pal.base);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang + (rand() - 0.5) * 0.9);
      ctx.fillStyle = col;
      if (pal.leaf) {
        const len = 24 + rand() * 14, wid = 13 + rand() * 7;
        ctx.beginPath(); ctx.moveTo(-len * 0.5, 0); ctx.quadraticCurveTo(0, -wid, len * 0.6, 0);
        ctx.quadraticCurveTo(0, wid, -len * 0.5, 0); ctx.fill();
      } else {
        for (let p = 0; p < 5; p += 1) {
          const pa = (p / 5) * Math.PI * 2; ctx.beginPath();
          ctx.ellipse(Math.cos(pa) * 9, Math.sin(pa) * 9, 8.5, 6, pa, 0, Math.PI * 2); ctx.fill();
        }
        if (i % 5 === 0) { ctx.fillStyle = "#4d7c36"; ctx.beginPath(); ctx.ellipse(-12, 8, 9, 4.5, -0.5, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    TEX_CACHE.set(key, tex); return tex;
  }

  /** Returns a cached MeshLambertMaterial with unflipped double-sided lighting (zero black backfaces). */
  static createFoliageMaterial(key = "village") {
    if (MAT_CACHE.has(key)) return MAT_CACHE.get(key);
    const pal = SPRAY_PALETTES[key] || SPRAY_PALETTES.village;
    if (typeof document === "undefined") {
      const m = new THREE.MeshLambertMaterial({ color: pal.base, alphaTest: 0.4, side: THREE.DoubleSide, vertexColors: true });
      MAT_CACHE.set(key, m); return m;
    }
    const mat = new THREE.MeshLambertMaterial({ map: this.createSprayTexture(key), alphaTest: 0.40, side: THREE.DoubleSide, vertexColors: true });
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection = 1.0;\nvec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;");
    };
    mat.customProgramCacheKey = () => "tet-tree-foliage-v1";
    MAT_CACHE.set(key, mat); return mat;
  }

  /** Builds a single indexed fluffy canopy cluster from an inner volume + cupped Fibonacci spray cards. */
  static createCanopyCluster(radius, material, { cardCount = 15, flattenY = 0.78, seed = 1 } = {}) {
    const parts = [], m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), eul = new THREE.Euler();
    const core = new THREE.SphereGeometry(radius * 0.52, 7, 5);
    core.scale(1, flattenY, 1); parts.push(core);
    const cardSize = radius * 1.18, phi = Math.PI * (3 - Math.sqrt(5));
    let s = seed + 17; const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

    for (let i = 0; i < cardCount; i += 1) {
      const y = 1 - ((i + 0.5) / cardCount) * 2, rShell = Math.sqrt(Math.max(0, 1 - y * y)), th = i * phi, dist = radius * (0.56 + rand() * 0.36);
      pos.set(Math.cos(th) * rShell * dist, y * dist * flattenY, Math.sin(th) * rShell * dist);
      const card = new THREE.PlaneGeometry(cardSize, cardSize, 2, 2), cp = card.attributes.position;
      for (let k = 0; k < cp.count; k += 1) cp.setZ(k, -0.14 * (cp.getX(k) ** 2 + cp.getY(k) ** 2) / Math.max(0.2, cardSize));
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize());
      q.multiply(new THREE.Quaternion().setFromEuler(eul.set((rand() - 0.5) * 0.35, (rand() - 0.5) * 0.35, rand() * Math.PI * 2)));
      m4.compose(pos, q, new THREE.Vector3(0.84 + rand() * 0.32, 0.84 + rand() * 0.32, 1));
      card.applyMatrix4(m4); parts.push(card);
    }

    const geo = mergeGeometries(parts, false); parts.forEach((p) => p.dispose());
    const gp = geo.attributes.position, gn = geo.attributes.normal, col = new Float32Array(gp.count * 3);
    for (let i = 0; i < gp.count; i += 1) {
      const vx = gp.getX(i), vy = gp.getY(i), vz = gp.getZ(i), nx = vx, ny = vy + radius * 0.48, nz = vz, nl = Math.hypot(nx, ny, nz) || 1;
      gn.setXYZ(i, nx / nl, ny / nl, nz / nl);
      const ao = THREE.MathUtils.clamp(0.76 + (vy / Math.max(0.2, radius * flattenY)) * 0.24 + Math.min(1, Math.hypot(vx, vy, vz) / radius) * 0.14, 0.68, 1.12);
      col[i * 3] = ao; col[i * 3 + 1] = ao; col[i * 3 + 2] = ao * 0.96;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, material); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
  }
}
