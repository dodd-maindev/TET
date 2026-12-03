import * as THREE from "three";

/**
 * Builds realistic 3D rubber tires with chrome-lip alloy rims and 6 radial spokes for the bus.
 */
export class BusWheelFactory {
  /** Creates a detailed 3D wheel group with rounded tire, tread lugs, chrome lip, and 6 spokes. */
  static createWheel() {
    const wheel = new THREE.Group();
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.88, metalness: 0.05 });
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.75 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 });
    const spokeMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.22, metalness: 0.82 });

    // Smooth rounded rubber tire torus (outer radius ~0.43m)
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.115, 14, 28), rubberMat);
    tire.rotation.y = Math.PI / 2;
    wheel.add(tire);

    // Subtle low-profile tread ribs flush along the tire circumference
    const treadGeo = new THREE.BoxGeometry(0.20, 0.036, 0.010);
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * Math.PI * 2;
      const lug = new THREE.Mesh(treadGeo, rubberMat);
      lug.position.set(0, Math.sin(a) * 0.426, Math.cos(a) * 0.426);
      lug.rotation.x = -a;
      wheel.add(lug);
    }

    // Inner hollow alloy barrel + polished chrome outer rim lips on both sides
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.24, 22, 1, true), barrelMat);
    barrel.rotation.z = Math.PI / 2;
    wheel.add(barrel);

    for (const side of [-1, 1]) {
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.242, 0.014, 8, 26), chromeMat);
      lip.rotation.y = Math.PI / 2;
      lip.position.x = side * 0.122;
      wheel.add(lip);

      // 6 sleek metallic spokes radiating from center hub to chrome lip
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.22, 0.042), spokeMat);
        spoke.position.set(side * 0.095, Math.sin(a) * 0.12, Math.cos(a) * 0.12);
        spoke.rotation.x = Math.PI / 2 - a;
        wheel.add(spoke);
      }
    }

    // Center hub + polished silver bolt cap
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.23, 14), barrelMat);
    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.245, 12), chromeMat);
    cap.rotation.z = Math.PI / 2;
    wheel.add(cap);

    return wheel;
  }
}
