import * as THREE from "three";

/**
 * Builds recognizable multi-part 3D Vietnamese kitchen assets: dish rack with bowls & chopsticks,
 * twin-burner gas stove, vegetable sink basket, paneled wall cabinet, and two-door refrigerator.
 */
export class KitchenFurnishingFactory {
  /** Populates the kitchen counter, cabinet, stove, sink accessories, and refrigerator. */
  static build(scene, { wood, gold }) {
    const tileMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.52 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.62, roughness: 0.3 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.45 });
    const porcelain = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 });

    // 1. Kitchen counter (x: 5.4..9.2, z: -5.65, top y = 0.90) + paneled wall cabinet above
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.90, 0.85), tileMat); counter.position.set(7.3, 0.45, -5.65); scene.add(counter);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.68, 0.42), wood); cab.position.set(7.3, 2.22, -5.95); scene.add(cab);
    for (const dx of [-1.0, 0, 1.0]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.58, 0.03), wood); door.position.set(7.3 + dx, 2.22, -5.73); scene.add(door);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), gold); knob.position.set(7.3 + dx + 0.34, 2.08, -5.70); scene.add(knob);
    }

    // 2. Stainless Dish Rack (Ke up bat dua) with stacked ceramic bowls, bamboo chopsticks & spice jars (x: 5.8..6.65)
    const rack = new THREE.Group(); rack.position.set(6.15, 0.90, -5.62);
    const rackBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.03, 0.40), metal); rackBase.position.y = 0.015; rack.add(rackBase);
    for (const rx of [-0.36, 0.36]) for (const rz of [-0.18, 0.18]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 6), metal); leg.position.set(rx, 0.17, rz); rack.add(leg);
    }
    const topTier = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.02, 0.36), metal); topTier.position.y = 0.33; rack.add(topTier);
    for (let i = 0; i < 4; i += 1) { // Stacked porcelain rice bowls on lower tier
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.042, 0.045, 10), porcelain);
      b.position.set(-0.22 + (i % 2) * 0.17, 0.055 + Math.floor(i / 2) * 0.042, 0.02); rack.add(b);
    }
    for (let i = 0; i < 4; i += 1) { // Standing porcelain dinner plates on upper tier
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.014, 12), porcelain);
      pl.rotation.z = Math.PI / 2; pl.position.set(-0.24 + i * 0.065, 0.44, 0); rack.add(pl);
    }
    const chopCup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.13, 8), wood); chopCup.position.set(0.24, 0.09, 0.05); rack.add(chopCup);
    for (let i = 0; i < 5; i += 1) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.21, 5), gold);
      st.position.set(0.22 + i * 0.01, 0.16, 0.05); st.rotation.z = (i - 2) * 0.06; rack.add(st);
    }
    for (const [sx, col] of [[0.52, 0xb91c1c], [0.64, 0xfacc15], [0.75, 0x16a34a]]) { // Spice & fish-sauce jars
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.13, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 }));
      jar.position.set(sx, 0.065, -0.05); rack.add(jar);
    }
    scene.add(rack);

    // 3. Twin-burner Gas Stove + Knobs + Simmering Tet Soup Pot with golden broth (x: 7.55)
    const stove = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.12, 0.64), darkMetal); stove.position.set(7.60, 0.96, -5.60); scene.add(stove);
    for (const bx of [7.34, 7.86]) {
      const grate = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 6, 12), metal); grate.rotation.x = Math.PI / 2; grate.position.set(bx, 1.03, -5.60); scene.add(grate);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 8), metal); knob.rotation.x = Math.PI / 2; knob.position.set(bx, 0.96, -5.27); scene.add(knob);
    }
    const flame = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    flame.rotation.x = Math.PI / 2; flame.position.set(7.34, 1.03, -5.60); scene.add(flame);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.24, 14), metal); pot.position.set(7.34, 1.16, -5.60); scene.add(pot);
    const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 12), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.2 }));
    broth.position.set(7.34, 1.25, -5.60); scene.add(broth);

    // 4. Two-door Refrigerator with vertical brushed-metal handles (x: 9.95, z: -5.65)
    const fridge = new THREE.Group(); fridge.position.set(9.95, 0, -5.65);
    const fBody = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.04, 0.80), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 }));
    fBody.position.y = 1.02; fridge.add(fBody);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.02, 0.02), darkMetal); seam.position.set(0, 1.38, 0.40); fridge.add(seam);
    for (const hy of [1.62, 1.02]) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 6), metal); h.position.set(-0.34, hy, 0.43); fridge.add(h);
    }
    scene.add(fridge);

    // 5. Ceramic Sink with curved gooseneck faucet, soap bar & green vegetable basket (x: 10.65, z: -2.4)
    const sinkBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.86, 1.25), wood); sinkBase.position.set(10.65, 0.43, -2.4); scene.add(sinkBase);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.86), porcelain); rim.position.set(10.62, 0.87, -2.35); scene.add(rim);
    const basin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.72), new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.15 })); basin.position.set(10.60, 0.885, -2.35); scene.add(basin);
    const spoutCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(10.88, 0.9, -2.35), new THREE.Vector3(10.88, 1.16, -2.35), new THREE.Vector3(10.68, 1.06, -2.35));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 10, 0.016, 8, false), metal));
    const vegBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.10, 10), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 }));
    vegBasket.position.set(10.60, 0.91, -2.86); scene.add(vegBasket);
  }
}
