import * as THREE from "three";

const CACHE = new Map();

/**
 * Generates cached CanvasTextures & bump maps for Bat Trang blue-and-white porcelain bowls,
 * glistening vermilion Xoi Gac glutinous rice grains, and golden steamed mung bean topping.
 */
export class Day23BreakfastTextureFactory {
  /** Builds or returns a cached CanvasTexture by key. */
  static cached(key, w, h, drawFn, repX = 1, repY = 1) {
    if (CACHE.has(key)) return CACHE.get(key);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    if (repX !== 1 || repY !== 1) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repX, repY); }
    CACHE.set(key, tex); return tex;
  }

  /** Creates a Bat Trang cobalt-blue & warm ivory ceramic texture for bowls & platters. */
  static getBatTrangBowlTexture() {
    return this.cached("bat-trang-bowl", 256, 128, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, "#fdfbf7"); g.addColorStop(0.65, "#f5f0e6"); g.addColorStop(1, "#e7e0d2");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = "#1e40af"; ctx.fillRect(0, 44, 256, 4); ctx.fillRect(0, 52, 256, 2); ctx.fillRect(0, 108, 256, 3);
      ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 2;
      for (let x = 16; x < 256; x += 32) {
        ctx.beginPath(); ctx.ellipse(x, 76, 9, 13, 0.25, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, 76, 3, 0, Math.PI * 2); ctx.fillStyle = "#1d4ed8"; ctx.fill();
        ctx.beginPath(); ctx.arc(x + 16, 62, 4, 0, Math.PI); ctx.stroke();
      }
    });
  }

  /** Creates glistening crimson-orange glutinous rice grain texture (doubles as bumpMap). */
  static getXoiGacGrainTexture() {
    return this.cached("xoi-gac-grains", 128, 128, (ctx) => {
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 0, 128, 128);
      const cols = ["#dc2626", "#ea580c", "#991b1b", "#ef4444", "#f97316"];
      for (let i = 0; i < 420; i += 1) {
        const x = (i * 53) % 128, y = (i * 89) % 128, ang = (i * 0.7) % Math.PI;
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath(); ctx.ellipse(x, y, 4.2, 2.2, ang, 0, Math.PI * 2); ctx.fill();
        if (i % 5 === 0) {
          ctx.fillStyle = "rgba(255,237,213,0.42)";
          ctx.beginPath(); ctx.ellipse(x - 0.8, y - 0.5, 1.5, 0.8, ang, 0, Math.PI * 2); ctx.fill();
        }
      }
    }, 2, 2);
  }

  /** Creates soft crumbled golden steamed mung-bean topping texture (doubles as bumpMap). */
  static getMungBeanTexture() {
    return this.cached("mung-bean-top", 128, 128, (ctx) => {
      ctx.fillStyle = "#eab308"; ctx.fillRect(0, 0, 128, 128);
      const cols = ["#facc15", "#fde047", "#ca8a04", "#fef08a"];
      for (let i = 0; i < 360; i += 1) {
        const x = (i * 47) % 128, y = (i * 73) % 128, r = 1.4 + (i % 3) * 0.6;
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }, 2, 2);
  }
}
