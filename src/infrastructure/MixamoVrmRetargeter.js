import * as THREE from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { MixamoVrmBoneMap } from "../domain/MixamoVrmBoneMap.js";

/**
 * Loads Mixamo FBX animation clips and retargets them onto a VRM humanoid rig.
 */
export class MixamoVrmRetargeter {
  /** Initializes the FBX loader and Mixamo-to-VRM bone lookup map. */
  constructor() {
    this.fbxLoader = new FBXLoader();
    this.boneMap = MixamoVrmBoneMap.getMap();
  }

  /**
   * Loads a Mixamo FBX file and converts its first AnimationClip for the given VRM instance.
   * @param {string} url
   * @param {import("@pixiv/three-vrm").VRM} vrm
   * @param {string} clipName
   * @param {boolean} [keepHorizontalRoot=false]
   * @returns {Promise<THREE.AnimationClip>}
   */
  async loadClip(url, vrm, clipName, keepHorizontalRoot = false) {
    const asset = await this.fbxLoader.loadAsync(url);
    const clip = THREE.AnimationClip.findByName(asset.animations, "mixamo.com") || asset.animations[0];
    const tracks = [];
    const restRotInv = new THREE.Quaternion();
    const parentRestRot = new THREE.Quaternion();
    const quat = new THREE.Quaternion();

    const motionHipsHeight = asset.getObjectByName("mixamorigHips")?.position.y || 100;
    const vrmHipsY = vrm.humanoid?.getNormalizedBoneNode("hips")?.getWorldPosition(new THREE.Vector3()).y || 1;
    const vrmRootY = vrm.scene.getWorldPosition(new THREE.Vector3()).y;
    const rootScaleY = vrm.scene.scale.y || 1;
    const hipsScale = Math.abs(vrmHipsY - vrmRootY) / (motionHipsHeight * rootScaleY);
    const isVrm0 = vrm.meta?.metaVersion === "0";

    for (const track of clip.tracks) {
      const [mixamoRigName, propertyName] = track.name.split(".");
      const vrmBoneName = this.boneMap[mixamoRigName];
      const vrmNode = vrmBoneName ? vrm.humanoid?.getNormalizedBoneNode(vrmBoneName) : null;
      const mixamoNode = asset.getObjectByName(mixamoRigName);
      if (!vrmNode || !mixamoNode) continue;

      mixamoNode.getWorldQuaternion(restRotInv).invert();
      mixamoNode.parent.getWorldQuaternion(parentRestRot);

      if (track instanceof THREE.QuaternionKeyframeTrack) {
        const vals = Array.from(track.values);
        for (let i = 0; i < vals.length; i += 4) {
          quat.fromArray(vals, i).premultiply(parentRestRot).multiply(restRotInv);
          if (isVrm0) { quat.x = -quat.x; quat.z = -quat.z; }
          quat.toArray(vals, i);
        }
        tracks.push(new THREE.QuaternionKeyframeTrack(`${vrmNode.name}.${propertyName}`, track.times, vals));
      } else if (track instanceof THREE.VectorKeyframeTrack && vrmBoneName === "hips") {
        const vals = track.values.map((v, i) => {
          if (i % 3 === 1) return v * hipsScale;
          return keepHorizontalRoot ? (isVrm0 ? -v : v) * hipsScale : 0;
        });
        tracks.push(new THREE.VectorKeyframeTrack(`${vrmNode.name}.${propertyName}`, track.times, vals));
      }
    }

    return new THREE.AnimationClip(clipName, clip.duration, tracks);
  }
}
