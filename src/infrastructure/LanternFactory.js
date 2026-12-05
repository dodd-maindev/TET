import * as THREE from "three";

/**
 * Builds glowing red Vietnamese Tet lanterns and registers them for animation.
 */
export class LanternFactory {
  /**
   * Creates a hanging red lantern with gold cap, tassel, and optional point light.
   * @param {Array<THREE.PointLight>} lanternLights
   * @param {Array<THREE.Object3D>} swayTargets
   * @param {boolean} withPointLight
   * @returns {THREE.Group}
   */
  static createRedLantern(lanternLights = [], swayTargets = [], withPointLight = false) {
    const lantern = new THREE.Group();
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xef4444,
      emissiveIntensity: 0.75,
      roughness: 0.4,
    });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35, metalness: 0.55 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), bulbMat);
    body.scale.set(1, 1.25, 1);
    lantern.add(body);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), goldMat);
    cap.position.y = 0.38;
    lantern.add(cap);

    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 8), bulbMat);
    tassel.position.y = -0.52;
    tassel.rotation.x = Math.PI;
    lantern.add(tassel);

    if (withPointLight && lanternLights.length < 4) {
      const light = new THREE.PointLight(0xff7b29, 2.5, 9);
      light.position.y = -0.1;
      lantern.add(light);
      lanternLights.push(light);
    }

    swayTargets.push(lantern);
    return lantern;
  }
}
