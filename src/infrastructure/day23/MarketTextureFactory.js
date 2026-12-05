import * as THREE from "three";

const TEXTURE_CACHE = new Map();

/**
 * Generates cached procedural CanvasTextures for woven bamboo, veined leaves, brocade, awnings,
 * enamel basins, and the wooden Cho Tet entrance signboard.
 */
export class MarketTextureFactory {
  /** Builds or retrieves a cached texture by key. */
  static cached(key, sizeW, sizeH, drawFn, repeatX = 1, repeatY = 1) {
    if (TEXTURE_CACHE.has(key)) return TEXTURE_CACHE.get(key);
    const c = document.createElement("canvas"); c.width = sizeW; c.height = sizeH;
    drawFn(c.getContext("2d"), sizeW, sizeH);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    if (repeatX !== 1 || repeatY !== 1) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeatX, repeatY); }
    TEXTURE_CACHE.set(key, tex); return tex;
  }

  /** Creates a crisp diagonal herringbone bamboo/rattan weave texture. */
  static getWeaveTexture(bgHex = "#92400e", strandHex = "#eab308", rep = 2) {
    return this.cached(`weave:${bgHex}:${strandHex}:${rep}`, 128, 128, (ctx) => {
      ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = "rgba(0,0,0,0.28)"; ctx.lineWidth = 3;
      for (let i = -128; i < 256; i += 16) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i + 128, 0); ctx.lineTo(i, 128); ctx.stroke(); }
      ctx.strokeStyle = strandHex; ctx.lineWidth = 5;
      for (let y = 8; y < 128; y += 16) for (let x = ((y / 16) % 2) * 16; x < 128; x += 32) { ctx.beginPath(); ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 10, y + 6); ctx.lineTo(x + 22, y - 6); ctx.stroke(); }
    }, rep, rep);
  }

  /** Creates a glossy emerald dong/banana/betel leaf texture with central rib & veins. */
  static getLeafVeinTexture(bgHex = "#15803d", veinHex = "#4ade80") {
    return this.cached(`leaf:${bgHex}:${veinHex}`, 128, 128, (ctx) => {
      ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = veinHex; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 128); ctx.stroke();
      ctx.lineWidth = 1.6;
      for (let y = 10; y < 128; y += 14) { ctx.beginPath(); ctx.moveTo(64, y); ctx.lineTo(4, y - 18); ctx.stroke(); ctx.beginPath(); ctx.moveTo(64, y); ctx.lineTo(124, y - 18); ctx.stroke(); }
    });
  }

  /** Creates a traditional crimson or royal-blue silk brocade texture with gold medallions. */
  static getBrocadeTexture(bgHex = "#b91c1c") {
    return this.cached(`brocade:${bgHex}`, 128, 128, (ctx) => {
      ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2;
      for (let y = 16; y < 128; y += 32) for (let x = ((y / 32) % 2) * 16; x < 128; x += 32) { ctx.beginPath(); ctx.arc(x + 8, y, 10, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(x + 8, y, 2.5, 0, Math.PI * 2); ctx.fill(); }
    }, 2, 2);
  }

  /** Creates a crimson lacquer and gold signboard for "CHO TET QUE HUONG". */
  static getGateBannerTexture() {
    return this.cached("gate-banner", 512, 128, (ctx) => {
      ctx.fillStyle = "#881313"; ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 6; ctx.strokeRect(8, 8, 496, 112); ctx.lineWidth = 2; ctx.strokeRect(16, 16, 480, 96);
      ctx.fillStyle = "#fef08a"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = 'bold 38px "Times New Roman", "Segoe UI", serif'; ctx.fillText("CHỢ TẾT QUÊ HƯƠNG", 256, 54);
      ctx.fillStyle = "#fde68a"; ctx.font = 'italic 18px "Times New Roman", "Segoe UI", serif'; ctx.fillText("~ Xuân An Khang · Sắm Lễ Ông Táo ~", 256, 94);
    });
  }

  /** Creates a warm striped village canvas stall awning texture. */
  static getAwningTexture(mainHex = "#9a3412", stripeHex = "#fef3c7") {
    return this.cached(`awning:${mainHex}:${stripeHex}`, 128, 128, (ctx) => {
      ctx.fillStyle = mainHex; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = stripeHex; for (let x = 0; x < 128; x += 32) ctx.fillRect(x, 0, 8, 128);
      ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(0, 112, 128, 16);
    }, 3, 1);
  }

  /** Creates a classic Vietnamese floral enamel rim pattern for carp market basins. */
  static getEnamelRimTexture() {
    return this.cached("enamel-rim", 256, 64, (ctx) => {
      ctx.fillStyle = "#fefce8"; ctx.fillRect(0, 0, 256, 64);
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 0, 256, 10); ctx.fillRect(0, 54, 256, 10);
      for (let x = 24; x < 256; x += 48) {
        ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(x, 32, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(x, 32, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#15803d"; ctx.fillRect(x - 14, 30, 5, 4); ctx.fillRect(x + 9, 30, 5, 4);
      }
    }, 2, 1);
  }

  /** Creates a dark rustic wooden stall signboard texture with gold frame & cream Vietnamese title. */
  static getStallSignTexture(title) {
    return this.cached(`sign:${title}`, 384, 80, (ctx) => {
      ctx.fillStyle = "#451a03"; ctx.fillRect(0, 0, 384, 80); ctx.strokeStyle = "#facc15"; ctx.lineWidth = 4; ctx.strokeRect(5, 5, 374, 70);
      ctx.fillStyle = "#fef3c7"; ctx.font = 'bold 24px "Times New Roman", "Segoe UI", serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(title, 192, 41);
    });
  }
  /** Creates a deep emerald watermelon rind texture with jagged dark-green stripes. */
  static getWatermelonTexture() {
    return this.cached("watermelon-rind", 128, 128, (ctx) => {
      ctx.fillStyle = "#16a34a"; ctx.fillRect(0, 0, 128, 128); ctx.strokeStyle = "#052e16"; ctx.lineWidth = 7;
      for (let x = 8; x < 128; x += 22) { ctx.beginPath(); ctx.moveTo(x, 0); for (let y = 16; y <= 128; y += 16) ctx.lineTo(x + (y % 32 ? 4 : -4), y); ctx.stroke(); }
    });
  }
}
