import * as THREE from "three";

/**
 * Builds detailed 3D traditional Northern Vietnamese Kitchen Gods feast dishes:
 * boiled rooster with rose, bamboo-shoot soup bowl, fried nem & sliced gio platter,
 * twin rice & salt bowls, and golden glass noodles (mien).
 */
export class Day23AltarDishesFactory {
  /** Creates a glazed porcelain plate holding a golden boiled rooster with rose & herbs. */
  static buildBoiledChicken(redMat) {
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.092, 0.016, 18), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 }));
    plate.position.y = 0.008; g.add(plate);
    const skin = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), skin); body.scale.set(0.95, 0.85, 1.32); body.position.set(0, 0.054, 0.015); g.add(body);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.048, 4, 8), skin);
      leg.position.set(s * 0.055, 0.044, 0.032); leg.rotation.x = 0.9; g.add(leg);
    }
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.028, 0.072, 8), skin);
    neck.position.set(0, 0.095, -0.058); neck.rotation.x = 0.32; g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), skin); head.position.set(0, 0.132, -0.075); g.add(head);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.02, 0.028), redMat); comb.position.set(0, 0.154, -0.075); g.add(comb);
    const rose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.017, 0), redMat); rose.position.set(0, 0.122, -0.104); g.add(rose);
    const herb = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.016, 0.012, 7), new THREE.MeshStandardMaterial({ color: 0x16a34a })); herb.position.set(0.07, 0.024, -0.035); g.add(herb);
    return g;
  }
  /** Creates a ceramic bowl of steaming golden bamboo-shoot soup (canh mang) with meatballs & herbs. */
  static buildSoupBowl() {
    const g = new THREE.Group();
    const bowlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, side: THREE.DoubleSide });
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.052, 0.068, 18), bowlMat); bowl.position.y = 0.034; g.add(bowl);
    const broth = new THREE.Mesh(new THREE.CircleGeometry(0.084, 16), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.15 }));
    broth.rotation.x = -Math.PI / 2; broth.position.y = 0.064; g.add(broth);
    const meatMat = new THREE.MeshStandardMaterial({ color: 0xfca5a5, roughness: 0.55 });
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.65 });
    const herbMat = new THREE.MeshStandardMaterial({ color: 0x16a34a });
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2;
      const mb = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), meatMat); mb.position.set(Math.cos(a) * 0.035, 0.066, Math.sin(a) * 0.035); g.add(mb);
      const bm = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.008, 0.015), bambooMat); bm.position.set(-Math.sin(a) * 0.042, 0.066, Math.cos(a) * 0.042); bm.rotation.y = a; g.add(bm);
    }
    for (const [hx, hz] of [[0, 0], [0.025, -0.02], [-0.022, 0.018]]) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 6), herbMat); h.position.set(hx, 0.068, hz); g.add(h);
    }
    return g;
  }
  /** Creates a plate of crispy fried spring rolls (nem ran) and sliced gio lua with fresh herbs. */
  static buildNemGioPlate() {
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.110, 0.088, 0.016, 18), new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.25 }));
    plate.position.y = 0.008; g.add(plate);
    const nemMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
    for (let i = 0; i < 4; i += 1) {
      const n = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.072, 4, 8), nemMat);
      n.rotation.set(Math.PI / 2, 0, -0.3 + i * 0.2); n.position.set(-0.045 + i * 0.018, 0.028 + (i % 2) * 0.016, 0.022); g.add(n);
    }
    const gioMat = new THREE.MeshStandardMaterial({ color: 0xfecdd3, roughness: 0.5 });
    for (let j = 0; j < 3; j += 1) {
      const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 12), gioMat);
      sl.rotation.x = 0.35; sl.position.set(0.036 + j * 0.01, 0.026 + j * 0.008, -0.028 + j * 0.016); g.add(sl);
    }
    const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.028, 7), new THREE.MeshStandardMaterial({ color: 0x15803d, side: THREE.DoubleSide }));
    leaf.rotation.x = -Math.PI / 2; leaf.position.set(-0.04, 0.018, -0.055); g.add(leaf);
    return g;
  }
  /** Creates twin mini porcelain bowls of pearl-white rice & coarse salt on a lacquer saucer. */
  static buildRiceSaltDish() {
    const g = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.072, 0.012, 14), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 }));
    tray.position.y = 0.006; g.add(tray);
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
    for (const [bx, col] of [[-0.034, 0xffffff], [0.034, 0xe2e8f0]]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.032, 12), cupMat); cup.position.set(bx, 0.028, 0); g.add(cup);
      const pile = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.022, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }));
      pile.position.set(bx, 0.048, 0); g.add(pile);
    }
    return g;
  }
  /** Creates a ceramic bowl of golden glass noodles (mien) topped with shiitake mushrooms & scallions. */
  static buildNoodlesBowl() {
    const g = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.052, 0.064, 18), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 }));
    bowl.position.y = 0.032; g.add(bowl);
    const noodleMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55 });
    for (let r = 0; r < 4; r += 1) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024 + r * 0.015, 0.007, 6, 14), noodleMat);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.062; g.add(ring);
    }
    const mushMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 });
    for (const [mx, mz] of [[-0.025, 0.02], [0.028, -0.018]]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), mushMat);
      m.position.set(mx, 0.066, mz); g.add(m);
    }
    return g;
  }
}
