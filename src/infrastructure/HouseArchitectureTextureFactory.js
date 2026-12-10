import * as THREE from "three";

const CACHE = new Map();
const getTex = (k, w, h, draw, rx = 1, ry = 1) => {
  if (CACHE.has(k)) return CACHE.get(k);
  if (typeof document === "undefined") { const t = new THREE.DataTexture(new Uint8Array([220, 200, 170, 255]), 1, 1); t.needsUpdate = true; CACHE.set(k, t); return t; }
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  CACHE.set(k, t); return t;
};

/** Generates cached procedural CanvasTextures for Vietnamese lime plaster, carved wood doors, bluestone, and seals. */
export class HouseArchitectureTextureFactory {
  /** Creates warm sunlit lime-washed golden-cream stucco plaster with lower-wall patina. */
  static createPlasterWallTexture() {
    return getTex("plaster", 256, 256, (ctx) => {
      ctx.fillStyle = "#eed9b5"; ctx.fillRect(0, 0, 256, 256);
      let s = 31; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 120; i += 1) {
        ctx.fillStyle = i % 2 ? "rgba(255,244,218,0.22)" : "rgba(186,154,112,0.16)";
        ctx.beginPath(); ctx.arc(r() * 256, r() * 256, 10 + r() * 26, 0, Math.PI * 2); ctx.fill();
      }
      const g = ctx.createLinearGradient(0, 196, 0, 256);
      g.addColorStop(0, "rgba(92,74,48,0)"); g.addColorStop(1, "rgba(92,74,48,0.26)");
      ctx.fillStyle = g; ctx.fillRect(0, 196, 256, 60);
    }, 2, 1);
  }

  /** Creates a 3-panel Vietnamese cua buc ban ironwood door texture with glowing upper lattice and brass rings. */
  static createCarvedWoodDoorTexture() {
    return getTex("door", 256, 256, (ctx) => {
      ctx.fillStyle = "#542712"; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8b94c"; ctx.fillRect(22, 20, 212, 74);
      ctx.fillStyle = "#461e0c";
      for (let x = 22; x < 234; x += 18) ctx.fillRect(x, 18, 6, 78);
      for (const y of [16, 54, 92, 236]) ctx.fillRect(14, y, 228, 10);
      for (const x of [14, 232]) ctx.fillRect(x, 16, 10, 230);
      ctx.strokeStyle = "#b47b38"; ctx.lineWidth = 3; ctx.strokeRect(32, 114, 192, 112);
      ctx.fillStyle = "#693218"; ctx.fillRect(36, 118, 184, 104);
      ctx.save(); ctx.translate(128, 168); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(-19, -19, 38, 38);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2; ctx.strokeRect(-16, -16, 32, 32);
      ctx.restore();
      ctx.fillStyle = "#fde047"; ctx.font = "bold 16px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("PHÚC", 128, 169);
      ctx.strokeStyle = "#eab308"; ctx.lineWidth = 3;
      for (const cx of [52, 204]) { ctx.beginPath(); ctx.arc(cx, 168, 7, 0, Math.PI * 2); ctx.stroke(); }
    });
  }

  /** Creates chiseled warm-grey bluestone masonry blocks with mortar seams and subtle moss flecks. */
  static createCarvedStoneTexture() {
    return getTex("stone", 256, 256, (ctx) => {
      ctx.fillStyle = "#948f83"; ctx.fillRect(0, 0, 256, 256);
      let s = 77; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let row = 0; row < 4; row += 1) {
        const ox = (row % 2) * 32;
        for (let col = -1; col < 5; col += 1) {
          const v = 166 + Math.floor(r() * 22);
          ctx.fillStyle = `rgb(${v},${v - 5},${v - 14})`;
          ctx.fillRect(col * 64 + ox + 2, row * 64 + 2, 60, 60);
        }
      }
      for (let i = 0; i < 40; i += 1) {
        ctx.fillStyle = "rgba(84,110,58,0.22)";
        ctx.beginPath(); ctx.arc(r() * 256, r() * 256, 3 + r() * 6, 0, Math.PI * 2); ctx.fill();
      }
    }, 3, 1);
  }

  /** Creates dark ironwood (go lim) vertical grain texture for veranda pillars and brackets. */
  static createTimberGrainTexture() {
    return getTex("timber", 128, 256, (ctx) => {
      ctx.fillStyle = "#5c3218"; ctx.fillRect(0, 0, 128, 256);
      let s = 13; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 95; i += 1) {
        ctx.fillStyle = i % 2 ? "rgba(38,16,6,0.34)" : "rgba(128,74,40,0.24)";
        ctx.fillRect(r() * 128, r() * 256, 2 + r() * 3, 30 + r() * 90);
      }
    }, 1, 2);
  }

  /** Creates a crisp transparent crimson diamond PHUC paper-cut decal for wooden house double doors. */
  static createLuckySealTexture() {
    return getTex("seal", 128, 128, (ctx) => {
      ctx.clearRect(0, 0, 128, 128);
      ctx.save(); ctx.translate(64, 64); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(-38, -38, 76, 76);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 4; ctx.strokeRect(-32, -32, 64, 64);
      ctx.restore();
      ctx.fillStyle = "#fef08a"; ctx.font = "bold 24px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("PHÚC", 64, 65);
    });
  }
}
