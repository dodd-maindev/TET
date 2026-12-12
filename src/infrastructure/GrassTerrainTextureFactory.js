import * as THREE from "three";

const MAT_CACHE = new Map();
const BORDER_CACHE = new Map();

const ZONE_PALETTES = {
  sunlit: { mottle: ["rgba(148,179,88,0.08)", "rgba(74,104,45,0.08)"], seed: 97 },
  lush: { mottle: ["rgba(126,158,76,0.08)", "rgba(58,86,34,0.08)"], seed: 41 },
  "spring-garden": { mottle: ["rgba(144,178,86,0.09)", "rgba(68,98,40,0.07)"], seed: 131 },
  "shrine-moss": { mottle: ["rgba(92,126,56,0.10)", "rgba(52,78,32,0.10)"], seed: 211 },
  "bamboo-grove": { mottle: ["rgba(94,124,54,0.10)", "rgba(46,72,29,0.10)"], seed: 307 },
  "pond-bank": { mottle: ["rgba(122,162,72,0.09)", "rgba(60,92,35,0.08)"], seed: 409 },
};

/** Generates transparent zone-specific petal/bamboo/moss ground-detail overlays with zero hard borders. */
export class GrassTerrainTextureFactory {
  /** Returns a cached transparent ground-detail overlay MeshStandardMaterial for a village meadow zone. */
  static createMeadowMaterial(variant = "lush") {
    if (MAT_CACHE.has(variant)) return MAT_CACHE.get(variant);
    if (typeof document === "undefined") {
      const fb = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false, roughness: 0.96, metalness: 0.0 });
      MAT_CACHE.set(variant, fb); return fb;
    }
    const tex = this.createGrassTexture(variant);
    const mat = new THREE.MeshStandardMaterial({
      map: tex, transparent: true, depthWrite: false, roughness: 0.96, metalness: 0.0,
      polygonOffset: true, polygonOffsetFactor: -1,
    });
    MAT_CACHE.set(variant, mat);
    return mat;
  }

  /** Returns an invisible transparent placeholder so legacy callers omit the bright border seam. */
  static createFeatheredBorderMaterial(variant = "lush") {
    if (BORDER_CACHE.has(variant)) return BORDER_CACHE.get(variant);
    const mat = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, depthWrite: false, visible: false });
    BORDER_CACHE.set(variant, mat);
    return mat;
  }

  /** Paints a transparent 512x512 detail overlay with soft mottling and zone-specific petals/leaves. */
  static createGrassTexture(variant) {
    const pal = ZONE_PALETTES[variant] || ZONE_PALETTES.lush;
    const c = document.createElement("canvas"); c.width = 512; c.height = 512; const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 512);
    let seed = pal.seed; const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 40; i += 1) {
      const x = rand() * 512, y = rand() * 512, r = 24 + rand() * 44;
      ctx.fillStyle = pal.mottle[i % pal.mottle.length];
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
        ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    this.paintZoneGroundFlecks(ctx, variant, rand);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(0.16, 0.16);
    return tex;
  }

  /** Paints fallen petals, dried bamboo leaves, or tiny wildflowers onto the transparent overlay. */
  static paintZoneGroundFlecks(ctx, variant, rand) {
    if (variant === "bamboo-grove") {
      for (let i = 0; i < 95; i += 1) {
        const x = rand() * 512, y = rand() * 512, a = rand() * Math.PI;
        ctx.fillStyle = i % 2 === 0 ? "rgba(184,158,90,0.48)" : "rgba(156,132,68,0.42)";
        ctx.beginPath(); ctx.ellipse(x, y, 5 + rand() * 4, 1.3, a, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    const isSpring = variant === "spring-garden", count = isSpring ? 90 : 45;
    for (let i = 0; i < count; i += 1) {
      ctx.fillStyle = isSpring ? (i % 2 === 0 ? "rgba(244,114,182,0.58)" : "rgba(250,204,21,0.55)")
        : (i % 3 === 0 ? "rgba(254,240,138,0.50)" : "rgba(255,255,255,0.42)");
      ctx.beginPath(); ctx.arc(rand() * 512, rand() * 512, 1.4 + rand() * 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}
