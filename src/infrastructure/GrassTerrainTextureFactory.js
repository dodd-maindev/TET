import * as THREE from "three";

const MAT_CACHE = new Map();
const BORDER_CACHE = new Map();

const ZONE_PALETTES = {
  sunlit: { base: "#6e8e48", mottle: ["rgba(148,179,88,0.22)", "rgba(74,104,45,0.20)", "rgba(182,196,104,0.14)"], blades: ["#4c6c31", "#65893f", "#7fa352", "#95b45f", "#a9c16e"], seed: 97 },
  lush: { base: "#5c7d3c", mottle: ["rgba(126,158,76,0.22)", "rgba(58,86,34,0.24)", "rgba(154,174,90,0.12)"], blades: ["#3f5c28", "#557735", "#6d9144", "#81a354", "#95b162"], seed: 41 },
  "spring-garden": { base: "#648640", mottle: ["rgba(144,178,86,0.22)", "rgba(68,98,40,0.20)", "rgba(180,194,100,0.14)"], blades: ["#47682e", "#60843c", "#7ba04d", "#91b25b"], seed: 131 },
  "shrine-moss": { base: "#557539", mottle: ["rgba(112,146,68,0.22)", "rgba(52,78,32,0.24)", "rgba(138,160,82,0.12)"], blades: ["#3b5625", "#4f6f32", "#658840", "#7a9c4e"], seed: 211 },
  "bamboo-grove": { base: "#4e6f34", mottle: ["rgba(104,138,64,0.22)", "rgba(46,72,29,0.25)", "rgba(142,152,78,0.14)"], blades: ["#365122", "#4a6b2f", "#5f843d", "#74984c"], seed: 307 },
  "pond-bank": { base: "#5d843c", mottle: ["rgba(132,172,78,0.22)", "rgba(60,92,35,0.22)", "rgba(164,188,94,0.14)"], blades: ["#426329", "#587f37", "#6f9846", "#86ac56"], seed: 409 },
};

/** Generates seamless zone-tinted painted Vietnamese meadow and feathered-border materials. */
export class GrassTerrainTextureFactory {
  /** Returns a cached seamless painted grass MeshStandardMaterial for a village meadow zone. */
  static createMeadowMaterial(variant = "lush") {
    if (MAT_CACHE.has(variant)) return MAT_CACHE.get(variant);
    if (typeof document === "undefined") return new THREE.MeshStandardMaterial({ color: 0x5c7d3c, roughness: 0.97 });
    const tex = this.createGrassTexture(variant);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.97, metalness: 0.0 });
    MAT_CACHE.set(variant, mat);
    return mat;
  }

  /** Returns a cached soft radial mossy-fade MeshLambertMaterial for organic meadow borders. */
  static createFeatheredBorderMaterial(variant = "lush") {
    if (BORDER_CACHE.has(variant)) return BORDER_CACHE.get(variant);
    if (typeof document === "undefined") return new THREE.MeshLambertMaterial({ color: 0x5c7d3c, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
    const pal = ZONE_PALETTES[variant] || ZONE_PALETTES.lush;
    const c = document.createElement("canvas"); c.width = 256; c.height = 128;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 128, 0, 14);
    grad.addColorStop(0, pal.base); grad.addColorStop(0.32, `${pal.base}cc`); grad.addColorStop(0.72, `${pal.base}38`); grad.addColorStop(1, "rgba(92,125,60,0)");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 128);
    let seed = pal.seed + 55;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 160; i += 1) {
      const x = rand() * 256, y = 26 + rand() * 96, r = 6 + rand() * 14, fade = Math.max(0, (y - 16) / 112);
      for (const ox of [-256, 0, 256]) {
        const rg = ctx.createRadialGradient(x + ox, y, 0, x + ox, y, r);
        rg.addColorStop(0, pal.blades[i % pal.blades.length]); rg.addColorStop(1, "rgba(92,125,60,0)");
        ctx.globalAlpha = 0.36 * fade; ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(x + ox, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: 0.01 });
    BORDER_CACHE.set(variant, mat); return mat;
  }

  /** Paints a 512x512 seamless dappled grass-blade CanvasTexture with zone-specific ground flecks. */
  static createGrassTexture(variant) {
    const pal = ZONE_PALETTES[variant] || ZONE_PALETTES.lush;
    const c = document.createElement("canvas"); c.width = 512; c.height = 512; const ctx = c.getContext("2d");
    ctx.fillStyle = pal.base; ctx.fillRect(0, 0, 512, 512);
    let seed = pal.seed; const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 65; i += 1) {
      const x = rand() * 512, y = rand() * 512, r = 24 + rand() * 48;
      ctx.fillStyle = pal.mottle[i % pal.mottle.length];
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.lineCap = "round";
    for (let i = 0; i < 1600; i += 1) {
      const x = rand() * 512, y = rand() * 512, h = 7 + rand() * 14, lean = (rand() - 0.5) * 8;
      ctx.strokeStyle = pal.blades[i % pal.blades.length]; ctx.lineWidth = 1.2 + rand() * 1.4;
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
        if (x + ox < -20 || x + ox > 532 || y + oy < -20 || y + oy > 532) continue;
        ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.quadraticCurveTo(x + ox + lean * 0.5, y + oy - h * 0.5, x + ox + lean, y + oy - h); ctx.stroke();
      }
    }
    this.paintZoneGroundFlecks(ctx, variant, rand);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(0.16, 0.16);
    return tex;
  }

  /** Paints fallen petals, dried bamboo leaves, or tiny wildflowers onto the meadow ground canvas. */
  static paintZoneGroundFlecks(ctx, variant, rand) {
    if (variant === "bamboo-grove") {
      for (let i = 0; i < 95; i += 1) {
        const x = rand() * 512, y = rand() * 512, a = rand() * Math.PI;
        ctx.fillStyle = i % 2 === 0 ? "rgba(184,158,90,0.58)" : "rgba(156,132,68,0.50)";
        ctx.beginPath(); ctx.ellipse(x, y, 5 + rand() * 4, 1.3, a, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    const isSpring = variant === "spring-garden", count = isSpring ? 90 : 55;
    for (let i = 0; i < count; i += 1) {
      ctx.fillStyle = isSpring ? (i % 2 === 0 ? "rgba(244,114,182,0.68)" : "rgba(250,204,21,0.65)")
        : (i % 3 === 0 ? "rgba(254,240,138,0.65)" : "rgba(255,255,255,0.55)");
      ctx.beginPath(); ctx.arc(rand() * 512, rand() * 512, 1.4 + rand() * 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}
