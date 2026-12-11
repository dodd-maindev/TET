import * as THREE from "three";

/**
 * Builds the northern country road verges, boundary bollards, and concrete utility poles outside the Village Gate.
 */
export class CountrysideHorizonBuilder {
  /** Populates grassy road verges, boundary markers, and concrete power poles north of the Village Gate. */
  static build(scene) {
    const grp = new THREE.Group(); grp.userData.noCollide = true; grp.userData.noBatch = true;
    const vergeMat = new THREE.MeshLambertMaterial({ color: 0x4f7d32 });
    const vergeGeo = new THREE.PlaneGeometry(5.6, 86);
    for (const vx of [-8.6, 0.6]) {
      const m = new THREE.Mesh(vergeGeo, vergeMat);
      m.rotation.x = -Math.PI / 2; m.position.set(vx, 0.025, -114); grp.add(m);
    }
    const stoneMat = new THREE.MeshLambertMaterial({ color: 0x9ca3af });
    const bamMat = new THREE.MeshLambertMaterial({ color: 0x7c5c3b });
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.88, 0.42), stoneMat);
      post.position.set(-4 + sx * 2.6, 0.44, -73.5); grp.add(post);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.2, 6), bamMat);
      rail.rotation.z = Math.PI / 2; rail.position.set(-4 + sx * 5.2, 0.56, -73.5); grp.add(rail);
    }
    const poleMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 }), wireMat = new THREE.MeshBasicMaterial({ color: 0x262930 });
    const zList = [-84, -104, -124, -144];
    zList.forEach((pz, idx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 7), poleMat);
      pole.position.set(-9.2, 3.8, pz); grp.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.11, 0.12), poleMat);
      arm.position.set(-9.2, 7.25, pz); grp.add(arm);
      if (idx < zList.length - 1) {
        for (const ox of [-0.62, 0.62]) {
          const curve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(-9.2 + ox, 7.22, pz),
            new THREE.Vector3(-9.2 + ox, 6.32, (pz + zList[idx + 1]) * 0.5),
            new THREE.Vector3(-9.2 + ox, 7.22, zList[idx + 1])
          );
          grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.018, 4, false), wireMat));
        }
      }
    });
    grp.traverse((o) => { o.userData.noCollide = true; o.userData.noBatch = true; });
    scene.add(grp);
  }
}
