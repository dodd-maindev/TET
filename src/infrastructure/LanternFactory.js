import * as THREE from "three";
import { NpcMeshMerger } from "./npc/NpcMeshMerger.js";
import { GlbPropRegistryService } from "./GlbPropRegistryService.js";

const CORD_CACHE = new Map();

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
    const cordGeo = new THREE.CylinderGeometry(0.011, 0.011, 1, 6);
    const knotGeo = new THREE.SphereGeometry(0.022, 8, 6);
    const cordMat = new THREE.MeshLambertMaterial({ color: 0x7f1d1d });
    const knotMat = new THREE.MeshLambertMaterial({ color: 0xd4a024 });
    this._shared = { lanternGeo, lanternMat, cordGeo, knotGeo, cordMat, knotMat };
    return this._shared;
  }

  /** Attaches a merged crimson hanging cord & brass tie-knots as 1 batchable vertex-colored mesh. */
  static attachHangingCord(group, ringTopY = 0.355, cordLen = 0.42, withTopClip = false) {
    const key = `${ringTopY.toFixed(2)}:${cordLen.toFixed(2)}:${withTopClip ? 1 : 0}`;
    if (!CORD_CACHE.has(key)) {
      const { cordGeo, knotGeo } = this.getSharedAssets();
      const parts = [{ geo: knotGeo, colorHex: 0xd4a024, pos: [0, ringTopY, 0] }];
      if (cordLen > 0.02) parts.push({ geo: cordGeo, colorHex: 0x7f1d1d, scale: [1, cordLen, 1], pos: [0, ringTopY + cordLen * 0.5, 0] });
      if (withTopClip) parts.push({ geo: knotGeo, colorHex: 0xd4a024, pos: [0, ringTopY + Math.max(0, cordLen), 0] });
      CORD_CACHE.set(key, NpcMeshMerger.mergeParts(parts));
    }
    const mesh = new THREE.Mesh(CORD_CACHE.get(key), NpcMeshMerger.getVertexLambert());
    mesh.userData.noCollide = true; group.add(mesh);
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
    const glb = GlbPropRegistryService.createClone("tet_lantern");
    if (glb) {
      lantern.add(glb);
      this.attachHangingCord(lantern, 0.355, 0.40, false);
      lantern.userData.isGlbLantern = true;
    } else {
      const { lanternGeo, lanternMat } = this.getSharedAssets();
      lantern.add(new THREE.Mesh(lanternGeo, lanternMat));
      swayTargets.push(lantern);
    }
    void lanternLights; void withPointLight;
    lantern.userData.lanternGlow = { scale: 1.0, poolY: 0.075 };
    return lantern;
  }
}
