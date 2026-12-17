import * as THREE from "three";

const cache = new Map();

/**
 * Generates crisp painted Vietnamese Tet fabric textures (Ao Dai floral brocade,
 * Grandpa's gilded Tho brocade, and Dad's collared knit sweater & white shirt V-neck).
 */
export class NpcOutfitTextureFactory {
  /** Returns a cached 256x256 fabric CanvasTexture tailored for the given NPC role. */
  static getTexture(role) {
    if (cache.has(role)) return cache.get(role);
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");

    if (role === "boatman") {
      // Authentic Vietnamese river boatman brown linen Ao Ba Ba + checkered Khan Ran collar
      ctx.fillStyle = "#6d472c"; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(38,22,12,0.16)"; ctx.lineWidth = 2;
      for (let y = 0; y < 256; y += 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
      ctx.fillStyle = "#4b2e1b"; ctx.fillRect(124, 24, 8, 232);
      for (let y = 52; y <= 188; y += 34) { ctx.fillStyle = "#d6b892"; ctx.beginPath(); ctx.arc(128, y, 3.8, 0, Math.PI * 2); ctx.fill(); }
      for (const px of [58, 166]) { ctx.fillStyle = "#5c3b24"; ctx.fillRect(px, 148, 32, 34); ctx.strokeStyle = "#432817"; ctx.strokeRect(px, 148, 32, 34); }
      for (let k = 0; k < 16; k++) { ctx.fillStyle = k % 2 === 0 ? "#18181b" : "#f5f5f4"; ctx.fillRect(k * 16, 0, 16, 20); }
    } else if (role === "dad") {
      ctx.fillStyle = "#3b5275"; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.lineWidth = 2;
      for (let y = 0; y < 256; y += 8) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
      // Crisp white inner shirt V-neck + festive crimson tie down front center (u=0.25 -> x=64 on Lathe)
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.moveTo(106, 0); ctx.lineTo(150, 0); ctx.lineTo(128, 105); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath(); ctx.moveTo(123, 18); ctx.lineTo(133, 18); ctx.lineTo(134, 91); ctx.lineTo(128, 103); ctx.lineTo(122, 91); ctx.closePath(); ctx.fill();
    } else if (role === "grandpa") {
      ctx.fillStyle = "#9c4e24"; ctx.fillRect(0, 0, 256, 256);
      this.drawGoldMedallions(ctx, "#f5c563", 0.32);
      ctx.fillStyle = "#7c3718"; ctx.fillRect(124, 0, 8, 256);
      for (let y = 44; y <= 196; y += 38) {
        ctx.fillStyle = "#fbbf24"; ctx.fillRect(114, y, 28, 5);
        ctx.beginPath(); ctx.arc(128, y + 2.5, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (role === "grandma") {
      ctx.fillStyle = "#7e339e"; ctx.fillRect(0, 0, 256, 256);
      this.drawGoldMedallions(ctx, "#f9d687", 0.34);
      ctx.strokeStyle = "#f5c563"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(128, 8); ctx.lineTo(164, 52); ctx.lineTo(164, 256); ctx.stroke();
    } else {
      // Mom's festive crimson-red Tet Ao Dai with golden apricot blossom brocade
      ctx.fillStyle = "#c4213e"; ctx.fillRect(0, 0, 256, 256);
      // Embroidered apricot sprig across the shoulder.
      ctx.strokeStyle = "#efad68"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(72, 167); ctx.quadraticCurveTo(116, 121, 112, 37); ctx.stroke();
      for (const [x, y, size] of [[90, 143, 9], [103, 107, 13], [114, 87, 6], [110, 58, 9], [98, 72, 5]]) {
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI * 0.4;
          ctx.fillStyle = i % 2 ? "#ffbd91" : "#ffdfac";
          ctx.beginPath(); ctx.arc(x + Math.cos(a) * size * 0.6, y + Math.sin(a) * size * 0.6, size * 0.43, 0, 2 * Math.PI); ctx.fill();
        }
        ctx.fillStyle = "#eb832c"; ctx.beginPath(); ctx.arc(x, y, size * 0.27, 0, 2 * Math.PI); ctx.fill();
      }
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(128, 8); ctx.lineTo(164, 52); ctx.lineTo(164, 256); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache.set(role, tex);
    return tex;
  }

  /** Paints repeating subtle golden Tet brocade floral/cloud medallions onto the fabric canvas. */
  static drawGoldMedallions(ctx, color, alpha) {
    ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = 2;
    for (let y = 24; y < 256; y += 48) {
      for (let x = 24; x < 256; x += 48) {
        const ox = x + ((y / 48) % 2) * 24;
        ctx.beginPath(); ctx.arc(ox, y, 13, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(ox, y, 6, 0, Math.PI * 2); ctx.stroke();
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(ox + Math.cos(ang) * 9.5, y + Math.sin(ang) * 9.5, 2.5, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
}
