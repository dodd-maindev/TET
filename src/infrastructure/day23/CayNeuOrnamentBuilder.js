import * as THREE from "three";
import { NomCalligraphyBannerFactory } from "./NomCalligraphyBannerFactory.js";

/**
 * Builds sculpted multi-part Cay Neu crown ornaments: cloud-lobed terracotta chime,
 * gold-brocade crimson silk banner with streamers, and ribbed Hoi An peace lantern (zero Lights).
 */
export class CayNeuOrnamentBuilder {
  /** Creates a traditional sculpted terracotta wind-chime (Khanh dat nung) with 3 hanging bells. */
  static createChime() {
    const g = new THREE.Group();
    const clay = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.3 });
    const red = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });

    const plaque = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.024, 6), clay);
    plaque.rotation.x = Math.PI / 2; plaque.scale.set(1.35, 1, 0.85); g.add(plaque);
    for (const sx of [-0.14, 0.14]) {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), clay);
      lobe.scale.z = 0.35; lobe.position.set(sx, 0.02, 0); g.add(lobe);
    }
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.008, 6, 12), gold);
    rim.scale.set(1.25, 0.85, 1); g.add(rim);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), red);
    cord.position.y = 0.14; g.add(cord);

    for (const [bx, by] of [[-0.09, -0.14], [0, -0.18], [0.09, -0.14]]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.13, 8), clay);
      tube.position.set(bx, by, 0); g.add(tube);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), gold);
      bead.position.set(bx, by - 0.08, 0); g.add(bead);
    }
    return g;
  }

  /** Creates a brocade crimson silk banner with Vietnamese Chu Nom calligraphy & streamers. */
  static createBanner() {
    const g = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 });
    const tex = NomCalligraphyBannerFactory.createTexture();

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8), gold);
    bar.rotation.z = Math.PI / 2; bar.position.y = 0.78; g.add(bar);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.50, 0.025), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }));
    g.add(cloth);

    const streamers = [-0.14, 0, 0.14].map((sx) => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.015), gold);
      s.position.set(sx, -0.90, 0); g.add(s); return s;
    });
    g.userData.streamers = streamers;
    return g;
  }

  /** Creates a warm ribbed Hoi An diamond-oval silk lantern with golden collars & tassel (no Light). */
  static createLantern() {
    const g = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6, roughness: 0.3 });
    const silk = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xf97316, emissiveIntensity: 0.85, roughness: 0.4 });
    const pts = [
      new THREE.Vector2(0.05, 0), new THREE.Vector2(0.17, 0.10), new THREE.Vector2(0.24, 0.24),
      new THREE.Vector2(0.18, 0.38), new THREE.Vector2(0.05, 0.46),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), silk);
    body.position.y = -0.23; g.add(body);
    for (const cy of [-0.24, 0.24]) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), gold);
      collar.position.y = cy; g.add(collar);
    }
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.20, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
    tassel.position.y = -0.35; g.add(tassel);
    return g;
  }
}
