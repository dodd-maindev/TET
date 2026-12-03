import * as THREE from "three";

/**
 * Creates contextual handheld props for Vietnamese Tet NPCs (broom, tray, plate, ladle).
 */
export class NpcPropFactory {
  /** Builds the requested handheld prop mesh group for an NPC's right hand. */
  static create(type) {
    if (type === "none") return new THREE.Group();
    if (type === "broom") {
      const g = new THREE.Group();
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 1.12, 6), new THREE.MeshStandardMaterial({ color: 0x92400e }));
      h.position.y = -0.1; g.add(h);
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 8), new THREE.MeshStandardMaterial({ color: 0xca8a04 }));
      b.position.y = -0.7; g.add(b);
      return g;
    }
    if (type === "plate") {
      const g = new THREE.Group();
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      const food = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
      food.scale.set(1.3, 0.45, 1.3); food.position.y = 0.03; g.add(plate); g.add(food);
      return g;
    }
    if (type === "ladle") {
      const g = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 6), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 }));
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.6 }));
      cup.position.y = -0.18; g.add(stick); g.add(cup);
      return g;
    }
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0xb91c1c }));
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.05, 10), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    lid.position.y = 0.04; g.add(base); g.add(lid);
    return g;
  }
}
