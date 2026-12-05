import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";

const smooth = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * c * (c * (c * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
export const LAP_L_UPPER = [0.18, -0.34, -1.22], LAP_R_UPPER = [0.18, 0.34, 1.22], LAP_LOWER = 0.56;

/**
 * Animates the 1.62s overhead circular-arc bamboo-net scoop centered on the player's bow seat:
 * reach down into water -> sweep up in a circular arc overhead -> drop behind into the basket.
 */
export class RiverBoatNetScoopAnimator {
  /** Computes default bow resting net position & forward aim matching seated lap pose. */
  static getRestNet(boat) {
    const sy = Math.sin(boat.rotation.y), cy = Math.cos(boat.rotation.y);
    return {
      hand: new THREE.Vector3(boat.position.x + 0.18 * cy + 1.38 * sy, boat.position.y + 0.79, boat.position.z - 0.18 * sy + 1.38 * cy),
      aim: new THREE.Vector3(boat.position.x - 0.20 * cy + 1.78 * sy, boat.position.y + 0.71, boat.position.z + 0.20 * sy + 1.78 * cy),
    };
  }

  /** Drives reach -> circular overhead arc centered on seat -> drop in basket -> return to lap. */
  static updateScoop(act, dt) {
    const sc = act.scoop; if (!sc) return;
    sc.t += dt; const t = sc.t, boat = act.boat, sy = Math.sin(boat.rotation.y), cy = Math.cos(boat.rotation.y);
    const vrm = act.playerCtrl.vrm, b = (n, x, y, z) => vrm?.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    const rest = this.getRestNet(boat), basketPos = act._basketWorld || (act._basketWorld = new THREE.Vector3());
    if (boat?.userData?.trashBasket?.group) { boat.userData.trashBasket.group.getWorldPosition(basketPos); basketPos.y += 0.22; }
    const netAim = act._netAim || (act._netAim = new THREE.Vector3()), handPivot = act._handTmp || (act._handTmp = new THREE.Vector3());
    handPivot.copy(rest.hand);

    b("leftUpperArm", ...LAP_L_UPPER); b("rightUpperArm", ...LAP_R_UPPER); b("leftLowerArm", 0, -LAP_LOWER, 0); b("rightLowerArm", 0, LAP_LOWER, 0);
    if (t < 0.42) {
      const u = smooth(t / 0.42);
      b("spine", 0.20 + 0.26 * u, 0, -sc.side * 0.22 * u); b("chest", 0.12 + 0.12 * u, 0, 0); b("head", 0.04 + 0.20 * u, -sc.side * 0.35 * u, 0);
      this.poseArm(b, sc.side, lerp(0.18, 0.28, u), lerp(0.34, 1.18, u), lerp(1.22, 0.52, u), lerp(LAP_LOWER, 0.20, u));
      netAim.lerpVectors(rest.aim, sc.startPos, u);
      handPivot.lerp(new THREE.Vector3(boat.position.x + sc.side * 0.26 * cy + 1.48 * sy, boat.position.y + 0.83, boat.position.z - sc.side * 0.26 * sy + 1.48 * cy), u);
    } else if (t < 1.24) {
      // Pure overhead circular arc centered over bow seat (z=+1.32) sweeping backward into basket
      const th = smooth((t - 0.42) / 0.82) * Math.PI, uXZ = (1 - Math.cos(th)) * 0.5, arcY = Math.sin(th);
      netAim.set(
        lerp(sc.startPos.x, basketPos.x, uXZ) - sc.side * 0.24 * cy * arcY,
        lerp(0.18, basketPos.y + 0.10, uXZ) + arcY * 1.28,
        lerp(sc.startPos.z, basketPos.z, uXZ) + sc.side * 0.24 * sy * arcY
      );
      handPivot.set(boat.position.x + sc.side * 0.24 * cy + (1.46 - 0.24 * uXZ) * sy, boat.position.y + 0.85 + arcY * 0.36, boat.position.z - sc.side * 0.24 * sy + (1.46 - 0.24 * uXZ) * cy);
      sc.lt.position.copy(netAim);
      b("spine", 0.20 + 0.26 * (1 - uXZ) - 0.18 * arcY, 0, -sc.side * 0.22 * (1 - uXZ)); b("chest", 0.12 - 0.16 * arcY, 0, 0);
      b("head", 0.04 - 0.28 * arcY, -sc.side * 0.35 * (1 - uXZ), 0);
      this.poseArm(b, sc.side, lerp(0.28, -0.45, arcY) - 0.32 * uXZ, lerp(1.18, 0.55, uXZ), lerp(0.52, 0.10, arcY) + 0.95 * uXZ, lerp(0.20, 0.35, uXZ));
    } else {
      if (!sc.dropped) { sc.dropped = true; sc.lt.userData.cleaned = true; sc.lt.visible = false; act.playSplash(); day23State.litterCleaned = act.litter.filter((l) => l.userData.cleaned).length; (boat.userData.trashBasket?.slots || []).forEach((s, i) => { s.visible = i < day23State.litterCleaned; }); }
      const r = smooth((t - 1.24) / 0.38);
      netAim.lerpVectors(basketPos, rest.aim, r);
      handPivot.lerpVectors(new THREE.Vector3(boat.position.x + sc.side * 0.24 * cy + 1.22 * sy, boat.position.y + 0.85, boat.position.z - sc.side * 0.24 * sy + 1.22 * cy), rest.hand, r);
      b("spine", 0.20, 0, 0); b("chest", 0.12, 0, 0); b("head", 0.04, 0, 0);
      this.poseArm(b, sc.side, lerp(-0.32, 0.18, r), lerp(0.55, 0.34, r), lerp(1.05, 1.22, r), lerp(0.35, LAP_LOWER, r));
    }

    if (act.scoopNet) { act.scoopNet.visible = true; act.scoopNet.position.copy(handPivot); act.scoopNet.lookAt(netAim); }
    if (act.splashRing) { const sp = t >= 0.36 && t <= 0.88 ? (t - 0.36) / 0.52 : -1; act.splashRing.visible = sp >= 0; if (sp >= 0) { act.splashRing.position.set(sc.startPos.x, 0.22, sc.startPos.z); act.splashRing.scale.setScalar(1 + sp * 2.2); act.splashRing.material.opacity = 0.78 * (1 - sp); } }
    if (t < 1.62) return;
    if (act.splashRing) act.splashRing.visible = false;
    act.scoop = null; b("spine", 0.20, 0, 0); b("chest", 0.12, 0, 0); b("head", 0.04, 0, 0);
    b("leftUpperArm", ...LAP_L_UPPER); b("rightUpperArm", ...LAP_R_UPPER); b("leftLowerArm", 0, -LAP_LOWER, 0); b("rightLowerArm", 0, LAP_LOWER, 0);
    if (day23State.litterCleaned >= (act.litter.length || 6) && act.dockRing) act.dockRing.visible = true;
    act.refreshHud();
  }

  /** Helper setting symmetric VRM upper/lower arm pose for left or right scooping side. */
  static poseArm(b, side, ux, uy, uz, lz) {
    if (side >= 0) { b("rightUpperArm", ux, uy, uz); b("rightLowerArm", 0, lz, 0); }
    else { b("leftUpperArm", ux, -uy, -uz); b("leftLowerArm", 0, -lz, 0); }
  }
}
