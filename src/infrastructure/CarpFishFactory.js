import * as THREE from "three";

/**
 * Generates stylized 3D Vietnamese Koi/Carp fish with curved Lathe bodies, fins, eyes, and wagging tails.
 */
export class CarpFishFactory {
  /** Creates a procedural koi scale/pattern texture (orange, gold, or Kohaku). */
  static createKoiTexture(variant) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = variant === "kohaku" ? "#fff7ed" : variant === "gold" ? "#facc15" : "#f97316";
    ctx.fillRect(0, 0, 128, 128);
    if (variant === "kohaku") {
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.ellipse(64, 34, 42, 22, 0.2, 0, Math.PI * 2);
      ctx.ellipse(58, 86, 36, 18, -0.15, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = variant === "gold" ? "#f59e0b" : "#dc2626";
      ctx.fillRect(0, 20, 128, 35);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  /** Builds a complete 3D carp mesh with an articulated tail pivot for swimming animation. */
  static createCarp(variant = "orange", scale = 1) {
    const carp = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ map: this.createKoiTexture(variant), roughness: 0.28, metalness: 0.08 });
    const finMat = new THREE.MeshStandardMaterial({
      color: variant === "gold" ? 0xfef08a : 0xffedd5,
      roughness: 0.4, transparent: true, opacity: 0.85, side: THREE.DoubleSide,
    });

    const profile = [
      new THREE.Vector2(0.0, -0.45), new THREE.Vector2(0.04, -0.34),
      new THREE.Vector2(0.11, -0.15), new THREE.Vector2(0.17, 0.08),
      new THREE.Vector2(0.16, 0.28), new THREE.Vector2(0.10, 0.42), new THREE.Vector2(0.0, 0.48),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 14);
    bodyGeo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.scale.set(0.82, 1.05, 1.0);
    carp.add(body);

    const dorsal = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.32, 0.02),
      new THREE.Vector2(0.22, 0.16), new THREE.Vector2(0.04, 0.14),
    ])), finMat);
    dorsal.rotation.y = Math.PI / 2;
    dorsal.position.set(0, 0.13, 0.14);
    carp.add(dorsal);

    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.15 });
    for (const side of [-1, 1]) {
      const pec = new THREE.Mesh(new THREE.CircleGeometry(0.13, 8, 0, Math.PI), finMat);
      pec.scale.set(1.2, 0.7, 1);
      pec.rotation.set(Math.PI / 2, 0, side * 0.6);
      pec.position.set(side * 0.13, -0.02, 0.18);
      carp.add(pec);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
      eye.position.set(side * 0.095, 0.05, 0.36);
      carp.add(eye);
    }

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.42);
    const tail = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([
      new THREE.Vector2(0, 0), new THREE.Vector2(-0.30, 0.22),
      new THREE.Vector2(-0.18, 0), new THREE.Vector2(-0.30, -0.22),
    ])), finMat);
    tail.rotation.y = Math.PI / 2;
    tailPivot.add(tail);
    carp.add(tailPivot);

    carp.userData.tailPivot = tailPivot;
    carp.scale.setScalar(scale);
    return carp;
  }
}
