import * as THREE from "three";

/**
 * Builds detailed Tet Incense/Couplet-Scrolls and Tea/Six-Compartment Mut Jam Tray merchandise.
 */
export class MarketFestiveStallGoodsBuilder {
  /** Populates fanned crimson incense bundles, brass incense burner, hanging scrolls & Tet fans. */
  static buildIncenseScroll(add) {
    const gold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.62, roughness: 0.28 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.46 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });
    for (const [ix, tilt] of [[-1.08, 0.08], [-0.46, 0], [0.16, -0.08]]) {
      const bundle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.085, 0.48, 12), redMat);
      bundle.position.set(ix, 1.12, 0.04); bundle.rotation.z = tilt; add(bundle);
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.08, 12), gold);
      wrap.position.set(ix, 1.04, 0.04); wrap.rotation.z = tilt; add(wrap);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.04, 12), creamMat);
      tip.position.set(ix - Math.sin(tilt) * 0.25, 1.37, 0.04); tip.rotation.z = tilt; add(tip);
    }
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.20, 14), gold);
    burner.position.set(0.75, 0.98, 0.06); add(burner);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 6, 18), new THREE.MeshStandardMaterial({ color: 0x92400e }));
    coil.rotation.x = Math.PI / 2; coil.position.set(0.75, 1.10, 0.06); add(coil);
    for (const fx of [1.22, 1.44]) {
      const fan = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16, 0, Math.PI), redMat);
      fan.position.set(fx, 1.14, -0.10); fan.rotation.y = (fx - 1.3) * 0.5; add(fan);
    }
    for (const sx of [-1.42, 1.42]) {
      const scroll = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.02, 0.025), redMat);
      scroll.position.set(sx, 1.85, 0.62); add(scroll);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.30, 8), gold);
      bar.rotation.z = Math.PI / 2; bar.position.set(sx, 1.34, 0.62); add(bar);
    }
  }

  /** Populates octagonal crimson Tet jam tray (khay mut), celadon tea set, and lotus tea canisters. */
  static buildTeaJam(add) {
    const redLacquer = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.32 });
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.09, 8), redLacquer);
    tray.position.set(-0.78, 0.93, 0.06); add(tray);
    const candyCols = [0xfef3c7, 0xfacc15, 0xf97316, 0xdc2626, 0x84cc16, 0xf472b6];
    candyCols.forEach((col, i) => {
      const a = (i / 6) * Math.PI * 2;
      const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.05, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.48 }));
      cell.position.set(-0.78 + Math.cos(a) * 0.19, 0.99, 0.06 + Math.sin(a) * 0.19); add(cell);
    });
    const center = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 8), new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 }));
    center.position.set(-0.78, 0.995, 0.06); add(center);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.62 });
    const teaTray = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.44), woodMat);
    teaTray.position.set(0.14, 0.90, 0.02); add(teaTray);
    const celadon = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22 });
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), celadon);
    pot.scale.y = 0.85; pot.position.set(0.04, 1.01, -0.02); add(pot);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.028, 0.12, 8), celadon);
    spout.rotation.z = -0.85; spout.position.set(0.17, 1.04, -0.02); add(spout);
    for (const [cx, cz] of [[0.28, -0.10], [0.36, 0.04], [0.24, 0.14], [0.10, 0.15]]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.045, 10), celadon);
      cup.position.set(cx, 0.94, cz); add(cup);
    }
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.55, roughness: 0.3 });
    for (const [tx, tz] of [[0.92, -0.06], [1.24, 0.08]]) {
      const box = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 12), redLacquer);
      box.position.set(tx, 1.02, tz); add(box);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.04, 12), goldMat);
      lid.position.set(tx, 1.17, tz); add(lid);
    }
  }
}
