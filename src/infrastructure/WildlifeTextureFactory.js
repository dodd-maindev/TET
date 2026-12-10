import * as THREE from "three";

/**
 * Generates procedural Bezier alpha-cutout wing and feather textures for daytime wildlife.
 */
export class WildlifeTextureFactory {
  static _cache = new Map();

  /** Returns a cached CanvasTexture or a safe 1x1 DataTexture in headless Node. */
  static getCached(key, w, h, fallbackRgba, painter) {
    if (this._cache.has(key)) return this._cache.get(key);
    if (typeof document === "undefined") {
      const fb = new THREE.DataTexture(new Uint8Array(fallbackRgba), 1, 1);
      this._cache.set(key, fb);
      return fb;
    }
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    painter(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._cache.set(key, tex);
    return tex;
  }

  /** Creates a 256x256 rounded scalloped butterfly half-wing texture (hinge u=0 to tip u=1). */
  static createButterflyWingTexture() {
    return this.getCached("bflyWing", 256, 256, [255, 255, 255, 255], (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      const wingPath = () => {
        ctx.beginPath(); ctx.moveTo(2, 112);
        ctx.bezierCurveTo(64, 48, 174, 14, 240, 28);
        ctx.bezierCurveTo(254, 42, 232, 118, 152, 134);
        ctx.bezierCurveTo(212, 148, 206, 218, 132, 240);
        ctx.bezierCurveTo(72, 254, 22, 226, 2, 194);
        ctx.closePath();
      };
      ctx.save(); wingPath(); ctx.clip();
      const grad = ctx.createRadialGradient(16, 128, 10, 128, 132, 235);
      grad.addColorStop(0, "#fffdf8"); grad.addColorStop(0.75, "#f8f4ec"); grad.addColorStop(1, "#e7dfd3");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(28, 22, 20, 0.72)"; ctx.lineWidth = 3.2;
      for (const [mx, my, cx, cy, ex, ey] of [[4, 116, 106, 62, 236, 36], [4, 122, 118, 92, 212, 92], [4, 130, 96, 122, 162, 130], [4, 154, 96, 176, 176, 198], [4, 174, 66, 208, 120, 236]]) {
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
      }
      wingPath(); ctx.strokeStyle = "#1c1614"; ctx.lineWidth = 22; ctx.stroke();
      ctx.fillStyle = "#fff8ee";
      for (const [dx, dy, dr] of [[235, 36, 4.2], [220, 74, 3.8], [198, 106, 3.4], [186, 166, 3.8], [166, 206, 3.6], [122, 236, 3.4]]) {
        ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
  }

  /** Creates a 256x256 swept crescent spring-swallow wing texture in glossy indigo-navy. */
  static createSwallowWingTexture() {
    return this.getCached("swallowWing", 256, 256, [24, 36, 64, 255], (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, 96);
      ctx.bezierCurveTo(86, 64, 184, 30, 250, 22);
      ctx.bezierCurveTo(234, 62, 174, 126, 98, 162);
      ctx.bezierCurveTo(56, 182, 22, 196, 0, 186);
      ctx.closePath(); ctx.clip();
      const grad = ctx.createLinearGradient(0, 80, 248, 28);
      grad.addColorStop(0, "#1c2d52"); grad.addColorStop(0.55, "#111b34"); grad.addColorStop(1, "#090f1e");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(128, 164, 222, 0.28)"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(4, 106); ctx.quadraticCurveTo(116, 64, 226, 34); ctx.stroke();
      ctx.strokeStyle = "rgba(218, 230, 248, 0.22)"; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i += 1) { ctx.beginPath(); ctx.moveTo(24 + i * 24, 112 - i * 10); ctx.lineTo(14 + i * 28, 186 - i * 18); ctx.stroke(); }
      ctx.restore();
    });
  }

  /** Creates a 256x128 delicate translucent veined gauze wing texture for dragonflies & honeybees. */
  static createGauzeWingTexture() {
    return this.getCached("gauzeWing", 256, 128, [232, 246, 255, 210], (ctx) => {
      ctx.clearRect(0, 0, 256, 128);
      ctx.save(); ctx.beginPath(); ctx.moveTo(2, 62);
      ctx.bezierCurveTo(72, 22, 198, 18, 248, 48);
      ctx.bezierCurveTo(256, 72, 212, 104, 134, 106);
      ctx.bezierCurveTo(74, 106, 24, 92, 2, 74);
      ctx.closePath(); ctx.clip();
      const grad = ctx.createLinearGradient(0, 20, 248, 106);
      grad.addColorStop(0, "rgba(245, 252, 255, 0.78)"); grad.addColorStop(1, "rgba(210, 234, 248, 0.52)");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 128);
      ctx.strokeStyle = "rgba(70, 96, 116, 0.45)"; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.lineWidth = 1.3;
      for (const y of [44, 58, 72, 86]) { ctx.beginPath(); ctx.moveTo(6, 66); ctx.quadraticCurveTo(118, y, 236, y * 0.72 + 12); ctx.stroke(); }
      ctx.fillStyle = "rgba(46, 52, 64, 0.75)"; ctx.fillRect(184, 30, 26, 7);
      ctx.restore();
    });
  }
}
