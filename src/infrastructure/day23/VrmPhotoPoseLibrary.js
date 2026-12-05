const RESET_BONES = [
  "spine", "head", "leftUpperArm", "leftLowerArm", "leftHand",
  "rightUpperArm", "rightLowerArm", "rightHand", "rightThumbProximal",
  "rightIndexProximal", "rightMiddleProximal", "rightRingProximal",
  "rightRingIntermediate", "rightLittleProximal", "rightLittleIntermediate",
];

const POSES = [
  {
    id: "wave_right", vi: "Vẫy tay thật tươi nào!", en: "Wave cheerfully & smile!",
    apply: (b, t) => {
      b("rightUpperArm", 0.14, 0.58, -0.35 + Math.sin(t * 5.5) * 0.10); b("rightLowerArm", 0.10, 0.95, -0.95);
      b("leftUpperArm", 0.04, -0.10, -1.24); b("leftLowerArm", 0, -0.22, 0); b("head", 0.04, 0, -0.06);
    },
  },
  {
    id: "peace_sign", vi: "Giơ tay chữ V thật đáng yêu nào!", en: "Flash a cheerful Peace sign!",
    apply: (b) => {
      b("rightUpperArm", 0.12, 0.68, 0.12); b("rightLowerArm", 0.18, 1.55, -0.58); b("rightHand", 0, 0.25, -0.15);
      b("rightThumbProximal", 0, 0.45, 0.65); b("rightIndexProximal", 0, 0.16, 0); b("rightMiddleProximal", 0, -0.16, 0);
      b("rightRingProximal", 0, 0, 1.25); b("rightRingIntermediate", 0, 0, 1.1); b("rightLittleProximal", 0, 0, 1.25); b("rightLittleIntermediate", 0, 0, 1.1);
      b("leftUpperArm", 0.06, -0.08, -1.16); b("leftLowerArm", 0.05, -0.55, 0); b("head", -0.04, 0.08, 0.10);
    },
  },
  {
    id: "double_cheer", vi: "Giơ cả hai tay reo mừng đón Tết nào!", en: "Raise both arms for Tet cheer!",
    apply: (b, t) => {
      const s = Math.sin(t * 5.0) * 0.07;
      b("rightUpperArm", 0.12, 0.55, -0.68 + s); b("rightLowerArm", 0.12, 0.85, -0.78);
      b("leftUpperArm", 0.12, -0.55, 0.68 - s); b("leftLowerArm", 0.12, -0.85, 0.78); b("head", -0.05, 0, 0);
    },
  },
  {
    id: "tet_greeting", vi: "Chắp tay chúc Tết thật trang nhã nào!", en: "Clasp hands for a warm Tet greeting!",
    apply: (b) => {
      b("rightUpperArm", 0.10, 0.76, 0.86); b("rightLowerArm", 0.12, 1.38, -0.12); b("rightHand", 0, 0.2, 0);
      b("leftUpperArm", 0.10, -0.76, -0.86); b("leftLowerArm", 0.12, -1.38, 0.12); b("leftHand", 0, -0.2, 0); b("spine", 0.05, 0, 0); b("head", 0.06, 0, 0);
    },
  },
  {
    id: "hands_on_hips", vi: "Chống nạnh tự tin đón Xuân nào!", en: "Confident hands-on-hips Tet pose!",
    apply: (b) => {
      b("rightUpperArm", 0.04, -0.10, 0.92); b("rightLowerArm", 0.08, 1.45, 0.35);
      b("leftUpperArm", 0.04, 0.10, -0.92); b("leftLowerArm", 0.08, -1.45, -0.35); b("spine", -0.03, 0, 0); b("head", -0.02, 0.08, 0.05);
    },
  },
];

/**
 * Provides 5 distinct compact VRM portrait poses picked from a non-repeating random deck.
 */
export class VrmPhotoPoseLibrary {
  static _bag = [];
  static _lastId = null;

  /** Exposes all 5 curated VRM photo poses for verification and inspection. */
  static get POSES() { return POSES; }

  /** Picks the next random photo pose without repeating back-to-back across the 5-pose cycle. */
  static pickNextPose() {
    if (this._bag.length === 0) {
      this._bag = [...POSES];
      for (let i = this._bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this._bag[i], this._bag[j]] = [this._bag[j], this._bag[i]];
      }
      if (this._lastId && this._bag[this._bag.length - 1].id === this._lastId) {
        [this._bag[0], this._bag[this._bag.length - 1]] = [this._bag[this._bag.length - 1], this._bag[0]];
      }
    }
    const chosen = this._bag.pop();
    this._lastId = chosen.id;
    return chosen;
  }

  /** Applies the selected photo pose cleanly to VRM normalized bones and happy expression. */
  static applyPose(vrm, pose, t = 0) {
    if (!vrm) return;
    this.resetBonesOnly(vrm);
    const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    (pose || POSES[0]).apply(b, t);
    vrm.expressionManager?.setValue("happy", 0.95);
    vrm.expressionManager?.setValue("blink", 0);
  }

  /** Resets all poseable upper-body & finger bones to neutral without altering happy expression. */
  static resetBonesOnly(vrm) {
    const hum = vrm?.humanoid;
    if (!hum) return;
    for (const n of RESET_BONES) hum.getNormalizedBoneNode(n)?.rotation.set(0, 0, 0);
  }

  /** Resets all posed bones and restores neutral facial expression after a photo session. */
  static resetPose(vrm) {
    if (!vrm) return;
    this.resetBonesOnly(vrm);
    vrm.expressionManager?.setValue("happy", 0);
  }
}
