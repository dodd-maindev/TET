import * as THREE from "three";

/**
 * Solves exact VRM arm/hand rotations in true world space so the right index fingertip touches the right earbud.
 */
export class EarphonePoseSolver {
  /** Optimizes normalized arm & wrist Euler angles against rendered raw-bone world positions. */
  static solve(vrm, earphones) {
    const b = vrm.humanoid;
    const upper = b?.getNormalizedBoneNode("rightUpperArm");
    const lower = b?.getNormalizedBoneNode("rightLowerArm");
    const hand = b?.getNormalizedBoneNode("rightHand");
    const rawUpper = b?.getRawBoneNode("rightUpperArm") || upper;
    const rawLower = b?.getRawBoneNode("rightLowerArm") || lower;
    const rawHand = b?.getRawBoneNode("rightHand") || hand;
    const rawTip = b?.getRawBoneNode("rightIndexDistal") || b?.getRawBoneNode("rightMiddleDistal") || rawHand;
    const headNode = b?.getNormalizedBoneNode("head");
    if (!upper || !lower || !hand || !headNode) {
      return { rU: [0.75, 0.55, 0.35], rL: [0.25, 2.2, 0.35], rH: [0.2, -0.4, -0.3] };
    }

    const sU = upper.rotation.clone(), sL = lower.rotation.clone(), sH = hand.rotation.clone();
    vrm.humanoid.update();
    vrm.scene.updateMatrixWorld(true);

    const shoulderW = rawUpper.getWorldPosition(new THREE.Vector3());
    const earA = earphones?.children?.[0]
      ? earphones.children[0].getWorldPosition(new THREE.Vector3())
      : new THREE.Vector3(-0.095, 0.06, 0.0).applyMatrix4(headNode.matrixWorld);
    const earB = earphones?.children?.[2]
      ? earphones.children[2].getWorldPosition(new THREE.Vector3())
      : new THREE.Vector3(0.095, 0.06, 0.0).applyMatrix4(headNode.matrixWorld);
    const earTarget = earA.distanceTo(shoulderW) < earB.distanceTo(shoulderW) ? earA : earB;

    const params = [0.6, 0.55, 0.42, 0.1, 2.1, 0.1, 0.0, 0.0, 0.0];
    const bounds = [
      [-1.5, 1.5], [-0.4, 1.5], [0.15, 1.15],
      [-1.5, 1.5], [0.3, 2.6], [-1.5, 1.5],
      [-1.0, 1.0], [-1.0, 1.0], [-1.0, 1.0],
    ];
    const tTip = new THREE.Vector3(), tElb = new THREE.Vector3(), tHnd = new THREE.Vector3();

    const evalCost = () => {
      upper.rotation.set(params[0], params[1], params[2]);
      lower.rotation.set(params[3], params[4], params[5]);
      hand.rotation.set(params[6], params[7], params[8]);
      vrm.humanoid.update();
      vrm.scene.updateMatrixWorld(true);
      rawTip.getWorldPosition(tTip);
      rawLower.getWorldPosition(tElb);
      rawHand.getWorldPosition(tHnd);
      const wallPen = tElb.x < 0.62 ? (0.62 - tElb.x) * 6.0 : 0;
      const headPen = tHnd.x > earTarget.x - 0.025 ? (tHnd.x - (earTarget.x - 0.025)) * 4.0 : 0;
      const wristHighPen = tHnd.y > earTarget.y - 0.02 ? (tHnd.y - (earTarget.y - 0.02)) * 2.5 : 0;
      return tTip.distanceTo(earTarget) + wallPen + headPen + wristHighPen;
    };

    let best = evalCost();
    for (const step of [0.5, 0.24, 0.1, 0.035]) {
      for (let pass = 0; pass < 5; pass += 1) {
        for (let i = 0; i < 9; i += 1) {
          const orig = params[i];
          for (const dir of [-1, 1]) {
            params[i] = Math.max(bounds[i][0], Math.min(bounds[i][1], orig + dir * step));
            const c = evalCost();
            if (c < best) { best = c; break; }
            params[i] = orig;
          }
        }
      }
    }

    upper.rotation.copy(sU); lower.rotation.copy(sL); hand.rotation.copy(sH);
    vrm.humanoid.update();
    vrm.scene.updateMatrixWorld(true);
    return {
      rU: [params[0], params[1], params[2]],
      rL: [params[3], params[4], params[5]],
      rH: [params[6], params[7], params[8]],
    };
  }
}
