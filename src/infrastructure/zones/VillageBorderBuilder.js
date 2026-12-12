import * as THREE from "three";
import { GlbPropRegistryService } from "../GlbPropRegistryService.js";

/**
 * Builds a traditional Vietnamese timber-or-brick perimeter fence hugging outside all village lawns.
 */
export class VillageBorderBuilder {
  /** Constructs the perimeter fence connecting cleanly to the Village Gate and river banks. */
  build(scene, archFactory) {
    const borderGroup = new THREE.Group();
    const slatMat = new THREE.MeshStandardMaterial({ color: 0x7c5c3b, roughness: 0.85 });
    const westSouthPath = [
      [-15, -60], [-42, -68], [-78, -62], [-84, -32],
      [-82, 8], [-80, 50], [-66, 75], [-32, 77], [4, 75], [24, 67],
    ];
    const eastPath = [[6.8, -60], [34, -69], [74, -68], [81, -34], [81, 6], [76, 30]];
    this.buildWallFence(borderGroup, westSouthPath, archFactory, slatMat);
    this.buildWallFence(borderGroup, eastPath, archFactory, slatMat);
    scene.add(borderGroup);
  }

  /** Builds GLB timber fence panels along a curve or falls back to procedural brick piers. */
  buildWallFence(group, pointsXZ, archFactory, slatMat) {
    const curve = new THREE.CatmullRomCurve3(pointsXZ.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    if (GlbPropRegistryService.has("timber_fence")) {
      const sampled = curve.getPoints(Math.max(18, Math.round(curve.getLength() / 2.32)));
      for (let i = 0; i < sampled.length - 1; i++) this.addTimberSegment(group, sampled[i], sampled[i + 1]);
      return;
    }
    const sampled = curve.getPoints(Math.max(10, Math.floor(curve.getLength() / 6.5)));
    for (let i = 0; i < sampled.length; i++) {
      this.addBrickPier(group, sampled[i].x, sampled[i].z, archFactory);
      if (i < sampled.length - 1) this.addFenceSegment(group, sampled[i], sampled[i + 1], archFactory, slatMat);
    }
  }

  /** Creates a square brick fence pier topped with a miniature terracotta pyramid cap. */
  addBrickPier(group, x, z, archFactory) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.9, 0.62), archFactory.brickWallMaterial);
    pier.position.set(x, 0.95, z); pier.castShadow = true; group.add(pier);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.36, 4), archFactory.roofMaterial);
    cap.rotation.y = Math.PI / 4; cap.position.set(x, 2.08, z); group.add(cap);
  }

  /** Creates a low brick plinth with vertical bamboo slats and top rail between two piers. */
  addFenceSegment(group, p1, p2, archFactory, slatMat) {
    const segLen = p1.distanceTo(p2), midX = (p1.x + p2.x) / 2, midZ = (p1.z + p2.z) / 2;
    const angle = Math.atan2(p2.x - p1.x, p2.z - p1.z);
    const seg = new THREE.Group();
    seg.position.set(midX, 0, midZ); seg.rotation.y = angle;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, segLen), archFactory.brickWallMaterial);
    base.position.y = 0.34; base.castShadow = true; base.receiveShadow = true; seg.add(base);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, segLen), archFactory.stoneMaterial);
    coping.position.y = 0.72; seg.add(coping);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, segLen), slatMat);
    rail.position.y = 1.52; seg.add(rail);
    const picketCount = Math.max(4, Math.floor(segLen / 0.55));
    for (let k = 1; k < picketCount; k++) {
      const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.9, 5), slatMat);
      picket.position.set(0, 1.18, -segLen / 2 + (k * segLen) / picketCount); seg.add(picket);
    }
    group.add(seg);
  }

  /** Places a single scaled GLB timber fence panel and invisible perimeter collider between two points. */
  addTimberSegment(group, p1, p2) {
    const segLen = p1.distanceTo(p2), midX = (p1.x + p2.x) / 2, midZ = (p1.z + p2.z) / 2;
    const angle = Math.atan2(p2.x - p1.x, p2.z - p1.z);
    const panel = GlbPropRegistryService.createClone("timber_fence");
    panel.position.set(midX, 0, midZ);
    panel.rotation.y = angle + Math.PI / 2;
    panel.scale.x = (segLen + 0.05) / 2.357;
    group.add(panel);
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.60, segLen));
    col.position.set(midX, 0.80, midZ); col.rotation.y = angle;
    col.visible = false; col.userData.noBatch = true; col.userData.isCameraCollider = true;
    group.add(col);
  }
}
