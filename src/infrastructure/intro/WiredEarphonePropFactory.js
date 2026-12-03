import * as THREE from "three";
import { SmartphoneScreenRenderer } from "./SmartphoneScreenRenderer.js";

/**
 * Creates 3D smartphone, wired white earphones, and rolling Tet suitcase props for the intro.
 */
export class WiredEarphonePropFactory {
  /** Creates a 3D smartphone paired with a live-updating high-res MP3 screen renderer. */
  static createSmartphone() {
    const phone = new THREE.Group();
    phone.rotation.order = "YXZ";
    const caseMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3, metalness: 0.45 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.186, 0.012), caseMat);
    phone.add(body);

    const screenRenderer = new SmartphoneScreenRenderer();
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.088, 0.172),
      new THREE.MeshBasicMaterial({ map: screenRenderer.texture })
    );
    screen.position.z = 0.007;
    phone.add(screen);
    return { phone, screenRenderer };
  }

  /** Creates white wired earbuds and twin curved cords hanging down toward the phone. */
  static createWiredEarphones() {
    const group = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });

    for (const side of [-1, 1]) {
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), whiteMat);
      bud.position.set(side * 0.095, 0.06, 0.0);
      group.add(bud);

      const cordCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.095, 0.05, 0.0),
        new THREE.Vector3(side * 0.09, -0.08, 0.05),
        new THREE.Vector3(side * 0.03, -0.22, 0.11),
        new THREE.Vector3(0.0, -0.34, 0.16),
      ]);
      const cord = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 12, 0.004, 5, false), whiteMat);
      group.add(cord);
    }
    return group;
  }

  /** Creates a festive red rolling suitcase with wheels and telescopic pull handle. */
  static createSuitcase() {
    const group = new THREE.Group();
    group.rotation.order = "YXZ";
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.56, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 })
    );
    body.position.y = 0.32; body.castShadow = true; group.add(body);

    const metal = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 });
    for (const sx of [-0.08, 0.08]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 6), metal);
      rod.position.set(sx, 0.78, 0); group.add(rod);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 8), metal);
      wheel.rotation.z = Math.PI / 2; wheel.position.set(sx * 1.6, 0.04, -0.06); group.add(wheel);
    }
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.04), metal);
    grip.position.set(0, 0.96, 0); group.add(grip);
    return group;
  }
}
