import * as THREE from "three";

/**
 * Populates the intercity bus cabin with a seated driver at the steering wheel and fellow Tet passengers.
 */
export class BusPassengersFactory {
  /** Attaches the driver, steering wheel, and 5 seated Tet passengers onto the bus group. */
  static populate(busGroup) {
    this.addDriverStation(busGroup);

    // 5 fellow passengers on other seats (leaving player's window seat at x=-0.82, z=0 empty)
    const seats = [
      [0.82, 1.5, 0x0f766e, 0x292524, true],
      [-0.82, -1.5, 0xb45309, 0x3b2316, false],
      [0.82, -1.5, 0x7c2d12, 0x1c1917, true],
      [-0.82, -3.0, 0x4338ca, 0x262326, false],
      [0.82, -3.0, 0x9f1239, 0x3f2e26, true],
    ];
    for (const [sx, sz, shirtHex, hairHex, hasGiftBag] of seats) {
      const passenger = this.createSeatedPerson({ shirtHex, hairHex, isDriver: false, hasGiftBag });
      passenger.position.set(sx, 1.38, sz + 0.04);
      busGroup.add(passenger);
    }
  }

  /** Adds the driver's seat, steering wheel, dashboard, and seated bus driver ("Bac Tai"). */
  static addDriverStation(busGroup) {
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 0.55), darkMat);
    dash.position.set(-0.72, 1.48, 4.45); busGroup.add(dash);

    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 8, 16), darkMat);
    wheelRim.position.set(-0.76, 1.85, 4.18); wheelRim.rotation.x = Math.PI * 0.34;
    busGroup.add(wheelRim);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.92, 0.58), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    seat.position.set(-0.76, 1.44, 3.52); busGroup.add(seat);

    const driver = this.createSeatedPerson({ shirtHex: 0x0284c7, hairHex: 0x3f3f46, isDriver: true, hasGiftBag: false });
    driver.position.set(-0.76, 1.42, 3.62);
    busGroup.add(driver);
  }

  /** Builds a clean stylized seated bus occupant with arms forward (steering or holding Tet gift). */
  static createSeatedPerson({ shirtHex, hairHex, isDriver, hasGiftBag }) {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c2a0, roughness: 0.65 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.75 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.48, 10), shirtMat);
    torso.position.y = 0.28; g.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), skinMat);
    head.position.set(0, 0.66, 0.02); g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 0.68, 0.0); g.add(hair);

    // Seated thighs extending forward
    for (const sx of [-0.09, 0.09]) {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 4, 8), pantsMat);
      thigh.rotation.x = Math.PI / 2; thigh.position.set(sx, 0.04, 0.16); g.add(thigh);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.34, 4, 8), shirtMat);
      arm.rotation.x = isDriver ? -1.15 : -0.75;
      arm.position.set(sx * 2.1, 0.34, isDriver ? 0.24 : 0.14); g.add(arm);
    }

    if (hasGiftBag) {
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.16), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
      bag.position.set(0, 0.18, 0.24); g.add(bag);
    }
    return g;
  }
}
