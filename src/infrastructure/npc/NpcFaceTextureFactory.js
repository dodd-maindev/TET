import * as THREE from "three";

/**
 * Generates warm anime/Ghibli-style Vietnamese family face textures with elder silver eyebrows,
 * expressive eyes, rosy cheeks, and smile/talking mouth states.
 */
export class NpcFaceTextureFactory {
  /** Returns cached smile and open-mouth CanvasTexture and shared materials per gender & age. */
  static createFaceTextures(isMale, isElder = false) {
    this._cache ??= new Map();
    const key = `${isMale ? 1 : 0}:${isElder ? 1 : 0}`;
    if (this._cache.has(key)) return this._cache.get(key);
    const smile = this.drawFace(isMale, isElder, false);
    const talk = this.drawFace(isMale, isElder, true);
    const blink = this.drawFace(isMale, isElder, false, true);
    const portrait = map => new THREE.MeshLambertMaterial({
      map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.38,
    });
    const entry = {
      smile,
      talk,
      smileMat: portrait(smile), talkMat: portrait(talk), blinkMat: portrait(blink),
    };
    this._cache.set(key, entry);
    return entry;
  }

  /** Renders a crisp 256x256 anime-inspired face harmonized with the player's VRM style. */
  static drawFace(isMale, isElder, isMouthOpen, blink = false) {
    const canvas = document.createElement("canvas");
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = isMale ? "#f2c9ac" : "#fae0cc";
    ctx.fillRect(0, 0, 256, 256);

    // Warm soft rosy blush
    for (const x of [68, 188]) {
      const glow = ctx.createRadialGradient(x, 152, 0, x, 152, 29);
      glow.addColorStop(0, "#ed766a88");
      glow.addColorStop(1, "#ed766a00");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 30, 122, 60, 60);
    }

    // Expressive eyebrows (soft silver-grey for elders, warm espresso for parents)
    ctx.strokeStyle = isElder ? "#78716c" : isMale ? "#2b2422" : "#3f2720";
    ctx.lineWidth = isMale ? 5.5 : 3.8; ctx.lineCap = "round";
    for (const [x1, x2] of [[66, 108], [148, 190]]) {
      ctx.beginPath(); ctx.moveTo(x1, 100); ctx.quadraticCurveTo((x1 + x2) / 2, 92, x2, 100); ctx.stroke();
    }

    // Large warm anime eyes with rich iris gradient & crisp twin catchlights
    for (const cx of [88, 168]) {
      if (blink) {
        ctx.strokeStyle = "#432524";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - 17, 129);
        ctx.quadraticCurveTo(cx, 138, cx + 17, 129); ctx.stroke();
        continue;
      }
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(cx, 128, 19, isElder ? 11 : isMale ? 14 : 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4a2c1a";
      ctx.beginPath(); ctx.ellipse(cx, 129, 11.5, isElder ? 10 : isMale ? 13 : 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1c100a";
      ctx.beginPath(); ctx.arc(cx, 130, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(cx - 4.2, 124, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 3.5, 134, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1c1210"; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(cx - 19, 127); ctx.quadraticCurveTo(cx, isElder ? 104 : 94, cx + 19, 127); ctx.stroke();
    }

    // Gentle nose shadow & warm elder smile creases
    ctx.strokeStyle = "rgba(145, 92, 68, 0.36)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(128, 138); ctx.lineTo(126, 152); ctx.lineTo(131, 154); ctx.stroke();
    if (isElder) {
      ctx.beginPath(); ctx.arc(92, 172, 14, 2.5, 3.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(164, 172, 14, -0.4, 0.6); ctx.stroke();
    }

    // Warm smile or talking mouth
    if (isMouthOpen) {
      ctx.fillStyle = "#a63040";
      ctx.beginPath(); ctx.ellipse(128, 182, 14, 9.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fda4af";
      ctx.beginPath(); ctx.ellipse(128, 187, 8, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = isMale ? "#944d3e" : "#c0394d"; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.arc(128, 162, 23, 0.24 * Math.PI, 0.76 * Math.PI); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}
