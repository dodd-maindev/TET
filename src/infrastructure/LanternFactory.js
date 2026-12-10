import * as THREE from "three";
import { NpcMeshMerger } from "./npc/NpcMeshMerger.js";

/**
 * Builds glowing red Vietnamese Tet lanterns as single merged meshes and registers sway/light targets.
 */
export class LanternFactory {
  static _shared = null;

  /** Lazily creates the shared merged lantern geometry (body + gold cap + tassel) and emissive material. */
  static getSharedAssets() {
    if (this._shared) return this._shared;
    const bodyGeo = new THREE.SphereGeometry(0.32, 12, 10);
    const capGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10);
    const tasselGeo = new THREE.ConeGeometry(0.07, 0.35, 8);
    const lanternGeo = NpcMeshMerger.mergeParts([
      { geo: bodyGeo, colorHex: 0xdc2626, scale: [1, 1.25, 1] },
      { geo: capGeo, colorHex: 0xfbbf24, pos: [0, 0.38, 0] },
      { geo: tasselGeo, colorHex: 0xdc2626, pos: [0, -0.52, 0], rot: [Math.PI, 0, 0] },
    ]);
    bodyGeo.dispose(); capGeo.dispose(); tasselGeo.dispose();
    const lanternMat = new THREE.MeshLambertMaterial({
      color: 0xffffff, vertexColors: true, emissive: 0x991b1b, emissiveIntensity: 0.45,
    });
    this._shared = { lanternGeo, lanternMat };
    return this._shared;
  }

  /**
   * Creates a single-draw-call hanging red lantern with optional pre-warmed point light.
   * @param {Array<THREE.PointLight>} lanternLights
   * @param {Array<THREE.Object3D>} swayTargets
   * @param {boolean} withPointLight
   * @returns {THREE.Group}
   */
  static createRedLantern(lanternLights = [], swayTargets = [], withPointLight = false) {
    const lantern = new THREE.Group();
    const { lanternGeo, lanternMat } = this.getSharedAssets();
    lantern.add(new THREE.Mesh(lanternGeo, lanternMat));

    const isMobile = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches));
    const maxLights = isMobile ? 2 : 4, lightDist = isMobile ? 13 : 9;
    if (withPointLight && lanternLights.length < maxLights) {
      const light = new THREE.PointLight(0xff7b29, 0, lightDist);
      light.position.y = -0.1;
      lantern.add(light);
      lanternLights.push(light);
    }

    swayTargets.push(lantern);
    return lantern;
  }
}
