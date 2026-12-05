import * as THREE from "three";

const VI_SERIF = '"Times New Roman", "Cambria", "Segoe UI", serif';

/**
 * Generates high-resolution procedural CanvasTextures for the traditional Vietnamese Ancestral Altar:
 * gilded Hoanh Phi calligraphy plaque, carved CNC wood backdrop, crimson silk brocade yiem skirt,
 * and lacquered ancestral tablet (Bai Vi).
 */
export class AltarTextureFactory {
  /** Creates an sRGB CanvasTexture configured for crisp anisotropic altar rendering. */
  static makeCanvasTex(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /** Creates the overhead gilded crimson Hoanh Phi plaque reading "ĐỨC LƯU QUANG". */
  static createHoanhPhiTexture() {
    return this.makeCanvasTex(1024, 320, (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#5c0909"); bg.addColorStop(0.5, "#8b1111"); bg.addColorStop(1, "#450707");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 14; ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 4; ctx.strokeRect(28, 28, w - 56, h - 56);
      for (const [cx, cy] of [[52, 52], [w - 52, 52], [52, h - 52], [w - 52, h - 52]]) {
        ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 4; ctx.strokeRect(cx - 14, cy - 14, 28, 28);
      }
      ctx.fillStyle = "#fde047"; ctx.font = `bold 96px ${VI_SERIF}`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
      ctx.fillText("ĐỨC LƯU QUANG", w / 2, h / 2 - 6);
      ctx.shadowBlur = 0; ctx.fillStyle = "#fcd34d"; ctx.font = `22px ${VI_SERIF}`;
      ctx.fillText("❖   GIA TIÊN TIỀN TỔ   ❖", w / 2, h - 58);
    });
  }

  /** Creates the dark carved wood CNC lattice panel (vach hau) behind the altar. */
  static createWallBackdropTexture() {
    return this.makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#2b1308"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#5c2a12"; ctx.lineWidth = 6; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = "rgba(217, 119, 6, 0.35)"; ctx.lineWidth = 3;
      for (let i = 36; i < w - 36; i += 44) {
        ctx.strokeRect(i, 28, 28, h - 56);
      }
      const cx = w / 2, cy = h / 2 - 20;
      const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 165);
      halo.addColorStop(0, "rgba(251, 191, 36, 0.28)"); halo.addColorStop(1, "rgba(43, 19, 8, 0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, 165, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, 124, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 108, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(245, 158, 11, 0.55)";
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
        ctx.save(); ctx.translate(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    });
  }

  /** Creates rich crimson silk brocade cloth with golden lotus medallion & tassel hem (yem ban tho). */
  static createBrocadeClothTexture() {
    return this.makeCanvasTex(512, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#7f1d1d"); grad.addColorStop(0.55, "#991b1b"); grad.addColorStop(1, "#5c0b0b");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 6; ctx.strokeRect(10, 10, w - 20, h - 38);
      ctx.fillStyle = "#facc15";
      for (let x = 8; x < w; x += 14) ctx.fillRect(x, h - 22, 6, 18);
      const cx = w / 2, cy = h / 2 - 12;
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(250, 204, 21, 0.82)";
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        ctx.save(); ctx.translate(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(0, 0, 16, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    });
  }

  /** Creates the lacquered red-and-gold ancestral tablet face (Bai Vi Gia Tien). */
  static createAncestralTabletTexture() {
    return this.makeCanvasTex(512, 768, (ctx, w, h) => {
      ctx.fillStyle = "#690c0c"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 20; ctx.strokeRect(20, 20, w - 40, h - 40);
      ctx.fillStyle = "#fde047"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `bold 72px ${VI_SERIF}`;
      ["CỬU", "HUYỀN", "THẤT", "TỔ"].forEach((word, i) => ctx.fillText(word, w / 2, 188 + i * 130));
    });
  }
}
