import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

/**
 * Loads a VRM character model and drives automatic blinking, talking, and SpringBone physics.
 */
export class VrmCharacterLoader {
  /** Initializes GLTFLoader with the official VRMLoaderPlugin. */
  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.register((parser) => new VRMLoaderPlugin(parser));
  }

  /**
   * Loads a VRM file, optimizes geometry, enables shadows, and returns the VRM instance.
   * @param {string} url
   * @param {boolean} [castDynamicShadow=false]
   * @returns {Promise<import("@pixiv/three-vrm").VRM>}
   */
  async load(url, castDynamicShadow = false) {
    const gltf = await this.gltfLoader.loadAsync(url);
    const vrm = gltf.userData.vrm;
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    VRMUtils.combineSkeletons(gltf.scene);
    VRMUtils.rotateVRM0(vrm);

    const isMobile = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || window.matchMedia?.("(pointer: coarse)")?.matches);
    const calibrated = new Set();
    vrm.scene.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.userData.isDynamicCharacterShadow = true;
      obj.castShadow = Boolean(castDynamicShadow); obj.receiveShadow = true; obj.frustumCulled = false;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat || calibrated.has(mat)) continue;
        calibrated.add(mat);
        mat.color?.multiplyScalar?.(0.74);
        if ("shadeColorFactor" in mat) {
          mat.shadeColorFactor?.multiplyScalar?.(0.70);
          mat.shadingToonyFactor = Math.min(mat.shadingToonyFactor ?? 0.9, 0.68);
          mat.shadingShiftFactor = -0.06;
          mat.giEqualizationFactor = 0.62;
          mat.parametricRimColorFactor?.setRGB?.(0, 0, 0);
          mat.needsUpdate = true;
        }
      }
    });
    if (vrm.springBoneManager && !vrm.springBoneManager._throttled60Hz) {
      const sb = vrm.springBoneManager, origUpdate = sb.update.bind(sb);
      let acc = 0;
      sb._throttled60Hz = true;
      sb.update = (delta) => {
        acc += delta;
        if (acc >= 0.016) { origUpdate(Math.min(0.05, acc)); acc = 0; }
      };
    }
    return vrm;
  }

  /**
   * Updates natural periodic eye blinking, talking mouth expression, and VRM SpringBones.
   * @param {import("@pixiv/three-vrm").VRM} vrm
   * @param {number} deltaSeconds
   * @param {number} elapsedSeconds
   * @param {boolean} isTalking
   */
  static updateExpressionsAndPhysics(vrm, deltaSeconds, elapsedSeconds, isTalking) {
    const em = vrm.expressionManager;
    if (em) {
      const cycle = elapsedSeconds % 3.8;
      const blink = cycle > 3.62 ? Math.sin(((cycle - 3.62) / 0.18) * Math.PI) : 0;
      em.setValue("blink", blink);
      em.setValue("aa", isTalking ? Math.abs(Math.sin(elapsedSeconds * 11)) * 0.75 : 0);
    }
    vrm.update(deltaSeconds);
  }
}
