import * as THREE from "three";
import { FoliagePropFactory } from "../FoliagePropFactory.js";

/**
 * Builds the lush organic Spring Garden zone (Vuon xuan) with instanced drifting petals.
 */
export class SpringGardenZoneBuilder {
  /** Constructs multi-scale Peach, Apricot, Kumquat groves and a single InstancedMesh for 45 drifting petals. */
  build(scene) {
    const garden = new THREE.Group();
    garden.position.set(-54, 0, -40);

    const blossomSpecs = [
      [-6.5, -5.5, 0xf472b6, 1.35], [-2.5, -7.2, 0xfacc15, 1.1],
      [4.5, -5.0, 0xfacc15, 1.3], [7.5, -1.0, 0xf472b6, 1.05],
      [-7.2, 2.2, 0xfacc15, 1.15], [-2.0, 5.8, 0xf472b6, 1.25],
      [5.2, 4.5, 0xf472b6, 1.1], [1.2, -1.5, 0xfacc15, 0.95],
    ];
    for (const [x, z, color, scale] of blossomSpecs) {
      const tree = FoliagePropFactory.createBlossomTree(color, scale);
      tree.position.set(x, 0, z); tree.rotation.y = Math.random() * Math.PI * 2;
      garden.add(tree);
    }

    for (const [x, z] of [[-3.2, -1.8], [3.0, 0.8], [-4.0, 3.5], [1.8, 5.2], [4.8, -1.8]]) {
      const kumquat = FoliagePropFactory.createKumquatTree();
      kumquat.scale.setScalar(0.85); kumquat.position.set(x, 0, z);
      garden.add(kumquat);
    }

    const petalColors = [0xf472b6, 0xfacc15];
    const petalInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 45);
    petalInst.boundingSphere = new THREE.Sphere(new THREE.Vector3(-54, 3, -40), 18);
    const dummy = new THREE.Object3D(), c = new THREE.Color(), petalData = [];
    for (let i = 0; i < 45; i += 1) {
      const d = { x: -54 + (Math.random() - 0.5) * 20, y: 1 + Math.random() * 5, z: -40 + (Math.random() - 0.5) * 18, rx: 0, speed: 0.4 + Math.random() * 0.4, phase: Math.random() * Math.PI * 2 };
      petalData.push(d);
      dummy.position.set(d.x, d.y, d.z); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
      petalInst.setMatrixAt(i, dummy.matrix); petalInst.setColorAt(i, c.setHex(petalColors[i % 2]));
    }
    petalInst.instanceMatrix.needsUpdate = true;
    if (petalInst.instanceColor) petalInst.instanceColor.needsUpdate = true;
    petalInst.userData.petalData = petalData;
    scene.add(petalInst, garden);
    return [petalInst];
  }
}
