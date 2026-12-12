import * as THREE from "three";
import { NpcObstacleAvoidanceHelper } from "../npc/NpcObstacleAvoidanceHelper.js";
import { RiverBoatScoopHelper } from "./RiverBoatScoopHelper.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
const smooth = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * c * (c * (c * 6 - 15) + 10); };
const boatPt = (b, lx, ly, lz) => { const sy = Math.sin(b.rotation.y), cy = Math.cos(b.rotation.y); return new THREE.Vector3(b.position.x + lx * cy + lz * sy, b.position.y + ly, b.position.z - lx * sy + lz * cy); };

/** Drives natural pier-to-floorboard walk-on/walk-off transitions without sinking or teleporting. */
export class RiverBoatBoardingHelper {
  /** Sends Bac Lai Do walking immediately down the pier onto the moored boat after dialogue. */
  static startBoatmanWalkToBoat(man) {
    if (!man || man.onBoat || man.boatWalkPhase === "walking_to_boat") return;
    man.boatWalkPhase = "walking_to_boat"; man.boatWalkT = 0; man.manStart = man.group.position.clone();
    man.setSpecialHint(false); man.standFromTable(); if (man.limbs?.prop) man.limbs.prop.visible = false;
    if (man.speechBubble) man.speechBubble.visible = false;
  }
  /** Advances Bac Lai Do's pier walk (steering around player) and keeps him poised astern. */
  static updateWaitingBoatman(dt, boat, man, playerPose = null) {
    if (!man || !boat) return;
    if (man.boatWalkPhase === "walking_to_boat") {
      man.boatWalkT += dt; const pEdge = new THREE.Vector3(41.8, 0.56, 56.5), stern = boatPt(boat, 0.06, 0.14, -1.52);
      if (man.boatWalkT < 1.85 && Math.hypot(man.group.position.x - pEdge.x, man.group.position.z - pEdge.z) > 0.25) {
        const res = NpcObstacleAvoidanceHelper.moveWithAvoidance(man.group.position, pEdge.x, pEdge.z, 2.35, dt, [playerPose]);
        man.group.position.y = 0.56; man.turnToward(res.steerX, res.steerZ, dt * 8); man.elapsed += dt; man.animateLimbs(true);
      } else {
        if (!man.stepStart) man.stepStart = man.group.position.clone(); man.stepT = (man.stepT || 0) + dt;
        const v = smooth(Math.min(1, man.stepT / 0.85)); man.group.position.lerpVectors(man.stepStart, stern, v);
        man.group.position.y += Math.sin(v * Math.PI) * 0.14; man.turnToward(Math.sin(boat.rotation.y - 0.35), Math.cos(boat.rotation.y - 0.35), dt * 8);
        man.elapsed += dt; man.animateLimbs(v < 0.85);
        if (man.stepT >= 0.85) { man.boatWalkPhase = "waiting_on_boat"; man.onBoat = true; man.stepStart = null; man.stepT = 0; if (man.nameplate) man.nameplate.visible = false; if (man.speechBubble) man.speechBubble.visible = false; }
      }
    } else if (man.boatWalkPhase === "waiting_on_boat") {
      man.group.position.copy(boatPt(boat, 0.06, 0.14, -1.52)); man.group.rotation.y = boat.rotation.y - 0.35;
      man.elapsed += dt; man.limbs?.leftArm?.rotation.set(-0.92, 0, -0.2); man.limbs?.rightArm?.rotation.set(-0.98, 0, 0.25);
    }
  }

