import { VrmRitualPoseLibrary } from "../day23/VrmRitualPoseLibrary.js";

const FINGERS = ["Index", "Middle", "Ring", "Little"];
const mix = (a, b, t) => a + (b - a) * t;

/**
 * Calibrated VRM animations for sparkler waving, holding a firework box out, deep grounded
 * squatting (ngoi xom) to place & light the fuse, standing cleanly back up, and sky gazing.
 */
export class VrmFireworkPoseLibrary {
  /** Applies calibrated deep Vietnamese squat lowering hips while keeping feet planted at ground. */
  static applySquatBase(vrm, u, baseHipsY = 1.0226) {
    const b = (n, x, y, z) => vrm.humanoid.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    const hips = vrm.humanoid.getNormalizedBoneNode("hips");
    if (hips) { hips.position.y = baseHipsY - 0.43 * u; hips.rotation.set(0.14 * u, 0, 0); }
    b("leftUpperLeg", -1.52 * u, 0.16 * u, 0.12 * u); b("rightUpperLeg", -1.52 * u, -0.16 * u, -0.12 * u);
    b("leftLowerLeg", 2.08 * u, 0, 0); b("rightLowerLeg", 2.08 * u, 0, 0);
    b("leftFoot", -0.58 * u, 0, 0); b("rightFoot", -0.58 * u, 0, 0);
  }

  /** Restores standing hips height & leg angles so locomotion and admiration start upright. */
  static resetLegs(vrm, baseHipsY = 1.0226) { this.applySquatBase(vrm, 0, baseHipsY); }

  /** Holds & waves a sparkler gracefully in the right hand with pointer-reactive figure-8 motion. */
  static applySparklerWave(vrm, elapsed, pointerX = 0, pointerY = 0) {
    if (!vrm?.humanoid) return;
    VrmRitualPoseLibrary.clearShoulders(vrm);
    const b = (n, x, y, z) => vrm.humanoid.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    const swayY = Math.sin(elapsed * 2.1) * 0.24 + pointerX * 0.36, swayZ = Math.sin(elapsed * 4.2) * 0.14 + pointerY * 0.28;
    b("spine", 0.02, -0.08 + swayY * 0.2, 0); b("chest", 0.02, -0.06, 0);
    b("neck", -0.04, 0, 0); b("head", 0.04 - pointerY * 0.14, -0.18 + pointerX * 0.22, 0);
    b("rightUpperArm", -0.25 - swayZ * 0.3, 0.90 + swayY * 0.45, 0.25 + swayZ);
    b("rightLowerArm", -0.07, 0.84 + swayY * 0.3, -0.01); b("rightHand", -0.13 + swayZ * 0.35, 0.06 + swayY * 0.25, -0.61);
    b("leftUpperArm", 0.04, -0.16, -1.30); b("leftLowerArm", 0, -0.22, 0); b("leftHand", 0, 0, 0);
    for (const f of FINGERS) {
      b(`right${f}Proximal`, 0, 0, 1.05); b(`right${f}Intermediate`, 0, 0, 0.95);
      b(`left${f}Proximal`, 0, 0, -0.14); b(`left${f}Intermediate`, 0, 0, -0.10);
    }
    vrm.expressionManager?.setValue("happy", 0.72);
  }

  /** Stands upright taking the firework launcher out in front of chest with both hands. */
  static applyTakeOutBox(vrm, progress = 1, baseHipsY = 1.0226) {
    if (!vrm?.humanoid) return;
    this.resetLegs(vrm, baseHipsY);
    VrmRitualPoseLibrary.applyCarpCarry(vrm, 0.15, Math.max(0, Math.min(1, progress)));
    vrm.humanoid.getNormalizedBoneNode("head")?.rotation.set(0.18 * progress, 0, 0);
  }

  /** Deeply squats down while lowering the firework box smoothly with both hands onto the ground. */
  static applyCrouchPlace(vrm, progress = 1, baseHipsY = 1.0226) {
    if (!vrm?.humanoid) return;
    const u = Math.max(0, Math.min(1, progress)), b = (n, x, y, z) => vrm.humanoid.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    VrmRitualPoseLibrary.applyCarpCarry(vrm, 0.20 + 0.65 * u, 1);
    this.applySquatBase(vrm, u, baseHipsY);
    b("spine", 0.18 * u, 0, 0); b("chest", 0.12 * u, 0, 0); b("head", 0.24 * u, 0, 0);
  }

  /** Squats low on heels while reaching right hand with lighter directly onto the green fuse. */
  static applyIgniteFuse(vrm, squatU = 1, reachU = 1, baseHipsY = 1.0226) {
    if (!vrm?.humanoid) return;
    VrmRitualPoseLibrary.clearShoulders(vrm);
    const su = Math.max(0, Math.min(1, squatU)), ru = Math.max(0, Math.min(1, reachU));
    const b = (n, x, y, z) => vrm.humanoid.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    this.applySquatBase(vrm, su, baseHipsY);
    b("spine", 0.24 * su, -0.08 * su, 0); b("chest", 0.16 * su, -0.05 * su, 0);
    b("neck", 0.08 * su, 0, 0); b("head", 0.22 * su, -0.05 * su, 0);
    b("rightUpperArm", mix(0.03, -0.25, ru), mix(0.22, 1.38, ru), mix(1.26, 0.78, ru));
    b("rightLowerArm", mix(0, 0.12, ru), mix(0.24, 0.24, ru), 0);
    b("rightHand", mix(0, -0.45, ru), mix(0, 0.05, ru), 0);
    b("leftUpperArm", 0.05, mix(-0.18, -0.52, su), mix(-1.26, -1.05, su));
    b("leftLowerArm", 0, mix(-0.24, -0.68, su), 0); b("leftHand", 0, 0, 0);
    for (const f of FINGERS) { b(`right${f}Proximal`, 0, 0, 0.95 * ru); b(`right${f}Intermediate`, 0, 0, 0.85 * ru); }
  }

  /** Stands upright cleanly and tilts head/gaze upward to watch aerial firework bursts. */
  static applyAdmireSky(vrm, elapsed, skyPitch = 0.40, cheer = 0, baseHipsY = 1.0226) {
    if (!vrm?.humanoid) return;
    VrmRitualPoseLibrary.clearShoulders(vrm); this.resetLegs(vrm, baseHipsY);
    const b = (n, x, y, z) => vrm.humanoid.getNormalizedBoneNode(n)?.rotation.set(x, y, z), sway = Math.sin(elapsed * 1.1) * 0.035;
    b("spine", -0.04, sway, 0); b("chest", -0.04, sway * 0.5, 0);
    b("neck", -skyPitch * 0.38, 0, 0); b("head", -skyPitch * 0.62 + sway * 0.5, sway * 0.8, 0);
    if (cheer > 0.05) {
      const wave = Math.sin(elapsed * 6.5) * 0.14 * cheer;
      b("rightUpperArm", -0.25, 0.90, 0.35 + wave); b("rightLowerArm", -0.07, 0.78, 0);
    } else { b("rightUpperArm", 0.03, 0.18, 1.32); b("rightLowerArm", 0, 0.24, 0); b("rightHand", 0, 0, 0); }
    b("leftUpperArm", 0.03, -0.18, -1.32); b("leftLowerArm", 0, -0.24, 0); b("leftHand", 0, 0, 0);
    for (const f of FINGERS) { b(`right${f}Proximal`, 0, 0, 0.12); b(`left${f}Proximal`, 0, 0, -0.12); }
    vrm.expressionManager?.setValue("happy", 0.58 + 0.32 * cheer);
  }
}
