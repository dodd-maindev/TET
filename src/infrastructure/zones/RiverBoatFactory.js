import * as THREE from "three";
import { RiverBoatHullBuilder } from "./RiverBoatHullBuilder.js";

const UP = new THREE.Vector3(0, 1, 0);

/**
 * Assembles the watertight sculpted open Vietnamese wooden sampan (xuong ba la, hull-fitted
 * stern deck & bow bench, woven cushion, stern oarlock + oar, bow lantern & trash basket).
 */
export class RiverBoatFactory {
  /** Constructs the open crescent-sheer sampan boat with oriented stern oar & trash basket. */
  static createSampanBoat(archFactory) {
    const boat = new THREE.Group();
    const oak = archFactory?.woodMaterial || new THREE.MeshStandardMaterial({ color: 0x6c3d1e, roughness: 0.76 });
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x3b1f0d, roughness: 0.86 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
    const bamboo = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.84, side: THREE.DoubleSide });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.45 });
    const addM = (p, g, m, x, y, z) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = true; p.add(mesh); return mesh; };

    boat.add(RiverBoatHullBuilder.buildCurvedHull(oak, darkWood, trimMat));
    boat.add(RiverBoatHullBuilder.buildFittedDeck(-1.75, -1.08, 0.16, 0.70, oak, 0.05)); // Hull-fitted stern deck
    boat.add(RiverBoatHullBuilder.buildFittedDeck(1.08, 1.44, 0.41, 0.76, oak, 0.05)); // Hull-fitted bow seat bench
    addM(boat, new THREE.BoxGeometry(0.62, 0.03, 0.28), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.8 }), 0, 0.425, 1.26);

    // Sculpted bow timber lantern davit (zero PointLights)
    addM(boat, new THREE.CylinderGeometry(0.026, 0.032, 0.70, 8), darkWood, 0.08, 0.79, 2.28);
    addM(boat, new THREE.CylinderGeometry(0.015, 0.015, 0.24, 6), darkWood, 0.08, 1.11, 2.38).rotation.x = Math.PI / 2;
    addM(boat, new THREE.SphereGeometry(0.085, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd166 }), 0.08, 1.00, 2.46);
    addM(boat, new THREE.CylinderGeometry(0.048, 0.048, 0.028, 10), goldMat, 0.08, 1.09, 2.46);

    // Stern oarlock (coc cheo) + tapered oar oriented handle-inboard (+X) & blade-aft-in-water (-X,-Z)
    addM(boat, new THREE.CylinderGeometry(0.028, 0.034, 0.44, 8), darkWood, -0.58, 0.42, -1.22);
    const oarPivot = new THREE.Group(); oarPivot.position.set(-0.58, 0.56, -1.22);
    const grip = new THREE.Vector3(0.60, 0.34, 0.04), tip = new THREE.Vector3(-1.32, -1.04, -0.34);
    const oarVec = new THREE.Vector3().subVectors(tip, grip);
    const shaft = addM(oarPivot, new THREE.CylinderGeometry(0.024, 0.030, oarVec.length(), 8), trimMat, 0, 0, 0);
    shaft.position.copy(grip).addScaledVector(oarVec, 0.5); shaft.quaternion.setFromUnitVectors(UP, oarVec.clone().normalize());
    const blade = addM(oarPivot, new THREE.BoxGeometry(0.038, 0.62, 0.22), oak, 0, 0, 0);
    blade.position.copy(tip).addScaledVector(oarVec.clone().normalize(), -0.18); blade.quaternion.copy(shaft.quaternion);
    const oarHandleMarker = new THREE.Object3D(); oarHandleMarker.position.copy(grip); oarPivot.add(oarHandleMarker);
    boat.add(oarPivot); boat.userData.oarPivot = oarPivot; boat.userData.oarHandleMarker = oarHandleMarker;

    const basket = new THREE.Group(); basket.position.set(0.24, 0.13, 0.68);
    addM(basket, new THREE.CylinderGeometry(0.24, 0.17, 0.28, 12), bamboo, 0, 0.14, 0);
    const slots = [0, 1, 2, 3, 4, 5].map((i) => {
      const m = addM(basket, new THREE.SphereGeometry(0.068, 8, 6), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xe2e8f0 : 0x38bdf8, roughness: 0.4 }), Math.cos(i) * 0.08, 0.18 + (i % 3) * 0.035, Math.sin(i) * 0.08);
      m.visible = false; return m;
    });
    boat.add(basket); boat.userData.trashBasket = { group: basket, slots };
    return boat;
  }
}
