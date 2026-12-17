import * as THREE from "three";
import { InteriorTextureFactory } from "./InteriorTextureFactory.js";
import { VietnameseFeastFactory } from "./VietnameseFeastFactory.js";
import { KitchenFurnishingFactory } from "./KitchenFurnishingFactory.js";
import { BedroomFurnishingFactory } from "./BedroomFurnishingFactory.js";
import { BedroomWindowViewFactory } from "./BedroomWindowViewFactory.js";
import { FoliagePropFactory } from "../FoliagePropFactory.js";

/**
 * Furnishes the Kitchen & Dining Wing (right) and Cozy Bedroom Wing (left) of a Tet house interior.
 */
export class HouseInteriorRoomsBuilder {
  /** Populates both side rooms and returns bedroom lights plus clearable dining table feast items. */
  static buildSideRooms(scene, mats) {
    const feastItems = this.buildKitchenWing(scene, mats);
    const refs = this.buildBedroomWing(scene, mats);
    refs.feastItems = feastItems;
    return refs;
  }

  /** Builds the spacious right-wing Kitchen & Dining room (x: 4.2 to 11.2) with ample room around table. */
  static buildKitchenWing(scene, { wood, wall, red, gold }) {
    KitchenFurnishingFactory.build(scene, { wood, gold });

    // Spacious Family Tet dining table at (7.7, 0.37, 1.8) with 5 chairs around all sides
    const dTable = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.74, 1.35), wood);
    dTable.position.set(7.7, 0.37, 1.8); scene.add(dTable);
    const feastItems = VietnameseFeastFactory.populateTable(scene);
    for (const [cx, cz] of [[6.28, 1.80], [9.12, 1.80], [7.25, 0.78], [8.15, 0.78], [7.70, 3.38]]) {
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.48), wood);
      chair.position.set(cx, 0.23, cz); chair.userData.solidCollider = true; chair.userData.seatCollider = true; scene.add(chair);
    }

    const kLamp = new THREE.PointLight(0xffcf86, 20, 14, 1.4);
    kLamp.position.set(7.7, 3.3, 0.2); scene.add(kLamp);
    const kBulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    kBulb.position.set(7.7, 3.4, 0.2); scene.add(kBulb);
    void wall; void red; void gold;
    return feastItems;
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

    const { photoGroup, lampShade } = BedroomFurnishingFactory.buildNightstandAndLamp(scene, { wood, gold });
    const wardrobeDoors = BedroomFurnishingFactory.buildWardrobeDeskAndDecor(scene, { wood, red, gold });
    const deskKumquat = FoliagePropFactory.createKumquatTree();
    deskKumquat.scale.setScalar(0.22); deskKumquat.position.set(-7.00, 0.76, 4.76);
    deskKumquat.traverse((o) => { o.userData.noCollide = true; }); scene.add(deskKumquat);
    const windowView = BedroomWindowViewFactory.build(scene, { wood, red });
    const bLight = new THREE.PointLight(0xffc98b, 14, 12, 1.45); bLight.position.set(-7.2, 3.1, -1.0); scene.add(bLight);
    const moonLight = new THREE.PointLight(0x93c5fd, 0, 15, 1.35); moonLight.position.set(-9.6, 2.5, -1.4); scene.add(moonLight);
    return { bedroomLight: bLight, moonLight, lampShade, photoGroup, quilt, wardrobeDoors, windowView };
  }
}
