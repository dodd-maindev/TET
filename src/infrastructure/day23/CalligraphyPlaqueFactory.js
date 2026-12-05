import * as THREE from "three";

const WORD_SPEC = {
  AN: { main: "AN", viet: "Bình An Vạn Sự", sub: "Tết Sum Vầy" },
  HIEU: { main: "HIẾU", viet: "Hiếu Thảo Đáp Ân", sub: "Gia Đạo Ấm Êm" },
  LOC: { main: "LỘC", viet: "Phúc Lộc Khai Xuân", sub: "Vạn Sự Cát Tường" },
};

/**
 * Crafts framed crimson-and-gold lacquer Vietnamese Hoanh Phi plaques for Ong Do's desk
 * brushing animation and prominent Living Room wall display.
 */
export class CalligraphyPlaqueFactory {
  /** Paints a 512x256 crimson lacquer Hoanh Phi texture with progressive stroke reveal [0..1]. */
  static createPlaqueTexture(word = "AN", reveal = 1) {
    const spec = WORD_SPEC[word] || WORD_SPEC.AN;
    const c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#8f1116"; ctx.fillRect(0, 0, 512, 256);
    const grd = ctx.createRadialGradient(256, 128, 30, 256, 128, 250);
    grd.addColorStop(0, "rgba(220,38,38,0.45)"); grd.addColorStop(1, "rgba(88,10,12,0.55)");
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 10; ctx.strokeRect(12, 12, 488, 232);
    ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2.5; ctx.strokeRect(24, 24, 464, 208);

    // Subtle lotus filigree corners
    for (const [cx, cy] of [[42, 42], [470, 42], [42, 214], [470, 214]]) {
      ctx.strokeStyle = "rgba(253,224,71,0.5)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.stroke();
    }

    const prog = Math.max(0, Math.min(1, reveal));
    if (prog > 0.02) {
      ctx.save();
      ctx.beginPath(); ctx.rect(28, 28, 456 * prog, 200); ctx.clip();
      ctx.fillStyle = "#fef08a"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 6;
      ctx.font = 'bold 88px "Times New Roman", "Segoe UI", serif';
      ctx.fillText(spec.main, 256, 108);
      ctx.font = 'italic bold 26px "Times New Roman", "Segoe UI", serif';
      ctx.fillStyle = "#fde68a";
      ctx.fillText(spec.viet, 256, 174);
      ctx.font = '16px "Times New Roman", "Segoe UI", serif';
      ctx.fillStyle = "rgba(254,243,199,0.85)";
      ctx.fillText(spec.sub, 256, 208);
      ctx.restore();
    }
    if (prog >= 0.92) {
      ctx.fillStyle = "#dc2626"; ctx.fillRect(422, 166, 36, 36);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2; ctx.strokeRect(422, 166, 36, 36);
      ctx.fillStyle = "#fef08a"; ctx.fillRect(431, 175, 18, 18);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /** Builds a framed horizontal red-and-gold Hoanh Phi plaque with optional hanging tassels. */
  static createPlaqueMesh(word = "AN", width = 1.18, height = 0.56, withCord = true, reveal = 1) {
    const g = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.28 });
    const lacq = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.42 });
    const tex = this.createPlaqueTexture(word, reveal);
    const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });

    const back = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.036), lacq);
    g.add(back);
    for (const [bx, by, bw, bh] of [[0, height / 2 + 0.03, width + 0.10, 0.045], [0, -height / 2 - 0.03, width + 0.10, 0.045], [-width / 2 - 0.03, 0, 0.045, height + 0.06], [width / 2 + 0.03, 0, 0.045, height + 0.06]]) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.048), gold);
      trim.position.set(bx, by, 0.004); g.add(trim);
    }
    const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
    face.position.z = 0.022; g.add(face);
    if (withCord) {
      for (const sx of [-width * 0.36, width * 0.36]) {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.30, 6), lacq);
        cord.position.set(sx, height / 2 + 0.18, -0.005); g.add(cord);
        const tass = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.16, 8), gold);
        tass.position.set(sx, -height / 2 - 0.10, 0.01); g.add(tass);
      }
    }
    g.userData.faceMat = faceMat;
    return g;
  }

  /** Builds a grand Living Room wall Hoanh Phi crimson plaque (1.18m x 0.56m). */
  static createWallHoanhPhi(word = "AN") { return this.createPlaqueMesh(word, 1.18, 0.56, true, 1); }

  /** Builds a smaller horizontal Hoanh Phi resting on Ong Do's calligraphy table (0.62m x 0.30m). */
  static createDeskPlaque(word = "AN", reveal = 0.05) { return this.createPlaqueMesh(word, 0.62, 0.30, false, reveal); }
}