  /** Starts smooth pier-walk -> floorboard-walk -> upright bow sit boarding (3.15s). */
  static startBoarding(act) {
    act.phase = "boarding"; act.boardT = 0; act.manAlreadyBoarded = Boolean(act.boatmanNpc?.boatWalkPhase === "waiting_on_boat" || act.boatmanNpc?.onBoat);
    act.playerStart = act.playerCtrl.vrm ? act.playerCtrl.vrm.scene.position.clone() : new THREE.Vector3(41.8, 0.56, 55.6);
    act.manStart = act.boatmanNpc ? act.boatmanNpc.group.position.clone() : new THREE.Vector3(41.9, 0.56, 51.2);
    if (act.boatmanNpc) { act.boatmanNpc.onBoat = true; act.boatmanNpc.setSpecialHint(false); act.boatmanNpc.standFromTable(); if (act.boatmanNpc.limbs?.prop) act.boatmanNpc.limbs.prop.visible = false; if (act.boatmanNpc.nameplate) act.boatmanNpc.nameplate.visible = false; if (act.boatmanNpc.speechBubble) act.boatmanNpc.speechBubble.visible = false; }
    act.satTriggered = false;
  }

  /** Walks player along pier -> steps onto mid-boat -> walks to bow -> sits upright on floorboards. */
  static updateBoarding(act, dt, camera) {
    act.boardT += dt; const t = act.boardT, vrm = act.playerCtrl.vrm, man = act.boatmanNpc, b = act.boat;
    const pEdge = new THREE.Vector3(41.8, 0.56, 56.6), midBoat = boatPt(b, 0, 0.10, 0.35), bowStand = boatPt(b, 0, 0.09, 1.73), mGoal = boatPt(b, 0.06, 0.14, -1.52);
    if (vrm) {
      if (t < 0.75) { vrm.scene.position.lerpVectors(act.playerStart, pEdge, smooth(t / 0.75)); act.playerCtrl.turnToward(new THREE.Vector3().subVectors(pEdge, act.playerStart), 10, dt); act.playerCtrl.animState?.update(dt, 1.9, false); }
      else if (t < 1.45) { if (!act._boardStep) { act._boardStep = true; tetSfx.play("boat_step"); } vrm.scene.position.lerpVectors(pEdge, midBoat, smooth((t - 0.75) / 0.70)); act.playerCtrl.turnToward(new THREE.Vector3().subVectors(midBoat, pEdge), 10, dt); act.playerCtrl.animState?.update(dt, 1.85, false); }
      else if (t < 2.20) { vrm.scene.position.lerpVectors(midBoat, bowStand, smooth((t - 1.45) / 0.75)); act.playerCtrl.turnToward(new THREE.Vector3(Math.sin(b.rotation.y), 0, Math.cos(b.rotation.y)), 10, dt); act.playerCtrl.animState?.update(dt, 1.75, false); }
      else {
        if (!act.satTriggered) { act.satTriggered = true; act.playerCtrl.animState?.playSitTransition?.(false); }
        vrm.scene.position.set(bowStand.x, b.position.y + 0.09, bowStand.z);
        vrm.scene.rotation.y += Math.atan2(Math.sin(b.rotation.y - vrm.scene.rotation.y), Math.cos(b.rotation.y - vrm.scene.rotation.y)) * Math.min(1, dt * 8);
        act.playerCtrl.animState?.mixer?.update(dt);
      }
      vrm.update(0);
    }
    if (man && !act.manAlreadyBoarded) { const v = smooth(Math.min(1, t / 1.6)); man.group.position.lerpVectors(act.manStart, mGoal, v); man.elapsed += dt; man.animateLimbs(v < 0.9); }
    else if (man) { man.group.position.copy(mGoal); man.group.rotation.y = b.rotation.y - 0.35; }
    RiverBoatScoopHelper.dampBoatCam(act, camera, 39.8, 3.65, 53.8, b.position.x, 1.0, b.position.z, dt, 3.5);
    act.hud?.show("🚣 Đang bước lên đò gỗ…", Math.min(100, (t / 3.15) * 100)); if (t >= 3.15) { act.phase = "rowing"; act.refreshHud(); }
  }

