import * as THREE from "three";
import { FireworkLauncherModels } from "./FireworkLauncherModels.js";

/**
 * Facade providing all 3D Vietnamese Tet firework props: handheld wire sparkler, bamboo lighter,
 * Z121 25-tube fountain box, 9-tube Chrysanthemum cake, and triple-bank Grand Finale battery.
 */
export class FireworkPropFactory {
  /** Creates a 0.36m steel wire sparkler with shrinking grey pyrotechnic coat & glowing burn bead. */
  static createSparklerProp() {
    const g = new THREE.Group();
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.36, 8), new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.25 }));
    wire.position.y = 0.16; g.add(wire);
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0065, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.85 }));
    coat.position.y = 0.23; g.add(coat);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff3b0 }));
    tip.position.y = 0.34; g.add(tip);
    g.userData = { coat, tip };
    return g;
  }

  /** Creates a handheld bamboo incense lighter stick with a glowing ember tip. */
  static createLighterStickProp() {
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.004, 0.26, 6), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 }));
    stick.position.y = 0.11; g.add(stick);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff6b2b }));
    ember.position.y = 0.242; g.add(ember);
    return g;
  }

  /** Creates the Z121 25-tube fountain box prop. */
  static createFountainBoxProp() { return FireworkLauncherModels.createFountainBox(); }
  /** Creates the 9-tube Golden Chrysanthemum mortar cake prop. */
  static createChrysanthemumCakeProp() { return FireworkLauncherModels.createChrysanthemumCake(); }
  /** Creates the triple-bank Grand Finale mortar battery prop. */
  static createGrandFinaleBatteryProp() { return FireworkLauncherModels.createGrandFinaleBattery(); }
  /** Dispatches launcher mesh creation by catalog id. */
  static createLauncherById(id) {
    return id === "fountain" ? this.createFountainBoxProp() : id === "chrysanthemum" ? this.createChrysanthemumCakeProp() : this.createGrandFinaleBatteryProp();
  }
}
