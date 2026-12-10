import * as THREE from "three";

/** Generates procedural CanvasTextures for countryside soil, red bricks, and scalloped roof tiles. */
export class ProceduralTextureFactory {
  static _cache = new Map();

  /** Returns a cached procedural texture for the given key or builds it once. */
  static getCached(key, builder) {
    if (!this._cache.has(key)) this._cache.set(key, builder());
    return this._cache.get(key);
  }

  /** Creates a rich Vietnamese countryside loamy soil texture with fine earth grain and moss specks. */
  static createPaperGroundTexture() {
    return this.getCached("paperGround", () => {
      if (typeof document === "undefined") return new THREE.DataTexture(new Uint8Array([155, 129, 91, 255]), 1, 1);
      const c = document.createElement("canvas"); c.width = 512; c.height = 512;
      const ctx = c.getContext("2d"); ctx.fillStyle = "#9b815b"; ctx.fillRect(0, 0, 512, 512);
      let s = 59; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 320; i += 1) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(120,96,64,0.14)" : i % 3 === 1 ? "rgba(176,148,108,0.14)" : "rgba(104,122,68,0.10)";
        const x = r() * 512, y = r() * 512, rx = 12 + r() * 34, ry = 5 + r() * 14, ang = r() * Math.PI;
        for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
          ctx.beginPath(); ctx.ellipse(x + ox, y + oy, rx, ry, ang, 0, Math.PI * 2); ctx.fill();
        }
      }
      for (let i = 0; i < 4200; i += 1) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(74,56,36,0.22)" : i % 3 === 1 ? "rgba(212,188,148,0.18)" : "rgba(92,110,54,0.14)";
        ctx.fillRect(r() * 512, r() * 512, 1.5 + r() * 2.5, 1.5 + r() * 2);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(22, 22); tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
  }

  /** Creates a repeating weathered terracotta red-brick pavement and masonry texture. */
  static createRedBrickTexture(repeatX = 4, repeatY = 4) {
    return this.getCached(`redBrick:${repeatX}:${repeatY}`, () => {
      if (typeof document === "undefined") return new THREE.DataTexture(new Uint8Array([165, 72, 50, 255]), 1, 1);
      const c = document.createElement("canvas"); c.width = 256; c.height = 256;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#bfa07a"; ctx.fillRect(0, 0, 256, 256);
      const brickW = 64, brickH = 32; let s = 17;
      const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let r = 0; r < 8; r += 1) {
        const offset = (r % 2) * (brickW / 2);
        for (let col = -1; col <= 4; col += 1) {
          const x = col * brickW + offset + 2, y = r * brickH + 2;
          const shade = 152 + Math.floor(rand() * 32);
          ctx.fillStyle = `rgb(${shade},${64 + Math.floor(rand() * 16)},${46 + Math.floor(rand() * 10)})`;
          ctx.fillRect(x, y, brickW - 4, brickH - 4);
          ctx.fillStyle = "rgba(255,220,185,0.12)"; ctx.fillRect(x, y, brickW - 4, 3);
        }
      }
      for (let i = 0; i < 35; i += 1) {
        ctx.fillStyle = "rgba(74,104,48,0.22)";
        ctx.beginPath(); ctx.arc(rand() * 256, rand() * 256, 2 + rand() * 4, 0, Math.PI * 2); ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeatX, repeatY); tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
  }

  /** Creates a scalloped overlapping Vietnamese terracotta roof tile (ngoi mui hai) texture. */
  static createRoofTileTexture() {
    return this.getCached("roofTile", () => {
      if (typeof document === "undefined") return new THREE.DataTexture(new Uint8Array([184, 74, 47, 255]), 1, 1);
      const c = document.createElement("canvas"); c.width = 256; c.height = 256;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#a64028"; ctx.fillRect(0, 0, 256, 256);
      const cols = 8, rows = 8, w = 256 / cols, h = 256 / rows;
      let s = 43; const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let r = -1; r < rows + 1; r += 1) {
        const ox = (r % 2) * (w * 0.5);
        for (let col = -1; col <= cols; col += 1) {
          const cx = col * w + ox, ty = r * h, shade = 162 + Math.floor(rand() * 34);
          ctx.fillStyle = `rgb(${shade},${64 + Math.floor(rand() * 14)},${40 + Math.floor(rand() * 10)})`;
          ctx.beginPath(); ctx.moveTo(cx, ty); ctx.lineTo(cx + w, ty);
          ctx.lineTo(cx + w, ty + h * 0.65); ctx.quadraticCurveTo(cx + w * 0.5, ty + h * 1.15, cx, ty + h * 0.65);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(64,18,10,0.42)"; ctx.lineWidth = 2; ctx.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 3); tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
  }
}
