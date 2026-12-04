import * as THREE from "three";
import { NameplateSpriteFactory } from "../NameplateSpriteFactory.js";

/**
 * Builds the interactive 3D Bat Trang teapot (with pouring stream), fillable teacups, rest coaster, and two Tet gift boxes.
 */
export class TeaGiftPropsFactory {
  /** Creates and adds all tea-ceremony props to the living-room tabletop, returning interactive handles. */
  static build(scene) {
    const g = new THREE.Group();
    const porcelain = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, side: THREE.DoubleSide });
    const blueRim = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3 });
    const teaMat = new THREE.MeshStandardMaterial({ color: 0x86c757, emissive: 0x4d7c0f, emissiveIntensity: 0.28, roughness: 0.12, transparent: true, opacity: 0.88 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6, roughness: 0.25 });

    // 1. Bat Trang Teapot with tilted spout + toggleable jade-green lotus tea pouring stream
    const teapot = new THREE.Group(); teapot.position.set(0.0, 0.70, -0.68);
    teapot.add(new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), porcelain));
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.03, 10), blueRim); lid.position.y = 0.09; teapot.add(lid);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.10, 8), porcelain);
    spout.rotation.z = 0.9; spout.position.set(-0.095, 0.03, 0); teapot.add(spout);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 6, 10, Math.PI), porcelain);
    handle.rotation.z = -Math.PI / 2; handle.position.set(0.085, 0.01, 0); teapot.add(handle);
    const pourStream = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.011, 0.23, 8), new THREE.MeshBasicMaterial({ color: 0x9be16b, transparent: true, opacity: 0.78 }));
    pourStream.position.set(-0.145, -0.05, 0); pourStream.rotation.z = -0.56; pourStream.visible = false; teapot.add(pourStream);
    const teaTag = NameplateSpriteFactory.create("🍵 Giữ & kéo rót trà"); teaTag.scale.set(0.54, 0.12, 1); teaTag.position.set(0, 0.24, 0); teapot.add(teaTag);
    g.add(teapot);

    // 2. Center rest coaster ring (glows gold when ready to place teapot back)
    const coasterMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
    const coaster = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.125, 24), coasterMat);
    coaster.rotation.x = -Math.PI / 2; coaster.position.set(0.0, 0.624, -0.68); g.add(coaster);

    // 3. Four HOLLOW open-top porcelain teacups so rising green tea is clearly visible inside
    const cups = [];
    for (const [cx, cz] of [[-0.24, -0.82], [-0.24, -0.52], [0.24, -0.82], [0.24, -0.52]]) {
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.030, 0.052, 14, 1, true), porcelain); wall.position.set(cx, 0.648, cz); g.add(wall);
      const base = new THREE.Mesh(new THREE.CircleGeometry(0.030, 14), porcelain); base.rotation.x = -Math.PI / 2; base.position.set(cx, 0.623, cz); g.add(base);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.004, 6, 16), blueRim); rim.rotation.x = Math.PI / 2; rim.position.set(cx, 0.674, cz); g.add(rim);
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.028, 0.044, 14), teaMat);
      liq.position.set(cx, 0.625, cz); liq.scale.set(1, 0.01, 1); liq.visible = false; g.add(liq);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.048, 0.060, 18), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.625, cz); ring.visible = false; g.add(ring);
      cups.push({ x: cx, z: cz, liq, ring, fill: 0 });
    }

    // 4. Two individual Tet gift boxes (Mahogany for Grandpa, Crimson for Grandma)
    const grandpaGift = this.createGiftBox(0x6b2f1a, goldMat, "🎁 Quà Ông"); grandpaGift.position.set(0.50, 0.70, -0.10); g.add(grandpaGift);
    const grandmaGift = this.createGiftBox(0xb91c1c, goldMat, "🎀 Quà Bà"); grandmaGift.position.set(0.14, 0.70, -0.10); g.add(grandmaGift);
    grandpaGift.userData.tag.visible = false; grandmaGift.userData.tag.visible = false;
    scene.add(g);

    return { teapot, pourStream, teaTag, coaster, coasterMat, cups, grandpaGift, grandmaGift };
  }

  /** Creates a decorative Vietnamese Tet gift box with crossed golden ribbon, bow, and floating label. */
  static createGiftBox(bodyHex, ribbonMat, label) {
    const box = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.4 });
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.21), mat));
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.17, 0.038), ribbonMat));
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.17, 0.22), ribbonMat));
    const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.032, 0.01, 20, 6), ribbonMat); bow.position.y = 0.095; box.add(bow);
    const tag = NameplateSpriteFactory.create(label); tag.scale.set(0.46, 0.115, 1); tag.position.set(0, 0.22, 0); box.add(tag);
    box.userData.tag = tag; return box;
  }
}
