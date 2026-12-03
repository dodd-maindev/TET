import * as THREE from "three";
import { InteriorTextureFactory } from "./InteriorTextureFactory.js";
import { VietnameseFeastFactory } from "./VietnameseFeastFactory.js";

/**
 * Furnishes the Kitchen & Dining Wing (right) and Cozy Bedroom Wing (left) of a Tet house interior.
 */
export class HouseInteriorRoomsBuilder {
  /** Populates both side rooms and returns the bedroom lamp light for the sleep cutscene. */
  static buildSideRooms(scene, mats) {
    this.buildKitchenWing(scene, mats);
    return this.buildBedroomWing(scene, mats);
  }

  /** Builds the spacious right-wing Kitchen & Dining room (x: 4.2 to 11.2) with ample room around table. */
  static buildKitchenWing(scene, { wood, wall, red, gold }) {
    const tileMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.55 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.55, roughness: 0.35 });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.9, 0.85), tileMat);
    counter.position.set(7.3, 0.45, -5.65); scene.add(counter);

    // Gas stove + glowing flame ring + simmering Tet soup pot
    const stove = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.65), metalMat);
    stove.position.set(7.5, 0.96, -5.6); scene.add(stove);
    const flame = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    flame.rotation.x = Math.PI / 2; flame.position.set(7.5, 1.03, -5.6); scene.add(flame);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.24, 12), metalMat);
    pot.position.set(7.5, 1.15, -5.6); scene.add(pot);

    // Tall refrigerator, ceramic sink with curved gooseneck faucet & soap bar (x: 10.65, z: -2.4)
    const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.05, 0.82), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 }));
    fridge.position.set(9.95, 1.025, -5.65); scene.add(fridge);
    const sinkBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.86, 1.05), wood); sinkBase.position.set(10.65, 0.43, -2.4); scene.add(sinkBase);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.86), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })); rim.position.set(10.62, 0.87, -2.4); scene.add(rim);
    const basin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.72), new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.15 })); basin.position.set(10.60, 0.885, -2.4); scene.add(basin);
    const spoutCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(10.88, 0.9, -2.4), new THREE.Vector3(10.88, 1.16, -2.4), new THREE.Vector3(10.68, 1.06, -2.4));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 10, 0.016, 8, false), metalMat));
    const soap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.12), new THREE.MeshStandardMaterial({ color: 0xfda4af })); soap.position.set(10.62, 0.91, -2.02); scene.add(soap);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.6, 0.42), wood);
    shelf.position.set(7.3, 2.25, -5.95); scene.add(shelf);

    // Spacious Family Tet dining table at (7.7, 0.37, 1.8) with 5 chairs around all sides
    const dTable = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.74, 1.35), wood);
    dTable.position.set(7.7, 0.37, 1.8); scene.add(dTable);
    VietnameseFeastFactory.populateTable(scene);
    for (const [cx, cz] of [[6.28, 1.80], [9.12, 1.80], [7.25, 0.78], [8.15, 0.78], [7.70, 3.05]]) {
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.48), wood);
      chair.position.set(cx, 0.23, cz); scene.add(chair);
    }

    const kLamp = new THREE.PointLight(0xffcf86, 20, 14, 1.4);
    kLamp.position.set(7.7, 3.3, 0.2); scene.add(kLamp);
    const kBulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    kBulb.position.set(7.7, 3.4, 0.2); scene.add(kBulb);
    void wall; void red; void gold;
  }

  /** Builds the left-wing Cozy Bedroom (x: -9.0 to -4.2) with bed, lamp, desk, wardrobe, and window. */
  static buildBedroomWing(scene, { wood, red, gold }) {
    const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.44, 2.3), wood);
    bedBase.position.set(-7.1, 0.22, -3.5); scene.add(bedBase);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 2.15), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
    mattress.position.set(-7.1, 0.54, -3.5); scene.add(mattress);
    const quilt = new THREE.Group();
    const duvet = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.46, 16, 1, false, -Math.PI / 2, Math.PI), red);
    duvet.rotation.x = -Math.PI / 2; duvet.scale.set(1.0, 1.0, 0.18); quilt.add(duvet);
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.22, 16, 1, false, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 }));
    fold.rotation.x = -Math.PI / 2; fold.scale.set(1.0, 1.0, 0.19); fold.position.z = -0.66; quilt.add(fold);
    quilt.position.set(-7.1, 0.65, -2.95); scene.add(quilt);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.15, 0.42), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.75 }));
    pillow.position.set(-7.1, 0.71, -4.32); scene.add(pillow);

    // Bedside nightstand, prominent 3D vintage family photo frame & warm glowing lamp
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.58), wood);
    stand.position.set(-5.55, 0.28, -4.28); scene.add(stand);
    const photoGroup = new THREE.Group();
    photoGroup.position.set(-5.72, 0.73, -4.12); photoGroup.rotation.set(-0.14, 0.16, 0);
    photoGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.028), gold));
    const photoPic = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.29), new THREE.MeshBasicMaterial({ map: InteriorTextureFactory.createFamilyPhotoTexture() }));
    photoPic.position.z = 0.016; photoGroup.add(photoPic); scene.add(photoGroup);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.24, 10), new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 0.9 }));
    lampShade.position.set(-5.32, 0.78, -4.40); scene.add(lampShade);

    // Wardrobe & study desk + glowing sunset window
    const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.3, 1.85), wood);
    wardrobe.position.set(-8.5, 1.15, 1.5); scene.add(wardrobe);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.74, 0.75), wood);
    desk.position.set(-6.4, 0.37, 4.7); scene.add(desk);
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.45, 0.48), wood);
    chair.position.set(-6.4, 0.225, 3.80); scene.add(chair);

    const windowGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), new THREE.MeshBasicMaterial({ color: 0xffc68a }));
    windowGlow.rotation.y = Math.PI / 2; windowGlow.position.set(-8.88, 2.0, -1.2); scene.add(windowGlow);
    const bLight = new THREE.PointLight(0xffc98b, 14, 10, 1.5);
    bLight.position.set(-6.8, 3.1, -1.0); scene.add(bLight);
    const moonLight = new THREE.PointLight(0x93c5fd, 0, 14, 1.4);
    moonLight.position.set(-8.2, 2.5, -2.2); scene.add(moonLight);
    return { bedroomLight: bLight, moonLight, lampShade, photoGroup, quilt };
  }
}
