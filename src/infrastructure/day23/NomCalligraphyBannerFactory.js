import * as THREE from "three";

/**
 * Generates a high-resolution crimson brocade banner texture with hand-stroked classical
 * Vietnamese Chu Nom calligraphy: 𡗶 𡐙 𢇍 ("Troi Dat Lanh" — Harmonious Heaven & Earth).
 */
export class NomCalligraphyBannerFactory {
  /** Renders 256x768 brocade silk, double gold border, seal & 3 vertical Chu Nom glyphs. */
  static createTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 768;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 0, 256, 768);
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 7; ctx.strokeRect(12, 12, 232, 744);
    ctx.lineWidth = 2.5; ctx.strokeRect(22, 22, 212, 724);

    // Three authentic Vietnamese Chu Nom glyphs vertically in gold brush calligraphy:
    // 1. 𡗶 (Troi): 天 stacked over 上  |  2. 𡐙 (Dat): 土 on left + 突 (穴 over 犬)  |  3. 𢇍 (Lanh): 良 + 令
    this.drawTroi(ctx, 128, 175);
    this.drawDat(ctx, 128, 375);
    this.drawLanh(ctx, 128, 575);

    ctx.fillStyle = "#991b1b"; ctx.fillRect(174, 658, 38, 38);
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2; ctx.strokeRect(174, 658, 38, 38);
    ctx.fillStyle = "#fef08a"; ctx.fillRect(184, 668, 18, 18);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /** Draws one tapered brush stroke through normalized glyph strokes around (cx, cy). */
  static brush(ctx, cx, cy, pts, w0 = 9, w1 = 6) {
    ctx.strokeStyle = "#fde047"; ctx.fillStyle = "#fde047"; ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let i = 0; i < pts.length - 1; i += 1) {
      const steps = 6, [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let s = 0; s < steps; s += 1) {
        const t = (i + s / steps) / (pts.length - 1);
        ctx.lineWidth = w0 + (w1 - w0) * t;
        ctx.beginPath();
        ctx.moveTo(cx + x0 + ((x1 - x0) * s) / steps, cy + y0 + ((y1 - y0) * s) / steps);
        ctx.lineTo(cx + x0 + ((x1 - x0) * (s + 1)) / steps, cy + y0 + ((y1 - y0) * (s + 1)) / steps);
        ctx.stroke();
      }
    }
  }

  /** Paints Chu Nom 𡗶 (Troi = Heaven / Sky: upper 天 over lower 上). */
  static drawTroi(ctx, cx, cy) {
    this.brush(ctx, cx, cy, [[-34, -64], [34, -66]], 10, 7);
    this.brush(ctx, cx, cy, [[-48, -36], [48, -40]], 11, 8);
    this.brush(ctx, cx, cy, [[0, -64], [-4, -18], [-22, 6], [-54, 22]], 10, 5);
    this.brush(ctx, cx, cy, [[4, -22], [28, -2], [54, 14]], 8, 12);
    this.brush(ctx, cx, cy, [[-2, 16], [-2, 64]], 11, 8);
    this.brush(ctx, cx, cy, [[0, 38], [32, 36]], 9, 7);
    this.brush(ctx, cx, cy, [[-44, 66], [44, 64]], 11, 9);
  }

  /** Paints Chu Nom 𡐙 (Dat = Earth / Land: 土 radical left + 突 right). */
  static drawDat(ctx, cx, cy) {
    this.brush(ctx, cx, cy, [[-64, -18], [-26, -22]], 10, 7);
    this.brush(ctx, cx, cy, [[-45, -56], [-45, 36]], 11, 8);
    this.brush(ctx, cx, cy, [[-66, 44], [-24, 26]], 10, 6);
    this.brush(ctx, cx, cy, [[20, -68], [24, -52]], 11, 7);
    this.brush(ctx, cx, cy, [[-12, -52], [-18, -32]], 9, 6);
    this.brush(ctx, cx, cy, [[-12, -50], [58, -54], [50, -34]], 9, 6);
    this.brush(ctx, cx, cy, [[10, -40], [-10, -14]], 8, 5);
    this.brush(ctx, cx, cy, [[32, -40], [54, -20]], 8, 6);
    this.brush(ctx, cx, cy, [[-12, 8], [58, 4]], 10, 8);
    this.brush(ctx, cx, cy, [[22, -16], [18, 22], [2, 48], [-18, 66]], 10, 5);
    this.brush(ctx, cx, cy, [[22, 14], [42, 42], [62, 64]], 8, 12);
    this.brush(ctx, cx, cy, [[38, -8], [48, -2]], 8, 6);
  }

  /** Paints Chu Nom 𢇍 (Lanh = Auspicious / Good: 良 left + 令 right). */
  static drawLanh(ctx, cx, cy) {
    this.brush(ctx, cx, cy, [[-44, -68], [-38, -52]], 10, 7);
    this.brush(ctx, cx, cy, [[-56, -46], [-18, -48], [-20, -4], [-56, -2]], 9, 7);
    this.brush(ctx, cx, cy, [[-54, -26], [-22, -26]], 8, 6);
    this.brush(ctx, cx, cy, [[-56, -46], [-56, 62], [-28, 42]], 10, 6);
    this.brush(ctx, cx, cy, [[-18, 8], [-34, 22]], 8, 5);
    this.brush(ctx, cx, cy, [[-44, 14], [-18, 56]], 8, 10);
    this.brush(ctx, cx, cy, [[24, -66], [6, -32], [-10, -10]], 10, 5);
    this.brush(ctx, cx, cy, [[24, -64], [46, -34], [66, -12]], 8, 11);
    this.brush(ctx, cx, cy, [[14, -22], [32, -14]], 8, 6);
    this.brush(ctx, cx, cy, [[-2, 4], [52, 0], [38, 36]], 9, 7);
    this.brush(ctx, cx, cy, [[16, 18], [16, 66]], 10, 7);
  }
}
