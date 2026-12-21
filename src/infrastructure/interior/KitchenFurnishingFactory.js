import { Craft, ivory, blue, jade, amber, rose } from "./CozyCraft.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as THREE from "three";

/**
 * Builds recognizable multi-part 3D Vietnamese kitchen assets: dish rack with bowls & chopsticks,
 * twin-burner gas stove, vegetable sink basket, paneled wall cabinet, and two-door refrigerator.
 */
export class KitchenFurnishingFactory {
  /** Populates the kitchen counter, cabinet, stove, sink accessories, and refrigerator. */
  static build(scene, { wood, gold }) {
    const tileMat = new THREE.MeshStandardMaterial({ color: 0xe9cfa8, roughness: 0.52 });
    const metal = new THREE.MeshStandardMaterial({ color: 0xe6b875, metalness: 0.62, roughness: 0.3 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.45 });
    const porcelain = new THREE.MeshStandardMaterial({ color: ivory, roughness: 0.22 });

    // 1. Kitchen counter (x: 5.4..9.2, z: -5.65, top y = 0.90) + paneled wall cabinet above
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.90, 0.85), tileMat); counter.position.set(7.3, 0.45, -5.65); scene.add(counter);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.68, 0.42), wood); cab.position.set(7.3, 2.22, -5.95); scene.add(cab);
    for (const dx of [-1.0, 0, 1.0]) {
      const door = new THREE.Mesh(new RoundedBoxGeometry(.94,.58,.03,1,.014), wood); door.position.set(7.3 + dx, 2.22, -5.73); scene.add(door);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), gold); knob.position.set(7.3 + dx + 0.34, 2.08, -5.70); scene.add(knob);
    }

    // 2. Stainless Dish Rack (Ke up bat dua) with stacked ceramic bowls, bamboo chopsticks & spice jars (x: 5.8..6.65)
    const rack = new THREE.Group(); rack.position.set(6.15, 0.90, -5.62);
    const rackBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.03, 0.40), metal); rackBase.position.y = 0.015; rack.add(rackBase);
    for (const rx of [-0.36, 0.36]) for (const rz of [-0.18, 0.18]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 6), metal); leg.position.set(rx, 0.17, rz); rack.add(leg);
    }
    const topTier = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.02, 0.36), metal); topTier.position.y = 0.33; rack.add(topTier);
    for(let i=0;i<4;i++){
      const b=new Craft().vessel(.069,.053).build("rack-bowl");
      b.position.set(-.22+(i%2)*.17,.03+Math.floor(i/2)*.042,.02);
      const plate=new Craft().vessel(.108,.022).build("rack-plate");
      plate.rotation.z=Math.PI/2;
      plate.position.set(-.24+i*.065,.448,0);
      rack.add(b,plate);
    }
    const chopCup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.13, 8), wood); chopCup.position.set(0.24, 0.09, 0.05); rack.add(chopCup);
    for (let i = 0; i < 5; i += 1) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.21, 5), gold);
      st.position.set(0.22 + i * 0.01, 0.16, 0.05); st.rotation.z = (i - 2) * 0.06; rack.add(st);
    }
    for(const [sx,color] of [[.52,rose],[.64,amber],[.75,jade]]){
      const jar=new Craft().lathe(color,[[0,0],[.032,0],[.04,.014],[.04,.095],[.024,.11],[.024,.128],[0,.128]])
        .ring(amber,.112,.024,.004).oval(0x674336,0,.13,0,.025,.012,.025)
        .ring(ivory,.055,.04,.012).build("spice-jar");
      jar.position.set(sx,0,-.05);
      rack.add(jar);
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
    const enamel = new Craft().vessel(.204,.226,jade,ivory)
      .lathe(0xf5ad49,[[0,.18],[.18,.18],[.18,.192],[0,.192]]);
    for(const side of [-1,1]) enamel.line(0x583021,[[side*.172,.151,0],[side*.242,.164,0],[side*.235,.211,0],[side*.198,.211,0]],.016);
    const pot=enamel.build("enamel-pot");
    pot.position.set(7.34,1.05,-5.6);
    scene.add(pot);

    // 4. Two-door Refrigerator with vertical brushed-metal handles (x: 9.95, z: -5.65)
    const fridge = new THREE.Group(); fridge.position.set(9.95, 0, -5.65);
    const fBody = new THREE.Mesh(new RoundedBoxGeometry(.86,2.04,.8,2,.067), new THREE.MeshStandardMaterial({ color: 0xb1d4be, roughness: 0.3 }));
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
    const basket=new Craft().vessel(.128,.084,0xc48443,amber);
    for(let i=-2;i<=2;i++) basket.oval(i%2?jade:0x8aaf51,i*.03,.095,.01,.026,.046,.079,i*.3);
    const vegBasket=basket.build("greens");
    vegBasket.position.set(10.60, .86, -2.884); scene.add(vegBasket);
  }
}
