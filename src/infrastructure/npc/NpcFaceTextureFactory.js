import * as THREE from "three";

/**
 * Generates expressive anime-stylized Vietnamese parent face textures with talking mouth states.
 */
export class NpcFaceTextureFactory {
  /** Creates a paired smile and open-mouth talking CanvasTexture set for an NPC face. */
  static createFaceTextures(isDad) {
    return {
      smile: this.drawFace(isDad, false),
      talk: this.drawFace(isDad, true),
    };
  }

  /** Renders a crisp 256x256 stylized face with warm eyes, eyebrows, blush, smile lines, and mouth. */
  static drawFace(isDad, isMouthOpen) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    // Warm skin base
    ctx.fillStyle = isDad ? "#efc2a3" : "#f7d4bc";
    ctx.fillRect(0, 0, 256, 256);

    // Subtle rosy cheeks
    ctx.fillStyle = isDad ? "rgba(217, 119, 87, 0.16)" : "rgba(244, 114, 132, 0.24)";
    ctx.beginPath(); ctx.ellipse(76, 156, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(180, 156, 22, 12, 0, 0, Math.PI * 2); ctx.fill();

    // Expressive eyebrows
    ctx.strokeStyle = isDad ? "#262326" : "#3a2520";
    ctx.lineWidth = isDad ? 6 : 4;
    ctx.lineCap = "round";
    for (const [x1, x2] of [[68, 106], [150, 188]]) {
      ctx.beginPath(); ctx.moveTo(x1, 102); ctx.quadraticCurveTo((x1 + x2) / 2, 95, x2, 102); ctx.stroke();
    }

    // Warm anime-styled eyes with iris & specular catchlight
    for (const cx of [88, 168]) {
      ctx.fillStyle = "#fffdf9";
      ctx.beginPath(); ctx.ellipse(cx, 128, 17, isDad ? 12 : 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3b2316";
      ctx.beginPath(); ctx.arc(cx, 129, isDad ? 9 : 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(cx - 3.5, 125, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1f1614"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(cx, 129, 17, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    }

    // Gentle mature smile lines & nose
    ctx.strokeStyle = "rgba(130, 82, 58, 0.35)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(128, 138); ctx.lineTo(125, 154); ctx.lineTo(131, 156); ctx.stroke();
    ctx.beginPath(); ctx.arc(92, 172, 14, 2.5, 3.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(164, 172, 14, -0.5, 0.6); ctx.stroke();

    // Mouth: warm smile or open talking mouth
    if (isMouthOpen) {
      ctx.fillStyle = "#9f2b3a";
      ctx.beginPath(); ctx.ellipse(128, 183, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fca5a5";
      ctx.beginPath(); ctx.ellipse(128, 188, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = isDad ? "#8c4a3a" : "#b9384a"; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.arc(128, 172, 18, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}
