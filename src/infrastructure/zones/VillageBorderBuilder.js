import * as THREE from "three";

/**
 * Builds a traditional Vietnamese brick-and-bamboo perimeter fence hugging outside all village lawns.
 */
export class VillageBorderBuilder {
  /** Constructs the perimeter wall-fence connecting cleanly to the Village Gate and river banks. */
  build(scene, archFactory) {
    const borderGroup = new THREE.Group();
    const slatMat = new THREE.MeshStandardMaterial({ color: 0x7c5c3b, roughness: 0.85 });

    // Wraps cleanly OUTSIDE Spring Garden, Market, Bamboo Grove, and Carp Pond lawns
    const westSouthPath = [
      [-15, -60], [-42, -68], [-78, -62], [-84, -32],
      [-82, 8], [-80, 50], [-66, 75], [-32, 77], [4, 75], [24, 67],
    ];

    // Wraps cleanly OUTSIDE Temple lawn, Giant Banyan, and Dinh Lang down to the river bank
    const eastPath = [
      [8, -60], [34, -69], [74, -68], [81, -34], [81, 6], [76, 30],
    ];

    this.buildWallFence(borderGroup, westSouthPath, archFactory, slatMat);
    this.buildWallFence(borderGroup, eastPath, archFactory, slatMat);
    scene.add(borderGroup);
  }

  /** Builds low brick base walls, tiled square brick piers, and vertical bamboo pickets along a curve. */
  buildWallFence(group, pointsXZ, archFactory, slatMat) {
    const curve = new THREE.CatmullRomCurve3(pointsXZ.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const count = Math.max(10, Math.floor(curve.getLength() / 6.5));
    const sampled = curve.getPoints(count);

    for (let i = 0; i < sampled.length; i++) {
      const p1 = sampled[i];
      this.addBrickPier(group, p1.x, p1.z, archFactory);

      if (i < sampled.length - 1) {
        const p2 = sampled[i + 1];
        this.addFenceSegment(group, p1, p2, archFactory, slatMat);
      }
    }
  }

  /** Creates a square brick fence pier topped with a miniature terracotta pyramid cap. */
  addBrickPier(group, x, z, archFactory) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.9, 0.62), archFactory.brickWallMaterial);
    pier.position.set(x, 0.95, z);
    pier.castShadow = true;
    group.add(pier);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.36, 4), archFactory.roofMaterial);
    cap.rotation.y = Math.PI / 4;
    cap.position.set(x, 2.08, z);
    group.add(cap);
  }

  /** Creates a low brick plinth with vertical bamboo slats and top rail between two piers. */
  addFenceSegment(group, p1, p2, archFactory, slatMat) {
    const segLen = p1.distanceTo(p2);
    const midX = (p1.x + p2.x) / 2;
    const midZ = (p1.z + p2.z) / 2;
    const angle = Math.atan2(p2.x - p1.x, p2.z - p1.z);

    const seg = new THREE.Group();
    seg.position.set(midX, 0, midZ);
    seg.rotation.y = angle;

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, segLen), archFactory.brickWallMaterial);
    base.position.y = 0.34;
    base.castShadow = true;
    base.receiveShadow = true;
    seg.add(base);

    const coping = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, segLen), archFactory.stoneMaterial);
    coping.position.y = 0.72;
    seg.add(coping);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, segLen), slatMat);
    rail.position.y = 1.52;
    seg.add(rail);

    const picketCount = Math.max(4, Math.floor(segLen / 0.55));
    for (let k = 1; k < picketCount; k++) {
      const zOff = -segLen / 2 + (k * segLen) / picketCount;
      const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.9, 5), slatMat);
      picket.position.set(0, 1.18, zOff);
      seg.add(picket);
    }

    group.add(seg);
  }
}
