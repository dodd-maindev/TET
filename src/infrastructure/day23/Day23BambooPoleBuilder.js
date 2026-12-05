import * as THREE from "three";
import { CayNeuCrownDecorBuilder } from "./CayNeuCrownDecorBuilder.js";

/**
 * Builds the 5.0m segmented leafy bamboo pole + pickup ring and computes Dad's over-shoulder
 * head glance and pace-matched carry speed so Dad & bamboo stay facing forward naturally.
 */
export class Day23BambooPoleBuilder {
  /** Constructs and attaches the hidden 5.0m bamboo culm and golden pickup floor ring to scene. */
  static build(scene) {
    const pole = new THREE.Group();
    const green = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0xd9f99d });
    const culm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.076, 5.0, 10), green);
    culm.position.y = 2.5; culm.castShadow = true; pole.add(culm);
    for (let y = 0.7; y < 4.7; y += 0.72) {
      const nd = new THREE.Mesh(new THREE.TorusGeometry(0.068 - y * 0.004, 0.008, 6, 10), nodeMat);
      nd.rotation.x = Math.PI / 2; nd.position.y = y; pole.add(nd);
    }
    const crown = CayNeuCrownDecorBuilder.createNaturalLeafCrown();
    crown.position.y = 4.90; crown.scale.setScalar(0.85); pole.add(crown);
    const pickupRing = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 20),
      new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
    );
    pickupRing.rotation.x = -Math.PI / 2; pole.visible = false; pickupRing.visible = false;
    scene.add(pole, pickupRing);
    return { pole, pickupRing };
  }

  /** Computes Dad's 1:1 walk/sprint speed matched seamlessly to the player's velocity. */
  static computeWalkSpeed(dad, playerCtrl, playerPose, nextWp, maxDist) {
    if (!dad?.group || !playerPose || !nextWp) return 2.35;
    const dx = playerPose.x - dad.group.position.x, dz = playerPose.z - dad.group.position.z, dist = Math.hypot(dx, dz);
    const wx = nextWp[0] - dad.group.position.x, wz = nextWp[1] - dad.group.position.z, wLen = Math.hypot(wx, wz) || 1;
    const aheadProj = (dx * wx + dz * wz) / wLen, pSpd = playerCtrl?.velocity?.length?.() || 0;
    if (pSpd > 0.25) {
      const base = Math.max(2.15, Math.min(4.45, pSpd));
      if (aheadProj > 0.25 || dist < 1.85) return Math.min(4.7, base + 0.55);
      if (dist <= 2.55) return base;
      const u = Math.max(0, Math.min(1, (dist - 2.55) / (maxDist - 2.55)));
      return base - u * (base - 0.85);
    }
    if (dist <= 2.35) return 1.85;
    const u = Math.max(0, Math.min(1, (dist - 2.35) / (maxDist - 2.35)));
    return Math.max(0.55, 1.85 - u * 1.30);
  }

  /** Gently glances Dad's head over his open left shoulder without rotating torso or bamboo. */
  static applyHeadGlance(helper, dad, playerPose, dt, lookBack = false) {
    let targetY = 0;
    if (lookBack && playerPose && dad?.group) {
      const rel = Math.atan2(playerPose.x - dad.group.position.x, playerPose.z - dad.group.position.z) - dad.group.rotation.y;
      const norm = Math.atan2(Math.sin(rel), Math.cos(rel));
      targetY = Math.abs(norm) <= 0.95 ? norm : 0.92;
    }
    helper.headGlance += (targetY - helper.headGlance) * Math.min(1, dt * 7);
    if (dad?.limbs?.head) dad.limbs.head.rotation.y = helper.headGlance;
    const hBone = dad?.vrm?.humanoid?.getNormalizedBoneNode("head"), nBone = dad?.vrm?.humanoid?.getNormalizedBoneNode("neck");
    if (hBone) hBone.rotation.y = helper.headGlance * 0.65;
    if (nBone) nBone.rotation.y = helper.headGlance * 0.35;
  }
}
