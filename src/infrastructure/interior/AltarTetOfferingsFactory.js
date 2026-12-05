import * as THREE from "three";

/**
 * Populates the left wing (permanent Tet offerings) and right wing (clearable during Day 23
 * Kitchen Gods offering tray placement) atop the widened An Gian Tho (y = 1.28).
 */
export class AltarTetOfferingsFactory {
  /** Shared mesh helper for altar food & gift placement. */
  static add(parent, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }

  /** Builds both wings of Tet offerings and returns { rightOfferingsGroup }. */
  static populate(group, { wood, gold, red, porcelain, cobalt }) {
    this.buildLeftWing(group, { wood, gold, porcelain, cobalt });
    this.buildWineAndTea(group, 0.84, -5.88, { wood, gold, porcelain, cobalt }); // Permanent rear-right wine & tea
    const rightOfferingsGroup = new THREE.Group();
    this.buildRightDynamicFront(rightOfferingsGroup, { wood, gold, red, porcelain });
    group.add(rightOfferingsGroup);
    return { rightOfferingsGroup };
  }

  /** Builds permanent left-wing offerings: Mam Ngu Qua pedestal, Tet cookie/tea stack & betel tray. */
  static buildLeftWing(group, { wood, gold, porcelain, cobalt }) {
    const m = (geo, mat, x, y, z) => this.add(group, geo, mat, x, y, z);
    this.addPedestal(group, -0.92, -5.34, wood, gold);
    const banM = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.65 });
    for (let i = -3; i <= 3; i += 1) m(new THREE.CapsuleGeometry(0.02, 0.075, 4, 6), banM, -0.92 + i * 0.036, 1.43, -5.42 + Math.abs(i) * 0.022).rotation.x = 0.5;
    m(new THREE.SphereGeometry(0.078, 12, 10), new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.58 }), -0.92, 1.47, -5.32);
    for (const [ox, oz, col] of [[-0.10, 0.05, 0xf97316], [0.10, 0.05, 0xf97316], [0.0, 0.11, 0xef4444], [-0.06, -0.02, 0xfacc15], [0.07, -0.03, 0xdb2777]]) {
      m(new THREE.SphereGeometry(0.036, 10, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.42 }), -0.92 + ox, 1.43, -5.34 + oz);
    }

    // Stacked crimson-gold Tet cookie tins & emerald lotus tea caddy at (-1.34, -5.26)
    const tinRed = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.32, metalness: 0.35 });
    const teaGreen = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.35, metalness: 0.25 });
    m(new THREE.CylinderGeometry(0.095, 0.095, 0.055, 16), tinRed, -1.34, 1.308, -5.26);
    m(new THREE.TorusGeometry(0.094, 0.005, 6, 18), gold, -1.34, 1.335, -5.26).rotation.x = Math.PI / 2;
    m(new THREE.CylinderGeometry(0.074, 0.074, 0.05, 16), gold, -1.34, 1.36, -5.26);
    m(new THREE.CylinderGeometry(0.042, 0.044, 0.10, 12), teaGreen, -1.34, 1.435, -5.26);
    m(new THREE.SphereGeometry(0.022, 8, 6), gold, -1.34, 1.495, -5.26);

    // Betel & Areca plate + blue-white wine flask at rear-left (-0.84, -5.84)
    m(new THREE.CylinderGeometry(0.10, 0.08, 0.02, 14), wood, -0.84, 1.29, -5.84);
    const leafM = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
    for (const [bx, bz] of [[-0.03, 0.02], [0.03, 0.03], [0.0, -0.03]]) {
      const lf = m(new THREE.ConeGeometry(0.028, 0.06, 5), leafM, -0.86 + bx, 1.315, -5.84 + bz); lf.rotation.x = Math.PI / 2;
    }
    this.buildWineAndTea(group, -0.75, -5.86, { wood, gold, porcelain, cobalt }, true);
  }

  /** Builds clearable right-front Tet offerings: twin Banh Chung pedestal, octagonal Mut box & Oan pyramid. */
  static buildRightDynamicFront(group, { wood, gold, red, porcelain }) {
    const m = (geo, mat, x, y, z) => this.add(group, geo, mat, x, y, z);
    this.addPedestal(group, 0.92, -5.34, wood, gold);
    const leafM = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    for (const [bx, bz] of [[0.84, -5.36], [1.00, -5.36]]) {
      m(new THREE.BoxGeometry(0.13, 0.068, 0.13), leafM, bx, 1.425, bz);
      m(new THREE.BoxGeometry(0.134, 0.071, 0.012), gold, bx, 1.425, bz);
      m(new THREE.BoxGeometry(0.012, 0.071, 0.134), gold, bx, 1.425, bz);
    }
    m(new THREE.CylinderGeometry(0.068, 0.055, 0.02, 12), porcelain, 0.92, 1.40, -5.23);
    for (const [dx, col] of [[-0.025, 0xf59e0b], [0.022, 0xef4444], [0, 0xfde047]]) m(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshStandardMaterial({ color: col }), 0.92 + dx, 1.425, -5.23);

    // Octagonal crimson Tet Jam Box & Golden Oan Tai Loc pyramid at (+1.34, -5.26)
    m(new THREE.CylinderGeometry(0.102, 0.102, 0.055, 8), red, 1.34, 1.308, -5.26);
    m(new THREE.CylinderGeometry(0.092, 0.092, 0.012, 8), gold, 1.34, 1.338, -5.26);
    m(new THREE.CylinderGeometry(0.028, 0.052, 0.11, 12), gold, 1.34, 1.40, -5.26);
    m(new THREE.BoxGeometry(0.12, 0.024, 0.06), gold, 1.34, 1.352, -5.18);
  }

  /** Adds a carved wood & gold footed Mam Bong pedestal at (tx, tz). */
  static addPedestal(group, tx, tz, wood, gold) {
    this.add(group, new THREE.CylinderGeometry(0.075, 0.105, 0.08, 14), wood, tx, 1.32, tz);
    this.add(group, new THREE.CylinderGeometry(0.215, 0.145, 0.035, 18), wood, tx, 1.375, tz);
    this.add(group, new THREE.TorusGeometry(0.21, 0.007, 6, 22), gold, tx, 1.392, tz).rotation.x = Math.PI / 2;
  }

  /** Adds blue-and-white ceremonial wine flask & gilded Tet tea tin. */
  static buildWineAndTea(group, x, z, { gold, porcelain, cobalt }, wineOnly = false) {
    this.add(group, new THREE.SphereGeometry(0.040, 10, 8), porcelain, x, 1.33, z);
    this.add(group, new THREE.CylinderGeometry(0.014, 0.011, 0.055, 8), cobalt, x, 1.385, z);
    if (wineOnly) return;
    const tin = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.35 });
    this.add(group, new THREE.CylinderGeometry(0.042, 0.042, 0.11, 12), tin, x + 0.10, 1.335, z);
    this.add(group, new THREE.CylinderGeometry(0.044, 0.044, 0.018, 12), gold, x + 0.10, 1.395, z);
  }
}
