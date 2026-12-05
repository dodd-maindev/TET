import * as THREE from "three";

/**
 * Generates rich wood-grain, wainscoted plaster wall, and vintage family photo textures.
 */
export class InteriorTextureFactory {
  /** Creates a warm Vietnamese rosewood/mahogany wood-grain CanvasTexture (replaces flat plastic brown). */
  static createWoodGrainTexture(baseHex = "#5b2c18", streakHex = "#3d1b0d") {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 9 === 0 ? streakHex : "rgba(255, 225, 185, 0.05)";
      ctx.fillRect(0, y, 256, 1.5);
    }
    for (let i = 0; i < 18; i += 1) {
      ctx.strokeStyle = "rgba(35, 14, 6, 0.22)"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      const y0 = (i * 17) % 256;
      ctx.moveTo(0, y0); ctx.bezierCurveTo(85, y0 + 8, 170, y0 - 8, 256, y0 + 3); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  /** Creates a warm cream-plaster wall texture with dark wood lower wainscoting & gold trim line. */
  static createWainscotWallTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 200);
    grad.addColorStop(0, "#ead4b0"); grad.addColorStop(1, "#f5e6c8");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 200);
    ctx.fillStyle = "#542916"; ctx.fillRect(0, 200, 256, 56);
    ctx.fillStyle = "#d97706"; ctx.fillRect(0, 198, 256, 4);
    ctx.strokeStyle = "#3b1b0c"; ctx.lineWidth = 3;
    for (let x = 8; x < 256; x += 64) ctx.strokeRect(x, 208, 48, 40);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(4, 1);
    return tex;
  }

  /** Creates a nostalgic sepia-gold Vietnamese Tet family portrait for the 3D bedside frame. */
  static createFamilyPhotoTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 320;
    const ctx = c.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, 0, 320);
    bg.addColorStop(0, "#92400e"); bg.addColorStop(0.6, "#fde68a"); bg.addColorStop(1, "#78350f");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = "#451a03"; ctx.lineWidth = 12; ctx.strokeRect(6, 6, 244, 308);

    // Traditional roof silhouette & peach blossoms in background
    ctx.fillStyle = "#991b1b";
    ctx.beginPath(); ctx.moveTo(28, 120); ctx.lineTo(128, 62); ctx.lineTo(228, 120); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f472b6";
    for (const [px, py] of [[48, 95], [62, 82], [202, 92], [188, 80]]) { ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill(); }

    // 4 smiling family silhouettes (Grandpa, Grandma, Mom, Young Child) standing together
    const people = [[64, 175, "#78350f", "#e5e7eb"], [106, 182, "#6b21a8", "#e5e7eb"], [152, 178, "#b91c1c", "#27201e"], [194, 198, "#0f766e", "#27201e"]];
    for (const [x, y, coat, hair] of people) {
      ctx.fillStyle = coat; ctx.fillRect(x - 16, y + 14, 32, 72);
      ctx.fillStyle = "#f6d0b4"; ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(x, y - 3, 15.5, Math.PI, 0); ctx.fill();
    }
    ctx.fillStyle = "#451a03"; ctx.font = 'italic bold 18px "Times New Roman", "Segoe UI", serif'; ctx.textAlign = "center";
    ctx.fillText("Gia Đình · Tết Sum Vầy", 128, 292);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}
