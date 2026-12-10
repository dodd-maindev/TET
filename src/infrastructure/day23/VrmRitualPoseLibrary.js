const FINGERS = ["Index", "Middle", "Ring", "Little"];
const mix = (a, b, t) => a + (b - a) * t;
const POSES = {
  PRAYER_BOW: { u: [-0.43, -0.45, -1.21], l: [0.41, -1.68, 0], h: [0.57, -0.88, 1.0] },
  TRAY_CARRY: { u: [-0.06, -0.83, -1.0], l: [-0.47, -0.45, 0], h: [-0.26, -0.33, 0.03] },
  TRAY_LIFT: { u: [-0.36, -0.82, -0.5], l: [-0.45, -0.91, 0], h: [0.56, 0.15, -0.29] },
  CARP_CARRY: { u: [0, -1.06, -1.0], l: [-0.37, -0.71, 0], h: [0.4, -0.09, 0.4] },
  CARP_REACH: { u: [-0.34, -0.99, -0.72], l: [-0.13, -0.91, 0], h: [0.22, 0.25, 0.14] },
  CARP_RELEASE: { u: [-0.35, -0.7, -1.03], l: [0.24, -0.6, 0.03], h: [0.24, -0.06, 0.34] },
  PHOTO_HOLD: { u: [-0.32, -0.32, -1.35], l: [0, -1.2, 0], h: [0.5, -0.6, 0.6] },
  PHOTO_PLACE: { u: [-0.35, -1.44, -0.66], l: [0.03, -0.21, 0], h: [-0.73, -0.59, 0.48] },
  SEATED_LAP: { u: [0, -0.9, -1.04], l: [0.08, -0.56, 0.01], h: [-0.5, -0.6, 0.17] },
  LAMP_REACH_LEFT: { u: [-0.46, -1.55, -0.65], l: [-0.45, -0.45, 0], h: [0.45, -0.05, 0.1] },
};

/**
 * Real-VRM-calibrated pose library for Day 23 rituals and bedtime sequences.
 * Clears Mixamo shoulder/upperChest offsets and guarantees zero crossed arms or T-poses.
 */