  /** Begins docking alongside right bay, standing up on floorboards, and walking onto the pier (3.1s). */
  static startDisembarking(act, dockX, dockZ, dockYaw) {
    act.phase = "disembarking"; act.boardT = 0; act.keys.clear(); act.scoop = null; act.speed = 0;
    if (act.splashRing) act.splashRing.visible = false; if (act.scoopNet) act.scoopNet.visible = false;
    act.boatStartPos = act.boat.position.clone(); act.boatStartYaw = act.boat.rotation.y; act.dockGoal = new THREE.Vector3(dockX, 0.34, dockZ); act.dockYaw = dockYaw; act._boardStep = false; tetSfx.play("boat_step");
    const anim = act.playerCtrl.animState; if (anim?.playSitTransition?.(true)) { const s = anim.actions.get("Sit"); if (s) s.timeScale = -2.2; }
  }

  /** Docks boat -> stands player cleanly at floorboard height -> walks onto wooden pier. */
  static updateDisembarking(act, dt, camera) {
    act.boardT += dt; const t = act.boardT, vrm = act.playerCtrl.vrm, man = act.boatmanNpc;
    const mRest = new THREE.Vector3(41.9, 0.56, 51.2), pRest = new THREE.Vector3(42.4, 0.56, 53.2), pEdge = new THREE.Vector3(41.8, 0.56, 56.6);
    if (t < 1.10) {
      const u = smooth(t / 1.10); act.boat.position.lerpVectors(act.boatStartPos, act.dockGoal, u);
      act.boat.rotation.y = act.boatStartYaw + Math.atan2(Math.sin(act.dockYaw - act.boatStartYaw), Math.cos(act.dockYaw - act.boatStartYaw)) * u;
      if (act.boat.userData.shadowMesh) { act.boat.userData.shadowMesh.position.set(act.boat.position.x, 0.062, act.boat.position.z); act.boat.userData.shadowMesh.rotation.y = act.boat.rotation.y; }
      if (vrm) { vrm.scene.position.copy(boatPt(act.boat, 0, 0.09, 1.73)); vrm.scene.rotation.set(0, act.boat.rotation.y, 0); act.playerCtrl.animState?.mixer?.update(dt); vrm.update(0); }
      if (man) { man.group.position.copy(boatPt(act.boat, 0.06, 0.14, -1.52)); man.group.rotation.y = act.boat.rotation.y - 0.35; man.elapsed += dt; man.animateLimbs(false); }
    } else {
      const bow = boatPt(act.boat, 0, 0.09, 1.73), mid = boatPt(act.boat, 0, 0.10, 0.35), mStart = boatPt(act.boat, 0.06, 0.14, -1.52);
      if (vrm) {
        if (t < 1.80) { vrm.scene.position.lerpVectors(bow, mid, smooth((t - 1.10) / 0.70)); act.playerCtrl.turnToward(new THREE.Vector3().subVectors(mid, bow), 10, dt); }
        else if (t < 2.45) { vrm.scene.position.lerpVectors(mid, pEdge, smooth((t - 1.80) / 0.65)); act.playerCtrl.turnToward(new THREE.Vector3().subVectors(pEdge, mid), 10, dt); }
        else { vrm.scene.position.lerpVectors(pEdge, pRest, smooth((t - 2.45) / 0.65)); act.playerCtrl.turnToward(new THREE.Vector3().subVectors(pRest, pEdge), 10, dt); }
        act.playerCtrl.animState?.update(dt, 1.85, false); vrm.update(0);
      }
      if (man) { const mv = smooth((t - 1.10) / 2.00); man.group.position.lerpVectors(mStart, mRest, mv); man.group.position.y += mv < 0.35 ? Math.sin((mv / 0.35) * Math.PI) * 0.12 : 0; man.turnToward(mRest.x - mStart.x, mRest.z - mStart.z, dt * 10); man.elapsed += dt; man.animateLimbs(true); }
    }
    RiverBoatScoopHelper.dampBoatCam(act, camera, 39.2, 3.65, 52.8, 42.6, 1.0, 56.2, dt, 3.5);
    act.hud?.show("⚓ Đang bước lên cầu gỗ…", Math.min(100, (t / 3.10) * 100)); if (t >= 3.10) act.finishExit(false);
  }
}
