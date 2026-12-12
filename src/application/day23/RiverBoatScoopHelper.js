import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { RiverBoatNetScoopAnimator, LAP_L_UPPER, LAP_R_UPPER, LAP_LOWER } from "./RiverBoatNetScoopAnimator.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const UP_QUAT = new THREE.Quaternion(), UP_EULER = new THREE.Euler();

/**
 * Coordinates standing stern rowing by Bac Lai Do while the player sits upright on the bow bench
 * (Sitting.fbx) holding the bamboo scoop net and dispatches fluid net-scooping on click.
 */
export class RiverBoatScoopHelper {
  /** Smooths boarding, rowing & disembarking camera without lookAt snapping or origin jumps. */
  static dampBoatCam(act, camera, gx, gy, gz, lx, ly, lz, dt, rate = 4.5) {
    const k = 1 - Math.exp(-rate * Math.min(0.05, dt));
    (act._camGoal ||= new THREE.Vector3()).set(gx, gy, gz); (act._camLookGoal ||= new THREE.Vector3()).set(lx, ly, lz);
    if (!act._camInit) { act._camLook = act._camLookGoal.clone(); act._camInit = true; }
    camera.position.lerp(act._camGoal, k); act._camLook.lerp(act._camLookGoal, k); camera.lookAt(act._camLook);
  }
  /** Updates Boatman standing stern rowing, player bow Sitting.fbx, and lap-resting net pose. */
  static seatBoatmanAndPlayer(act, dt, speed) {
    const boat = act.boat, sy = Math.sin(boat.rotation.y), cy = Math.cos(boat.rotation.y), man = act.boatmanNpc;
    const amp = Math.abs(speed) > 0.25 ? 1.0 : 0.25, sweep = Math.sin(act.oarT) * amp, dip = Math.cos(act.oarT) * amp;
    if (boat.userData.oarPivot) boat.userData.oarPivot.rotation.set(0, sweep * 0.42, dip * 0.16);
    if (man) {
      man.standFromTable(); man.onBoat = true; man.boatWalkPhase = "on_boat"; man.setSpecialHint(false);
      if (man.nameplate) man.nameplate.visible = false; if (man.speechBubble) man.speechBubble.visible = false; if (man.limbs?.prop) man.limbs.prop.visible = false;
      man.group.position.set(boat.position.x + 0.06 * cy - 1.52 * sy, boat.position.y + 0.14, boat.position.z - 0.06 * sy - 1.52 * cy);
      man.group.rotation.y = boat.rotation.y - 0.35;
      const lm = man.limbs;
      if (lm) {
        lm.leftLeg?.rotation.set(-0.16, 0, 0); lm.rightLeg?.rotation.set(0.22, 0, 0);
        lm.leftKnee?.rotation.set(0.18, 0, 0); lm.rightKnee?.rotation.set(0.16, 0, 0);
        man.stylizedRoot.rotation.set(0.10 + sweep * 0.16, -sweep * 0.08, 0);
        lm.leftArm?.rotation.set(-0.92 + sweep * 0.36, 0, -0.20 + dip * 0.08); lm.rightArm?.rotation.set(-0.98 + sweep * 0.36, 0, 0.26 - dip * 0.08);
        lm.head?.rotation.set(0.06 + sweep * 0.10, 0.18, 0);
      }
    }
    const vrm = act.playerCtrl.vrm, anim = act.playerCtrl.animState; if (!vrm) return;
    vrm.scene.position.set(boat.position.x + sy * 1.73, boat.position.y + 0.09, boat.position.z + cy * 1.73);
    vrm.scene.rotation.set(0, boat.rotation.y, 0); anim?.mixer?.update(dt);
    const sitT = anim?.actions?.get("Sit")?.time || 0, w = Math.min(1, Math.max(0, (sitT - 1.65) / 0.8));
    if (w > 0 && !act.scoop) {
      const b = (n, x, y, z) => { const nd = vrm.humanoid?.getNormalizedBoneNode(n); if (nd?.quaternion) nd.quaternion.slerp(UP_QUAT.setFromEuler(UP_EULER.set(x, y, z)), w); };
      b("spine", 0.20, 0, 0); b("chest", 0.12, 0, 0); b("neck", 0, 0, 0); b("head", 0.04, 0, 0);
      b("leftUpperArm", ...LAP_L_UPPER); b("rightUpperArm", ...LAP_R_UPPER); b("leftLowerArm", 0, -LAP_LOWER, 0); b("rightLowerArm", 0, LAP_LOWER, 0);
      if (act.scoopNet) { const rest = RiverBoatNetScoopAnimator.getRestNet(boat); act.scoopNet.visible = true; act.scoopNet.position.copy(rest.hand); act.scoopNet.lookAt(rest.aim); }
    }
  }

