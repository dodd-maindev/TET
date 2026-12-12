export const FIN_TINT = {
  orange: "#f8cfb0", gold: "#ffe8a8", kohaku: "#fff4ec",
  sanke: "#f8ede6", calico: "#f5e6da", asagi: "#d9e8f6",
  river_silver: "#dde8ec", river_gold: "#f4d88c",
};

const PALETTES = {
  orange: { base: "#f4eee7", belly: "#fffcf8", back: "#eb6220", spots: [["#d43e0c", "#f5702c", 0.25, 0.15, 0.27, 0.13, 1.2], ["#e24b14", "#f87c38", 0.22, 0.56, 0.25, 0.18, 2.7], ["#d43e0c", "#ef5f20", 0.28, 0.81, 0.18, 0.11, 4.1]] },
  gold: { base: "#f4bf30", belly: "#fdf0b8", back: "#da920c", spots: [["#ffe888", "#f7cc4a", 0.25, 0.22, 0.27, 0.16, 0.8], ["#cc7d06", "#e8a41e", 0.25, 0.55, 0.24, 0.16, 2.3]] },
  kohaku: { base: "#f8f5f0", belly: "#ffffff", back: null, spots: [["#d82810", "#f24c22", 0.25, 0.14, 0.22, 0.12, 0.5], ["#cc240d", "#ec441c", 0.24, 0.43, 0.25, 0.16, 2.1], ["#d82810", "#f04c24", 0.27, 0.72, 0.20, 0.12, 3.8]] },
  sanke: { base: "#f7f4ef", belly: "#ffffff", back: null, spots: [["#d92d14", "#f04e26", 0.25, 0.16, 0.22, 0.13, 1.1], ["#d92d14", "#ec4a22", 0.26, 0.52, 0.23, 0.15, 3.0], ["#15181e", "#2b303c", 0.14, 0.36, 0.08, 0.07, 4.4], ["#15181e", "#2b303c", 0.34, 0.67, 0.09, 0.08, 5.6]] },
  calico: { base: "#f6efe8", belly: "#fffdfa", back: null, spots: [["#e35416", "#f57636", 0.22, 0.23, 0.20, 0.14, 0.9], ["#1d212a", "#323846", 0.33, 0.48, 0.12, 0.10, 2.4], ["#567896", "#789bb8", 0.16, 0.69, 0.14, 0.11, 3.9], ["#e35416", "#f26b2a", 0.26, 0.79, 0.15, 0.09, 5.1]] },
  asagi: { base: "#a4bfd9", belly: "#f5f0ea", back: "#43658c", net: true, spots: [["#e55622", "#f67844", 0.07, 0.31, 0.09, 0.19, 1.4], ["#e55622", "#f67844", 0.43, 0.31, 0.09, 0.19, 2.9]] },
  river_silver: { base: "#d5e2e6", belly: "#f4f8fa", back: "#476258", spots: [["#92ada7", "#b8cdd0", 0.25, 0.32, 0.26, 0.24, 1.7], ["#bfd0d4", "#dbe6e8", 0.25, 0.62, 0.22, 0.18, 3.3]] },
  river_gold: { base: "#edc462", belly: "#fbf2d8", back: "#7c6222", spots: [["#d4a234", "#eec258", 0.25, 0.35, 0.26, 0.22, 1.5], ["#f8dc86", "#fae9b0", 0.25, 0.64, 0.20, 0.16, 3.2]] },
};

function drawOrganicBlob(ctx, u, v, rx, ry, seed, c1, c2, S) {
  const cx = u * S, cy = v * S, steps = 28;
  ctx.save(); ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const mod = 1 + 0.14 * Math.sin(a * 3 + seed) + 0.09 * Math.cos(a * 5 - seed * 1.7);
    const px = cx + Math.cos(a) * rx * S * mod, py = cy + Math.sin(a) * ry * S * mod;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(cx, cy, S * 0.02, cx, cy, Math.max(rx, ry) * S * 1.15);
  g.addColorStop(0, c1); g.addColorStop(0.75, c2); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fill(); ctx.restore();
}

/** Draws 512x512 painterly Koi markings, gill shade, eye rims, and translucent dorsal scales. */
export function drawSkinCanvas(variant) {
  const S = 512, c = document.createElement("canvas");
  c.width = S; c.height = S;
  const ctx = c.getContext("2d"), p = PALETTES[variant] || PALETTES.orange;
  ctx.fillStyle = p.base; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = p.belly; ctx.fillRect(296, 0, 216, S);
  if (p.back) {
    const bg = ctx.createLinearGradient(20, 0, 236, 0);
    bg.addColorStop(0, "transparent"); bg.addColorStop(0.5, p.back); bg.addColorStop(1, "transparent");
    ctx.fillStyle = bg; ctx.fillRect(20, 0, 216, S);
  }
  for (const [c1, c2, u, v, rx, ry, seed] of p.spots) drawOrganicBlob(ctx, u, v, rx, ry, seed, c1, c2, S);
  ctx.strokeStyle = p.net ? "rgba(218,232,248,0.28)" : "rgba(42,24,14,0.09)"; ctx.lineWidth = p.net ? 1.5 : 1.1;
  for (let row = 110; row < 484; row += 18) {
    for (let col = 18; col < 242; col += 20) {
      ctx.beginPath(); ctx.arc(col + (row % 36 ? 0 : 10), row, 9, 0.22, Math.PI - 0.22); ctx.stroke();
    }
  }
  for (const gx of [46, 210]) {
    const gg = ctx.createRadialGradient(gx, 98, 2, gx, 98, 26);
    gg.addColorStop(0, "rgba(40,22,12,0.16)"); gg.addColorStop(1, "transparent");
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, 98, 26, 0, Math.PI * 2); ctx.fill();
  }
  for (const ex of [48, 208]) {
    ctx.strokeStyle = "rgba(225,195,140,0.45)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ex, 64, 9, 0, Math.PI * 2); ctx.stroke();
  }
  return c;
}

/** Draws grayscale 256x256 overlapping Koi scale arcs for subtle specular surface bump. */
export function drawScaleBumpCanvas() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#b8b8b8"; ctx.lineWidth = 1.6;
  for (let row = 48; row < 246; row += 10) {
    for (let col = 8; col < 124; col += 12) {
      ctx.beginPath(); ctx.arc(col + (row % 20 ? 0 : 6), row, 5.5, 0.2, Math.PI - 0.2); ctx.stroke();
    }
  }
  return c;
}
