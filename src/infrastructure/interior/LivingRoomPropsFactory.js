import * as THREE from "three";

/**
 * Builds recognizable Vietnamese Tet living-room props supporting every family routine:
 * Five-Fruit Altar Tray (Mam Ngu Qua), Wooden Tea Cabinet (Tu Tra), Calligraphy Paper & Inkstone, and Betel Tray.
 */
export class LivingRoomPropsFactory {
  /** Populates all living-room chore props at exact world coordinates matching FamilyRoutineSchedule. */
  static build(scene, { wood, gold, red }) {
    // 1. Mam Ngu Qua (5-Fruit Tet Offering) atop the golden altar plate at (-0.65, 1.36, -4.85)
    const fruitGroup = new THREE.Group(); fruitGroup.position.set(-0.65, 1.36, -4.85);
    const bananaMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.65 });
    for (let i = -3; i <= 3; i += 1) {
      const ban = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.08, 4, 6), bananaMat);
      ban.position.set(i * 0.04, 0.04, -0.08 + Math.abs(i) * 0.025); ban.rotation.x = 0.5; fruitGroup.add(ban);
    }
    const pomelo = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.6 }));
    pomelo.position.set(0, 0.09, 0.02); fruitGroup.add(pomelo);
    for (const [fx, fz, col] of [[-0.11, 0.06, 0xf97316], [0.11, 0.06, 0xf97316], [0.0, 0.13, 0xef4444], [-0.07, -0.02, 0xfacc15]]) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }));
      f.position.set(fx, 0.045, fz); fruitGroup.add(f);
    }
    scene.add(fruitGroup);

    // 2. Traditional Vietnamese Wooden Tea Cabinet (Tu Tra) against right partition wall (x: 3.82, z: -2.85)
    const tuTra = new THREE.Group(); tuTra.position.set(3.82, 0, -2.85);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.02, 1.18), wood); body.position.y = 0.51; tuTra.add(body);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.05, 1.24), wood); topTrim.position.y = 1.04; tuTra.add(topTrim);
    for (const dz of [-0.28, 0.28]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.72, 0.48), new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.2, metalness: 0.25 }));
      panel.position.set(-0.235, 0.52, dz); tuTra.add(panel);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), gold); knob.position.set(-0.25, 0.52, dz * 0.25); tuTra.add(knob);
    }
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.24, 10), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25 }));
    vase.position.set(0, 1.18, -0.32); tuTra.add(vase);
    const caddy = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10), red); caddy.position.set(0, 1.13, 0.22); tuTra.add(caddy);
    scene.add(tuTra);

    // 3. Calligraphy Red Paper & Black Inkstone on Grandpa's side of the tea table (x: -0.66, y: 0.625, z: -0.62)
    const callig = new THREE.Group(); callig.position.set(-0.66, 0.625, -0.62);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.24), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.7 }));
    callig.add(paper);
    const inkstone = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.022, 10), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3 }));
    inkstone.position.set(0.08, 0.014, -0.17); callig.add(inkstone);
    scene.add(callig);

    // 4. Traditional Betel Leaf & Lime Pot Tray (Khay Trau Cau) on Grandma's side of tea table (x: 0.66, y: 0.625, z: -0.62)
    const betelTray = new THREE.Group(); betelTray.position.set(0.66, 0.625, -0.62);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.022, 12), wood); betelTray.add(tray);
    for (const [bx, bz] of [[-0.04, 0.02], [0.02, 0.05], [0.05, -0.02]]) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 5), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 }));
      leaf.rotation.x = Math.PI / 2; leaf.position.set(bx, 0.025, bz); betelTray.add(leaf);
    }
    const limePot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 }));
    limePot.position.set(-0.04, 0.04, -0.05); betelTray.add(limePot);
    scene.add(betelTray);
  }
}
