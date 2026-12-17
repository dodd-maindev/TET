import { TABLE_HEIGHT } from "../../domain/TeaRoom.js";
import * as THREE from "three";

/**
 * Builds recognizable Vietnamese Tet living-room props supporting every family routine:
 * Builds recognizable Vietnamese Tet living-room props supporting every family routine:
 * Wooden Tea Cabinet (Tu Tra), Calligraphy Paper & Inkstone, and Betel Tray.
 */
export class LivingRoomPropsFactory {
  /** Populates all living-room chore props at exact world coordinates matching FamilyRoutineSchedule. */
  static build(scene, { wood, gold, red }) {
    // 1. Traditional Vietnamese Wooden Tea Cabinet (Tu Tra) against right partition wall (x: 3.82, z: -2.85)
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

    // 3. Calligraphy Red Paper & Black Inkstone on Grandpa's side of the tea table (x: -0.765, z: -0.62)
    const callig = new THREE.Group(); callig.position.set(-0.765, TABLE_HEIGHT + 0.005, -1.02);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.24), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.7 }));
    callig.add(paper);
    const inkstone = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.022, 10), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3 }));
    inkstone.position.set(0.08, 0.014, -0.17); callig.add(inkstone);
    scene.add(callig);

    // 4. Traditional Betel Leaf & Lime Pot Tray (Khay Trau Cau) on Grandma's side of tea table (x: 0.78, z: -0.62)
    const betelTray = new THREE.Group(); betelTray.position.set(0.78, TABLE_HEIGHT + 0.005, -1.15);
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
