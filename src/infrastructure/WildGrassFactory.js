import * as THREE from "three";

/**
 * Creates a painted alpha-cutout wild grass tuft InstancedMesh (crossed curved blades + wildflowers).
 */
export class WildGrassFactory {
  /** Generates a transparent CanvasTexture of arching grass blades and tiny wildflowers. */
  static createGrassTuftTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);

    const blades = [
      [52, 126, 26, 70, 12, 54, "#4f7a38"], [58, 126, 40, 62, 28, 34, "#5f8f44"],
      [62, 126, 56, 56, 48, 22, "#73a352"], [66, 126, 68, 52, 66, 16, "#55823d"],
      [70, 126, 82, 58, 92, 26, "#6d9c4d"], [76, 126, 98, 68, 114, 48, "#4c7535"],
      [60, 126, 46, 86, 36, 72, "#7aa857"], [72, 126, 86, 84, 102, 70, "#5c8c42"],
    ];
    for (const [x0, y0, cx, cy, x1, y1, color] of blades) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();
    }

    // Tiny wildflower dots
    for (const [fx, fy, c] of [[32, 42, "#fef08a"], [90, 34, "#ffffff"], [66, 24, "#fde047"]]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  /** Builds an InstancedMesh of crossed painted wild grass tufts scattered across the village soil. */
  static createInstancedWildGrass(tuftCount = 240) {
    const p1 = new THREE.PlaneGeometry(0.95, 0.58);
    p1.translate(0, 0.29, 0);
    const mat = new THREE.MeshStandardMaterial({
      map: this.createGrassTuftTexture(),
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      roughness: 0.92,
    });

    const instanced = new THREE.InstancedMesh(p1, mat, tuftCount * 2);
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let attempt = 0; attempt < 950 && idx < tuftCount * 2; attempt++) {
      const x = (Math.random() - 0.5) * 144;
      const z = (Math.random() - 0.5) * 136;
      if (Math.hypot(x + 3, z - 48) < 12 || (x > 26 && z > 32)) continue;
      if (Math.abs(x) < 10 && Math.abs(z) < 10) continue;

      const rotY = Math.random() * Math.PI;
      const scale = 0.75 + Math.random() * 0.7;
      for (const offset of [0, Math.PI / 2]) {
        dummy.position.set(x, 0.01, z);
        dummy.rotation.set(0, rotY + offset, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        instanced.setMatrixAt(idx++, dummy.matrix);
      }
    }
    instanced.count = idx;
    return instanced;
  }
}
