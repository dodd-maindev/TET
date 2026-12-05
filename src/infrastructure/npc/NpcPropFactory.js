import * as THREE from "three";

/**
 * Creates recognizable, task-specific handheld 3D props for Vietnamese Tet family routines.
 */
export class NpcPropFactory {
  /** Builds the exact handheld 3D prop matching an NPC's active Tet household chore. */
  static create(type) {
    const g = new THREE.Group();
    if (!type || type === "none") return g;
    const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.3 });
    const porcelain = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });

    if (type === "brush") {
      const brush = new THREE.Group();
      brush.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.28, 8), wood));
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 8), metal); ferrule.position.y = -0.145; brush.add(ferrule);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.055, 8), new THREE.MeshStandardMaterial({ color: 0x18181b }));
      tip.rotation.x = Math.PI; tip.position.y = -0.18; brush.add(tip);
      brush.rotation.x = 0.55; g.add(brush); return g;
    }
    if (type === "cup") {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.05, 10), porcelain); g.add(cup);
      const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 10), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
      tea.position.y = 0.02; g.add(tea); return g;
    }
    if (type === "paper") {
      const page = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.18), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 }));
      page.rotation.x = 0.45; page.position.set(-0.08, 0.02, 0.10); g.add(page); return g;
    }
    if (type === "betel") {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 5), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 }));
      leaf.rotation.x = Math.PI / 2; g.add(leaf);
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshStandardMaterial({ color: 0x65a30d }));
      nut.position.set(0, 0.02, 0.02); g.add(nut); return g;
    }
    if (type === "fan") {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), wood); g.add(handle);
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.008, 10), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.75 }));
      blade.rotation.x = Math.PI / 2; blade.position.y = 0.13; g.add(blade); return g;
    }
    if (type === "broom") {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.05, 6), wood); h.position.y = -0.08; g.add(h);
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.30, 8), new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.9 }));
      b.position.y = -0.66; g.add(b); return g;
    }
    if (type === "cloth") {
      const rag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.14), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.85 }));
      rag.rotation.z = 0.2; g.add(rag); return g;
    }
    if (type === "tool") {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.11, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
      grip.rotation.x = Math.PI / 2; g.add(grip);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 6), metal);
      rod.rotation.x = Math.PI / 2; rod.position.z = 0.12; g.add(rod); return g;
    }
    if (type === "ladle") {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.34, 6), metal); g.add(stick);
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), metal);
      bowl.position.y = -0.17; g.add(bowl); return g;
    }
    if (type === "kettle") {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), porcelain); body.position.y = -0.04; g.add(body);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.09, 6), porcelain);
      spout.rotation.z = 0.9; spout.position.set(-0.09, -0.02, 0); g.add(spout); return g;
    }
    if (type === "bowl") {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), porcelain);
      b.position.y = 0.04; g.add(b); return g;
    }
    if (type === "machete") {
      const steel = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.20 });
      const spine = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.45 });
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.16, 8), wood); hilt.rotation.x = Math.PI / 2; g.add(hilt);
      const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.032, 8), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6 }));
      bolster.rotation.x = Math.PI / 2; bolster.position.z = 0.09; g.add(bolster);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.092, 0.42), steel); blade.position.set(0, 0.016, 0.30);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.020, 0.42), spine); back.position.set(0, 0.058, 0.30);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.070, 0.12), steel); tip.position.set(0, 0.026, 0.52); tip.rotation.x = -0.34;
      g.add(blade, back, tip); return g;
    }
    return g;
  }
}
