import * as THREE from "three";

/**
 * Builds the courtyard Vietnamese joss-paper brazier (chau hoa vang) with folded gold/red paper
 * offerings, animated translucent flames, drifting embers, and a zero-intensity PointLight.
 */
export class Day23JossBurnerFactory {
  /** Constructs the courtyard joss burner at (3.65, 0.10, -5.25) with pre-warmed fire light. */
  static build(root) {
    const g = new THREE.Group();
    g.position.set(3.65, 0.10, -5.25);
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.45, roughness: 0.65 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x78350f, metalness: 0.35, roughness: 0.55 });
    const ashMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.95 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.25, 0.34, 16, 1, true), ironMat);
    body.position.y = 0.17; body.castShadow = true;
    body.userData = { isCircleCollider: true, circleRadius: 0.40 };
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), ironMat);
    bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.01;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 8, 20), rimMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.34;
    const ash = new THREE.Mesh(new THREE.CircleGeometry(0.28, 14), ashMat);
    ash.rotation.x = -Math.PI / 2; ash.position.y = 0.09;
    g.add(body, bottom, rim, ash);

    const paperPile = new THREE.Group();
    paperPile.position.y = 0.12; paperPile.visible = false;
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.45, roughness: 0.35 });
    for (let i = 0; i < 4; i += 1) {
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.12), i % 2 === 0 ? redMat : goldMat);
      sheet.position.set((i - 1.5) * 0.03, i * 0.024, (i % 2 === 0 ? 1 : -1) * 0.02);
      sheet.rotation.set(0.12 * i, i * 0.45, 0.08); paperPile.add(sheet);
    }
    g.add(paperPile);

    const flamesGroup = new THREE.Group();
    flamesGroup.position.y = 0.14; flamesGroup.visible = false;
    for (const [fx, fz, h, rad, col] of [[0, 0, 0.34, 0.13, 0xf97316], [-0.07, 0.05, 0.24, 0.09, 0xfacc15], [0.06, -0.05, 0.26, 0.095, 0xef4444]]) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false }));
      f.position.set(fx, h * 0.5, fz); flamesGroup.add(f);
    }
    g.add(flamesGroup);

    const embers = Array.from({ length: 8 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.032, 0.032), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfbbf24 : 0x71717a, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
      m.position.set(Math.cos(i) * 0.12, 0.16, Math.sin(i) * 0.12); m.visible = false; g.add(m); return m;
    });

    const guideRing = new THREE.Mesh(new THREE.RingGeometry(0.50, 0.60, 24), new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide }));
    guideRing.rotation.x = -Math.PI / 2; guideRing.position.y = 0.03; guideRing.visible = false; g.add(guideRing);

    const fireLight = new THREE.PointLight(0xff7b29, 0, 5.5, 1.5);
    fireLight.position.set(0, 0.55, 0); g.add(fireLight);

    root.add(g);
    return { group: g, paperPile, flamesGroup, embers, guideRing, fireLight };
  }
}
