import * as THREE from "three";

/**
 * Builds the 3 grounded Vietnamese Tet firework launcher assemblies (Z121 25-tube fountain box,
 * 9-tube Chrysanthemum mortar cake, and triple-bank Grand Finale battery) with braided fuses.
 */
export class FireworkLauncherModels {
  /** Paints a crisp crimson-and-gold Tet firework label texture onto a canvas. */
  static createLabelTexture(title, sub) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#991b1b"; ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 6; ctx.strokeRect(8, 8, 240, 112);
    ctx.fillStyle = "#fef08a"; ctx.textAlign = "center";
    ctx.font = 'bold 26px "Segoe UI", sans-serif'; ctx.fillText(title, 128, 56);
    ctx.font = '600 17px "Segoe UI", sans-serif'; ctx.fillStyle = "#fed7aa"; ctx.fillText(sub, 128, 92);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
  }

  /** Attaches a braided green fuse on the player's right-hand (-X) side for ergonomic lighting. */
  static attachGreenFuse(g, x, y, z) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.10, 6), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 }));
    cord.rotation.z = 0.6; cord.position.set(x, y, z); g.add(cord);
    const fuseTip = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    fuseTip.position.set(x - 0.032, y + 0.042, z); fuseTip.visible = false; g.add(fuseTip);
    return fuseTip;
  }

  /** Creates a crimson-gold Z121 5x5 (25-tube) fountain box with recessed tube muzzles & fuse. */
  static createFountainBox() {
    const g = new THREE.Group();
    const labelMat = new THREE.MeshStandardMaterial({ map: this.createLabelTexture("Z121 · 25 ỐNG", "PHÁO HOA TẾT"), roughness: 0.5 });
    const topMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.20, 0.28), [labelMat, labelMat, topMat, topMat, labelMat, labelMat]);
    box.position.y = 0.10; g.add(box);
    const tubeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }), rimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.45, roughness: 0.35 });
    const tubeOffsets = [];
    for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
      const ox = c * 0.048, oz = r * 0.048;
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.014, 8), tubeMat); hole.position.set(ox, 0.202, oz); g.add(hole);
      tubeOffsets.push(new THREE.Vector3(ox, 0.21, oz));
    }
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.292, 0.022, 0.292), rimMat); trim.position.y = 0.016; g.add(trim);
    g.userData = { kind: "fountain", tubeOffsets, fuseTip: this.attachGreenFuse(g, -0.145, 0.185, 0.06) };
    return g;
  }

  /** Creates an octagonal crimson-bronze 9-tube Chrysanthemum mortar cake launcher. */
  static createChrysanthemumCake() {
    const g = new THREE.Group();
    const labelMat = new THREE.MeshStandardMaterial({ map: this.createLabelTexture("HOA CÚC VÀNG", "9 QUẢ TẦM TRUNG"), roughness: 0.48 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.28, 8), [labelMat, goldMat, darkMat]);
    body.position.y = 0.14; g.add(body);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.248, 0.014, 8, 16), goldMat);
    band.rotation.x = Math.PI / 2; band.position.y = 0.26; g.add(band);
    const tubeOffsets = [];
    for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) {
      const ox = c * 0.105, oz = r * 0.105;
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 12), darkMat); tube.position.set(ox, 0.28, oz);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 6, 12), goldMat); collar.rotation.x = Math.PI / 2; collar.position.set(ox, 0.32, oz);
      g.add(tube, collar); tubeOffsets.push(new THREE.Vector3(ox, 0.32, oz));
    }
    g.userData = { kind: "chrysanthemum", tubeOffsets, fuseTip: this.attachGreenFuse(g, -0.22, 0.24, 0.04) };
    return g;
  }

  /** Creates a wide triple-bank angled mortar battery for the Grand Finale show. */
  static createGrandFinaleBattery() {
    const g = new THREE.Group();
    const labelMat = new THREE.MeshStandardMaterial({ map: this.createLabelTexture("ĐẠI PHÁO HOA", "XUÂN AN KHANG 00:00"), roughness: 0.46 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.28 });
    const tubeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.38), [labelMat, labelMat, labelMat, labelMat, labelMat, labelMat]);
    base.position.y = 0.11; g.add(base);
    const tubeOffsets = [];
    for (let bank = -1; bank <= 1; bank++) {
      const tilt = -bank * 0.26;
      for (let r = -1; r <= 1; r += 2) {
        const bx = bank * 0.28, bz = r * 0.095;
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.28, 12), tubeMat);
        tube.position.set(bx, 0.28, bz); tube.rotation.z = tilt; g.add(tube);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.007, 6, 14), goldMat);
        rim.rotation.x = Math.PI / 2; rim.rotation.y = tilt;
        rim.position.set(bx - Math.sin(tilt) * 0.14, 0.28 + Math.cos(tilt) * 0.14, bz); g.add(rim);
        tubeOffsets.push(rim.position.clone());
      }
    }
    g.userData = { kind: "grand-finale", tubeOffsets, fuseTip: this.attachGreenFuse(g, -0.36, 0.20, 0.08) };
    return g;
  }
}
