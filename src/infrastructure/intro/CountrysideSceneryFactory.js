import * as THREE from "three";

/**
 * Creates Vietnamese countryside intro scenery: patchwork rice paddies, utility poles, and houses.
 */
export class CountrysideSceneryFactory {
  /** Generates a tiled patchwork Vietnamese rice-paddy texture with earthen bunds and water glints. */
  static createRicePaddyTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    // Earthen bunds base
    ctx.fillStyle = "#6e5c3e";
    ctx.fillRect(0, 0, 512, 512);

    const plots = [
      [8, 8, 236, 152, "#5c8a2f", "#74a83b"],
      [256, 8, 248, 152, "#4f7a28", "#8ca844"],
      [8, 172, 160, 160, "#6d9836", "#a89d4c"],
      [180, 172, 324, 160, "#4b7525", "#659132"],
      [8, 344, 286, 160, "#55822b", "#7da33d"],
      [306, 344, 198, 160, "#648f32", "#9ca349"],
    ];

    for (const [x, y, w, h, c1, c2] of plots) {
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      // Subtle planted rice rows & warm sunset water reflections
      ctx.fillStyle = "rgba(253, 224, 71, 0.14)";
      for (let r = y + 8; r < y + h - 4; r += 10) ctx.fillRect(x + 4, r, w - 8, 2);
      ctx.fillStyle = "rgba(24, 48, 14, 0.18)";
      for (let r = y + 13; r < y + h - 4; r += 10) ctx.fillRect(x + 4, r, w - 8, 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    return tex;
  }

  /** Builds a concrete countryside utility pole with cross-arms and 3 sagging catenary power wires. */
  static createUtilityPoleSegment(spanZ) {
    const group = new THREE.Group();
    const concrete = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.85 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55 });
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x1e1b18 });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 7.6, 6), concrete);
    pole.position.y = 3.8;
    group.add(pole);

    const armY = 7.0;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.09, 0.09), steel);
    arm.position.y = armY;
    group.add(arm);

    for (const offsetX of [-0.72, 0, 0.72]) {
      const insulator = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.14, 6), concrete);
      insulator.position.set(offsetX, armY + 0.09, 0);
      group.add(insulator);

      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(offsetX, armY + 0.14, 0),
        new THREE.Vector3(offsetX, armY - 0.68, spanZ * 0.5),
        new THREE.Vector3(offsetX, armY + 0.14, spanZ)
      );
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.016, 4, false), wireMat);
      group.add(wire);
    }
    return group;
  }

  /** Builds a distant red-tiled Vietnamese countryside house nestled across the rice fields. */
  static createDistantHouse() {
    const house = new THREE.Group();
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 2.5, 3.4),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
    );
    wall.position.y = 1.25;
    house.add(wall);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 1.5, 4),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.7 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.2;
    house.add(roof);
    return house;
  }
}
