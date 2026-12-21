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

  }
}