export class VrmRitualPoseLibrary {
  /** Exposes the calibrated pose specification table for automated rig verification. */
  static get POSES() { return POSES; }
  /** Resets upperChest and collar shoulders so prior Mixamo clips never pull arms inward. */
  static clearShoulders(vrm) {
    for (const n of ["upperChest", "leftShoulder", "rightShoulder"]) vrm?.humanoid?.getNormalizedBoneNode(n)?.rotation.set(0, 0, 0);
  }
  /** Blends two left-arm pose specs [u, l, h] and mirrors left-right symmetrically onto VRM arms. */
  static applySymmetricBlend(vrm, specA, specB = specA, t = 0) {
    const u = Math.max(0, Math.min(1, t));
    for (const [lName, rName, key] of [["leftUpperArm", "rightUpperArm", "u"], ["leftLowerArm", "rightLowerArm", "l"], ["leftHand", "rightHand", "h"]]) {
      const a = specA[key], b = specB[key], rx = mix(a[0], b[0], u), ry = mix(a[1], b[1], u), rz = mix(a[2], b[2], u);
      vrm?.humanoid?.getNormalizedBoneNode(lName)?.rotation.set(rx, ry, rz);
      vrm?.humanoid?.getNormalizedBoneNode(rName)?.rotation.set(rx, -ry, -rz);
    }
  }
  /** Gently curls or straightens all four finger groups symmetrically on both hands. */
  static applyFingerCurl(vrm, amount = 0.5) {
    const c = Math.max(0, Math.min(1, amount)), bn = (n, z) => vrm?.humanoid?.getNormalizedBoneNode(n)?.rotation.set(0, 0, z);
    for (const f of FINGERS) { bn(`right${f}Proximal`, 0.9 * c); bn(`right${f}Intermediate`, 0.78 * c); bn(`left${f}Proximal`, -0.9 * c); bn(`left${f}Intermediate`, -0.78 * c); }
  }
  /** Applies Vietnamese upright-palm prayer bow (chap tay vai) with 0 arm crossing. */
  static applyPrayerBow(vrm, bowFactor = 1, blend = 1) {
    this.clearShoulders(vrm); const b = (n, x, y, z) => vrm?.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    b("spine", 0.22 * bowFactor, 0, 0); b("chest", 0.14 * bowFactor, 0, 0); b("neck", 0, 0, 0); b("head", 0.18 * bowFactor, 0, 0);
    this.applySymmetricBlend(vrm, POSES.SEATED_LAP, POSES.PRAYER_BOW, blend); this.applyFingerCurl(vrm, 0.06);
  }
  /** Applies wide two-handed lacquer offering tray grip (0 = carry, 1 = high altar lift). */
  static applyTrayCarry(vrm, liftWeight = 0) {
    this.clearShoulders(vrm); const w = Math.max(0, Math.min(1, liftWeight));
    vrm?.humanoid?.getNormalizedBoneNode("spine")?.rotation.set(0.03 + 0.08 * w, 0, 0);
    vrm?.humanoid?.getNormalizedBoneNode("chest")?.rotation.set(0.02 * w, 0, 0);
    this.applySymmetricBlend(vrm, POSES.TRAY_CARRY, POSES.TRAY_LIFT, w); this.applyFingerCurl(vrm, 0.32);
  }
  /** Blends two-handed carp basin carry (reachWeight 0=carry, 1=altar reach) via seated/neutral entry. */
  static applyCarpCarry(vrm, reachWeight = 0, enterBlend = 1) {
    this.clearShoulders(vrm); const rw = Math.max(0, Math.min(1, reachWeight)), eb = Math.max(0, Math.min(1, enterBlend));
    vrm?.humanoid?.getNormalizedBoneNode("spine")?.rotation.set(0.02 + 0.12 * rw * eb, 0, 0);
    const tgt = {
      u: POSES.CARP_CARRY.u.map((v, i) => mix(v, POSES.CARP_REACH.u[i], rw)),
      l: POSES.CARP_CARRY.l.map((v, i) => mix(v, POSES.CARP_REACH.l[i], rw)),
      h: POSES.CARP_CARRY.h.map((v, i) => mix(v, POSES.CARP_REACH.h[i], rw)),
    };
    this.applySymmetricBlend(vrm, POSES.SEATED_LAP, tgt, eb); this.applyFingerCurl(vrm, 0.52 * eb);
  }
  /** Applies wide two-handed carp basin tilt on the River Dock without crossing either arm. */
  static applyCarpReleaseTilt(vrm, tilt = 0) {
    this.clearShoulders(vrm); const t = Math.max(0, Math.min(1, tilt)), b = (n, x, y, z) => vrm?.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    b("spine", 0.16 + t * 0.16, 0, 0); b("chest", 0.08, 0, 0); b("head", 0.20, 0, 0);
    this.applySymmetricBlend(vrm, POSES.CARP_RELEASE, POSES.CARP_RELEASE, 0);
    const g = (n) => vrm?.humanoid?.getNormalizedBoneNode(n)?.rotation;
    if (g("leftUpperArm")) g("leftUpperArm").z += 0.28 * t; if (g("leftLowerArm")) g("leftLowerArm").y += 0.12 * t;
    if (g("rightUpperArm")) { g("rightUpperArm").z += 0.16 * t; g("rightUpperArm").y += 0.16 * t; }
    if (g("rightLowerArm")) g("rightLowerArm").y -= 0.14 * t;
    this.applyFingerCurl(vrm, 0.48);
  }
  /** Applies calm seated bedtime poses (photo cradle, gentle placement, relaxed lap, or lamp reach). */
  static applySeatedBedtimePose(vrm, fromKey, toKey, blend = 1, opts = {}) {
    this.clearShoulders(vrm); const lean = opts.lean || 0, ty = opts.torsoYaw || 0, b = (n, x, y, z) => vrm?.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    b("spine", 0.18 + lean, ty, 0); b("chest", 0.10 + lean * 0.5, ty * 0.5, 0); b("neck", 0, 0, 0); b("head", opts.headPitch ?? 0.16, opts.headYaw ?? 0, 0);
    if (toKey === "LAMP_REACH") {
      this.applySymmetricBlend(vrm, POSES.SEATED_LAP, POSES.SEATED_LAP, 0);
      const u = Math.max(0, Math.min(1, blend)), A = POSES.SEATED_LAP, B = POSES.LAMP_REACH_LEFT;
      b("leftUpperArm", mix(A.u[0], B.u[0], u), mix(A.u[1], B.u[1], u), mix(A.u[2], B.u[2], u));
      b("leftLowerArm", mix(A.l[0], B.l[0], u), mix(A.l[1], B.l[1], u), mix(A.l[2], B.l[2], u));
      b("leftHand", mix(A.h[0], B.h[0], u), mix(A.h[1], B.h[1], u), mix(A.h[2], B.h[2], u));
      this.applyFingerCurl(vrm, 0.18); return;
    }
    this.applySymmetricBlend(vrm, POSES[fromKey] || POSES.SEATED_LAP, POSES[toKey] || POSES.SEATED_LAP, blend);
    this.applyFingerCurl(vrm, toKey === "SEATED_LAP" ? 0.14 : 0.36);
  }
}
