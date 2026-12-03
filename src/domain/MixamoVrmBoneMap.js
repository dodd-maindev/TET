/**
 * Maps standard Mixamo skeleton bone names to VRM humanoid bone names.
 */
export class MixamoVrmBoneMap {
  /**
   * Returns the complete Mixamo-to-VRM bone name lookup dictionary.
   * @returns {Record<string, string>}
   */
  static getMap() {
    return {
      mixamorigHips: "hips",
      mixamorigSpine: "spine",
      mixamorigSpine1: "chest",
      mixamorigSpine2: "upperChest",
      mixamorigNeck: "neck",
      mixamorigHead: "head",
      mixamorigLeftShoulder: "leftShoulder",
      mixamorigLeftArm: "leftUpperArm",
      mixamorigLeftForeArm: "leftLowerArm",
      mixamorigLeftHand: "leftHand",
      mixamorigRightShoulder: "rightShoulder",
      mixamorigRightArm: "rightUpperArm",
      mixamorigRightForeArm: "rightLowerArm",
      mixamorigRightHand: "rightHand",
      mixamorigLeftUpLeg: "leftUpperLeg",
      mixamorigLeftLeg: "leftLowerLeg",
      mixamorigLeftFoot: "leftFoot",
      mixamorigLeftToeBase: "leftToes",
      mixamorigRightUpLeg: "rightUpperLeg",
      mixamorigRightLeg: "rightLowerLeg",
      mixamorigRightFoot: "rightFoot",
      mixamorigRightToeBase: "rightToes",
    };
  }
}
