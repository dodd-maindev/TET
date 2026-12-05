import * as THREE from "three";

/**
 * Builds the ornate Vietnamese open-air Lotus Water Pavilion ("Chua Sen / Thuy Dinh")
 * and traditional railed timber bridge over the widened Carp Pond.
 */
export class LotusPavilionFactory {
  /** Creates a 2-tier granite lotus plinth, open crimson columns, railings, central pedestal, and double-tier tiled roof. */
  static createPavilion(archFactory, lanternLights = [], swayTargets = []) {
    const g = new THREE.Group();
    const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.26, 5.2), archFactory.stoneMaterial);
    plinth1.position.y = 0.24; plinth1.receiveShadow = true; plinth1.castShadow = true; g.add(plinth1);
    const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 4.4), archFactory.stoneMaterial);
    plinth2.position.y = 0.49; plinth2.receiveShadow = true; g.add(plinth2);

    // 8 open-air crimson lacquered columns with golden collars (front entrance faces +Z locally)
    const ringGeo = new THREE.TorusGeometry(0.135, 0.02, 6, 12), colGeo = new THREE.CylinderGeometry(0.11, 0.13, 2.38, 12);
    const colCoords = [[-1.9, -1.9], [0, -1.9], [1.9, -1.9], [-1.9, 0], [1.9, 0], [-1.9, 1.9], [-1.05, 1.9], [1.05, 1.9], [1.9, 1.9]];
    for (const [cx, cz] of colCoords) {
      const col = new THREE.Mesh(colGeo, archFactory.crimsonMaterial);
      col.position.set(cx, 1.80, cz); col.castShadow = true; g.add(col);
      const collar = new THREE.Mesh(ringGeo, archFactory.goldMaterial);
      collar.rotation.x = Math.PI / 2; collar.position.set(cx, 0.65, cz); g.add(collar);
    }

    // Carved wooden balustrade rails along back, left, right & front wings (wide central entry open)
    const rails = [[3.8, -1.9, 0, 0], [3.8, 0, -1.9, Math.PI / 2], [3.8, 0, 1.9, Math.PI / 2], [0.85, 1.9, -1.48, 0], [0.85, 1.9, 1.48, 0]];
    for (const [len, rz, rx, rotY] of rails) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.11), archFactory.woodMaterial);
      rail.position.set(rx, 1.24, rz); rail.rotation.y = rotY; rail.castShadow = true; g.add(rail);
      const posts = Math.max(2, Math.round(len * 1.4));
      for (let i = 0; i < posts; i++) {
        const off = -len / 2 + 0.18 + (i / Math.max(1, posts - 1)) * (len - 0.36);
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.62, 6), archFactory.woodMaterial);
        p.position.set(rotY ? rx : rx + off, 0.91, rotY ? rz + off : rz); g.add(p);
      }
    }

    // Central stone lotus-incense altar pedestal & gilded entrance plaque
    const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.54, 12), archFactory.stoneMaterial);
    lotusBase.position.set(0, 0.88, -0.35); lotusBase.castShadow = true; g.add(lotusBase);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.18, 10), archFactory.goldMaterial);
    bowl.position.set(0, 1.24, -0.35); g.add(bowl);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.38, 0.09), archFactory.crimsonMaterial);
    plaque.position.set(0, 2.72, 1.94); g.add(plaque);
    const plaqueRim = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.44, 0.05), archFactory.goldMaterial);
    plaqueRim.position.set(0, 2.72, 1.91); g.add(plaqueRim);

    // 2-tier curved tiled roof topped with golden lotus-bud spire finial
    const roof = archFactory.createCurvedRoof(6.6, 6.6, 2.25, 2);
    roof.position.y = 2.95; g.add(roof);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), archFactory.goldMaterial);
    bud.scale.set(0.85, 1.45, 0.85); bud.position.y = 6.08; g.add(bud);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 10), archFactory.goldMaterial);
    spire.position.y = 6.52; g.add(spire);

    const lantern = archFactory.createRedLantern(lanternLights, swayTargets, true);
    lantern.position.set(0, 2.52, 0.9); g.add(lantern);
    return g;
  }

  /** Creates a widened 2.5m timber bridge (top y=0.61) with pilings, crimson handrails, and granite steps. */
  static createRailedBridge(length, archFactory) {
    const bridge = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.26, length), archFactory.woodMaterial);
    deck.position.y = 0.48; deck.castShadow = true; deck.receiveShadow = true; bridge.add(deck);
    for (const side of [-1.18, 1.18]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, length - 0.16), archFactory.crimsonMaterial);
      rail.position.set(side, 1.18, 0); rail.castShadow = true; bridge.add(rail);
      for (let z = -length / 2 + 0.35; z <= length / 2 - 0.25; z += 1.4) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.68, 8), archFactory.crimsonMaterial);
        post.position.set(side, 0.91, z); post.castShadow = true; bridge.add(post);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), archFactory.goldMaterial);
        cap.position.set(side, 1.26, z); bridge.add(cap);
      }
      for (let z = -length / 2 + 0.9; z <= length / 2 - 0.8; z += 2.4) {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.30, 8), archFactory.woodMaterial);
        piling.position.set(side * 1.04, 0.22, z); piling.castShadow = true; bridge.add(piling);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 8), archFactory.stoneMaterial);
        foot.position.set(side * 1.04, 0.07, z); bridge.add(foot);
      }
    }
    const stepSpecs = [[2.84, 0.20, 0.56, -1.05, 1], [2.72, 0.20, 0.54, -0.55, 2], [2.62, 0.19, 0.48, -0.08, 3]];
    for (const [w, h, d, zOff, tiers] of stepSpecs) {
      for (let t = 0; t < tiers; t++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), archFactory.stoneMaterial);
        step.position.set(0, h * (t + 0.5), -length / 2 + zOff);
        step.castShadow = true; step.receiveShadow = true; bridge.add(step);
      }
    }
    for (const side of [-1.34, 1.34]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.52), archFactory.stoneMaterial);
      cheek.position.set(side, 0.14, -length / 2 - 0.55); cheek.castShadow = true; cheek.receiveShadow = true; bridge.add(cheek);
    }
    return bridge;
  }
}
