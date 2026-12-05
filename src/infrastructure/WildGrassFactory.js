import * as THREE from "three";

/**
 * Creates a painted alpha-cutout wild grass tuft InstancedMesh with natural tapered blades and wildflowers.
 */
export class WildGrassFactory {
  /** Generates a transparent 192x192 CanvasTexture of fine tapered grass wisps and wildflowers. */
  static createGrassTuftTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 192; canvas.height = 192;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 192, 192);

    const drawTaperedBlade = (x0, y0, cx, cy, x1, y1, wBase, c0, c1) => {
      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      grad.addColorStop(0, c0); grad.addColorStop(1, c1);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x0 - wBase * 0.5, y0);
      ctx.quadraticCurveTo(cx - wBase * 0.25, cy, x1, y1);
      ctx.quadraticCurveTo(cx + wBase * 0.25, cy, x0 + wBase * 0.5, y0);
      ctx.closePath();
      ctx.fill();
    };

    const specs = [
      [82, 190, 42, 118, 18, 86, 7.5, "#365320", "#688f42"],
      [88, 190, 58, 102, 42, 52, 8.0, "#3f6026", "#7aa04d"],
      [94, 190, 78, 92, 68, 32, 8.5, "#466b2b", "#8fb359"],
      [98, 190, 98, 82, 96, 22, 8.8, "#3e5f25", "#86ac52"],
      [103, 190, 122, 92, 134, 38, 8.2, "#466b2b", "#92b85b"],
      [108, 190, 146, 108, 172, 68, 7.6, "#375421", "#709745"],
      [76, 190, 34, 146, 10, 126, 6.2, "#324d1e", "#5b8038"],
      [114, 190, 158, 144, 182, 122, 6.2, "#324d1e", "#60873b"],
      [91, 190, 70, 128, 56, 86, 6.5, "#496d2d", "#9cc063"],
      [105, 190, 128, 124, 148, 84, 6.5, "#496d2d", "#9cc063"],
    ];
    for (const s of specs) drawTaperedBlade(...s);

    for (const [fx, fy, c, r] of [[46, 56, "#fef08a", 4.5], [136, 46, "#ffffff", 4.2], [96, 30, "#fde047", 4.0], [66, 92, "#fef9c3", 3.4]]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  /** Builds an InstancedMesh of softly colored crossed grass tufts across village soil & lawns. */
  static createInstancedWildGrass(tuftCount = 460) {
    const p1 = new THREE.PlaneGeometry(0.88, 0.50);
    p1.translate(0, 0.25, 0);
    const mat = new THREE.MeshStandardMaterial({
      map: this.createGrassTuftTexture(),
      alphaTest: 0.28, side: THREE.DoubleSide, roughness: 0.96, metalness: 0.0,
    });

    const instanced = new THREE.InstancedMesh(p1, mat, tuftCount * 2);
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let attempt = 0; attempt < 1800 && idx < tuftCount * 2; attempt++) {
      const x = (Math.random() - 0.5) * 144, z = (Math.random() - 0.5) * 136;
      if (Math.hypot(x + 3, z - 48) < 12.5 || (x > 26 && z > 32)) continue;
      if (Math.abs(x) < 11 && Math.abs(z) < 11) continue;
      const rotY = Math.random() * Math.PI, scale = 0.65 + Math.random() * 0.65;
      for (const offset of [0, Math.PI / 2]) {
        dummy.position.set(x, 0.02, z);
        dummy.rotation.set(0, rotY + offset, 0);
        dummy.scale.set(scale, scale * (0.85 + Math.random() * 0.25), scale);
        dummy.updateMatrix();
        instanced.setMatrixAt(idx++, dummy.matrix);
      }
    }
    instanced.count = idx;
    return instanced;
  }
}
