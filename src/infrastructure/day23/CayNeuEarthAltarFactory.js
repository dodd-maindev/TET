import * as THREE from "three";

/**
 * Builds the ceremonial 4-legged Vietnamese Earth-Deity (Tho Than) altar stand & Mâm Lễ
 * with embroidered brocade runner, porcelain censer, chrysanthemum vase, Banh Chung & fruits.
 */
export class CayNeuEarthAltarFactory {
  /** Paints a crimson-gold embroidered Tet brocade cloth CanvasTexture for the altar tabletop. */
  static createBrocadeTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 192;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#991b1b"; ctx.fillRect(0, 0, 256, 192);
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 8; ctx.strokeRect(10, 10, 236, 172);
    ctx.lineWidth = 3; ctx.strokeRect(20, 20, 216, 152);
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(128, 96, 36, 0, Math.PI * 2); ctx.stroke();
    ctx.font = 'bold 26px "KaiTi", serif'; ctx.textAlign = "center"; ctx.fillText("壽", 128, 105);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  /** Constructs the carved 4-legged wooden offering stand and traditional Mâm Lễ tray. */
  static build(erected) {
    const g = new THREE.Group(); g.position.set(-1.45, 0, -1.25); g.visible = !erected;
    const teak = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.72 });
    const lacquer = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.42 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.3 });
    const porc = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
    const addM = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };

    for (const [lx, lz] of [[-0.31, -0.22], [0.31, -0.22], [-0.31, 0.22], [0.31, 0.22]]) addM(new THREE.CylinderGeometry(0.028, 0.022, 0.44, 8), teak, lx, 0.22, lz);
    addM(new THREE.BoxGeometry(0.70, 0.06, 0.50), teak, 0, 0.40, 0);
    addM(new THREE.BoxGeometry(0.74, 0.03, 0.54), teak, 0, 0.45, 0);
    addM(new THREE.BoxGeometry(0.76, 0.025, 0.56), new THREE.MeshStandardMaterial({ map: this.createBrocadeTexture(), roughness: 0.7 }), 0, 0.468, 0);
    addM(new THREE.CylinderGeometry(0.24, 0.22, 0.025, 22), lacquer, 0, 0.492, 0);
    const trayRim = addM(new THREE.TorusGeometry(0.24, 0.011, 8, 24), gold, 0, 0.505, 0); trayRim.rotation.x = Math.PI / 2;

    addM(new THREE.CylinderGeometry(0.056, 0.044, 0.075, 14), porc, 0, 0.54, -0.07);
    addM(new THREE.TorusGeometry(0.056, 0.006, 6, 14), gold, 0, 0.576, -0.07).rotation.x = Math.PI / 2;
    for (const ox of [-0.016, 0, 0.016]) { addM(new THREE.CylinderGeometry(0.003, 0.003, 0.16, 5), teak, ox, 0.65, -0.07); addM(new THREE.SphereGeometry(0.006, 5, 5), new THREE.MeshBasicMaterial({ color: 0xf97316 }), ox, 0.73, -0.07); }
    for (const sx of [-0.18, 0.18]) {
      addM(new THREE.CylinderGeometry(0.018, 0.026, 0.06, 10), gold, sx, 0.53, -0.10);
      addM(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626 }), sx, 0.59, -0.10);
      addM(new THREE.ConeGeometry(0.010, 0.028, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 }), sx, 0.635, -0.10);
    }
    addM(new THREE.CylinderGeometry(0.036, 0.028, 0.12, 12), porc, -0.24, 0.54, -0.12);
    for (let i = 0; i < 4; i += 1) addM(new THREE.SphereGeometry(0.032, 8, 6), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xfacc15 : 0xf59e0b }), -0.24 + Math.cos(i * 1.57) * 0.03, 0.625, -0.12 + Math.sin(i * 1.57) * 0.03);
    addM(new THREE.CylinderGeometry(0.095, 0.08, 0.014, 14), porc, -0.10, 0.51, 0.07);
    addM(new THREE.BoxGeometry(0.095, 0.042, 0.095), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 }), -0.10, 0.538, 0.07);
    addM(new THREE.SphereGeometry(0.042, 10, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626 }), 0.10, 0.53, 0.04).scale.set(1.25, 0.65, 1.25);
    addM(new THREE.SphereGeometry(0.048, 10, 8), new THREE.MeshStandardMaterial({ color: 0x84cc16 }), 0.22, 0.535, -0.02);
    addM(new THREE.SphereGeometry(0.032, 8, 6), new THREE.MeshStandardMaterial({ color: 0xf97316 }), 0.25, 0.525, 0.05);
    for (let i = -1; i <= 1; i += 1) addM(new THREE.CylinderGeometry(0.020, 0.014, 0.028, 10), porc, i * 0.055, 0.518, 0.16);
    return g;
  }
}
