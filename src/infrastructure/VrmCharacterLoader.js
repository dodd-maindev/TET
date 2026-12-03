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
   * @returns {Promise<import("@pixiv/three-vrm").VRM>}
   */
  async load(url) {
    const gltf = await this.gltfLoader.loadAsync(url);
    const vrm = gltf.userData.vrm;
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    VRMUtils.combineSkeletons(gltf.scene);
    VRMUtils.rotateVRM0(vrm);

    vrm.scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
      }
    });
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