  /** Raycasts click onto floating litter (with 75px screen-space fallback near the bow). */
  static tryStartScoop(act, event, camera) {
    if (!act.isActive || act.phase !== "rowing" || act.scoop || !camera || !act.litter?.length) return false;
    const rc = act.raycaster || (act.raycaster = new THREE.Raycaster()), mv = act.mouse || (act.mouse = new THREE.Vector2());
    mv.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1); rc.setFromCamera(mv, camera);
    const active = act.litter.filter((l) => !l.userData.cleaned && l.visible), hits = rc.intersectObjects(active, true);
    let obj = hits[0]?.object; while (obj && obj.userData?.idx == null) obj = obj.parent;
    let lt = active.find((x) => x === obj || x.userData.idx === obj?.userData?.idx);
    const bowX = act.boat.position.x + Math.sin(act.boat.rotation.y) * 1.4, bowZ = act.boat.position.z + Math.cos(act.boat.rotation.y) * 1.4;
    if (!lt) {
      let bestPx = 75; const proj = new THREE.Vector3();
      for (const c of active) { if (Math.hypot(c.position.x - bowX, c.position.z - bowZ) > 6.5) continue; proj.copy(c.position).project(camera); const d = Math.hypot((proj.x - mv.x) * window.innerWidth * 0.5, (proj.y - mv.y) * window.innerHeight * 0.5); if (d < bestPx) { bestPx = d; lt = c; } }
    }
    if (!lt) return false;
    if (Math.hypot(lt.position.x - bowX, lt.position.z - bowZ) > 6.5) { act.hud?.show(i18n.pick("🚣 Chèo thuyền lại gần chút nữa rồi click chuột vào món rác này để vớt nhé!", "🚣 Row a little closer, then click that litter to scoop it up!"), Math.round((day23State.litterCleaned / 6) * 100)); return false; }
    const localX = Math.cos(act.boat.rotation.y) * (lt.position.x - act.boat.position.x) - Math.sin(act.boat.rotation.y) * (lt.position.z - act.boat.position.z);
    act.scoop = { lt, t: 0, startPos: lt.position.clone(), side: localX >= 0 ? -1 : 1 }; return true;
  }

  /** Delegates fluid 1.55s 4-phase scooping animation to RiverBoatNetScoopAnimator. */
  static updateScoop(act, dt) { RiverBoatNetScoopAnimator.updateScoop(act, dt); }

  /** Restores Bac Lai Do cleanly onto his pier position with broom & nameplate visible. */
  static restoreBoatman(act) {
    const man = act.boatmanNpc; if (!man) return;
    man.onBoat = false; man.boatWalkPhase = null; man.standFromTable(); man.stylizedRoot?.rotation.set(0, 0, 0);
    man.group.position.set(41.9, 0.56, 51.2); man.group.rotation.y = 0.8;
    if (man.nameplate) man.nameplate.visible = true; man.state = "busy"; man.currentChoreAnim = "sweep"; man.setChoreProp("broom");
    if (man.limbs?.prop) man.limbs.prop.visible = true;
  }
}
