import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { NpcObstacleAvoidanceHelper } from "../npc/NpcObstacleAvoidanceHelper.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23CompanionDialogues } from "../../domain/day23/Day23CompanionDialogues.js";
import { Day23BambooCarryHelper } from "./Day23BambooCarryHelper.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const TO_BAMBOO_WPS = [[-10.2, -9.2], [-10.8, 1.5], [-12.5, 11.0], [-14.0, 22.0], [-15.5, 33.5], [-24.5, 37.2], [-35.2, 38.0], [-35.2, 46.5], [-36.2, 54.4], [-43.5, 55.2], [-45.5, 50.8]];
const TO_HOME_WPS = [[-46.0, 52.2], [-43.5, 55.2], [-36.2, 54.4], [-35.2, 46.5], [-35.2, 38.0], [-24.5, 37.2], [-15.5, 33.5], [-14.0, 22.0], [-12.5, 11.0], [-10.8, 1.5], [-10.2, -9.2], [-1.6, -9.2], [2.2, -9.2]];
const POND_IN_WPS = [[-9.5, 34.8], [-3.50, 36.2], [-3.50, 39.0], [-3.50, 42.1]];
const POND_OUT_WPS = [[-3.50, 39.2], [-3.50, 36.2], [-9.5, 34.8], [-15.5, 35.5]];

/** Coordinates Dad's Day 23 Bamboo walk, real Carp Pond photo walk, Cay Neu & smooth carry helper. */
export class Day23DadBambooCompanion {
  /** Final waypoint index when Dad waits inside the Southwest Bamboo Grove clearing. */
  static get BAMBOO_FINAL_WP_IDX() { return TO_BAMBOO_WPS.length - 1; }
  /** Commemorative portrait station beside the newly hoisted sunset Cay Neu. */
  static get CAY_NEU_PHOTO_SPOT() { return { id: "cay-neu-dad", vi: "Cây Nêu chiều 23 cùng Bố", en: "Tet Cay Neu with Dad", isCayNeu: true, x: 2.65, z: -10.1, posePos: [2.65, 0.05, -10.1], poseYaw: Math.PI, shotCam: [2.95, 1.85, -15.8], shotLook: [3.45, 2.35, -9.8] }; }
  /** Spawns one continuous outdoor Dad NPC at the home courtyard entrance. */
  constructor(scene, playerCtrl, dialogue = null, hud = null) {
    this.scene = scene; this.playerCtrl = playerCtrl; this.dialogue = dialogue;
    this.wpIdx = 0; this.phase = "home_wait"; this.pondInviteActive = false; this.pondWalkMode = null; this.pondWpIdx = 0;
    this.carryHelper = new Day23BambooCarryHelper(scene, hud);
    this.dad = new NpcCharacterAgent({ id: "d23-bo-companion", name: "Bố", role: "dad", propType: "tool", homePos: [-1.6, 0.06, -9.2], greetPos: [-1.6, 0.06, -9.2], optionalVrmUrl: "/models/npc_dad.vrm", scene });
    this.dad.group.visible = false; this.dad.state = "idle_happy"; this.dad.currentChoreAnim = "idle";
  }

  /** Begins walking Dad across the wooden bridge to the Carp Pond carpet to wait for Player. */
  startWalkToPondPhoto(pondSpot, onBothArrived) { day23State.dadPondPhotoAsked = true; this.pondInviteActive = false; this.dad.setSpecialHint(false); this.pondWalkMode = "in"; this.pondWpIdx = 0; this.pendingPondSpot = pondSpot; this.onPondArrived = onBothArrived; }
  /** Begins walking Dad back off the Carp Pond bridge toward the Bamboo Grove road. */
  startWalkFromPondPhoto() { this.pondWalkMode = "out"; this.pondWpIdx = 0; this.pendingPondSpot = null; this.onPondArrived = null; }
  /** Resumes Dad's walk toward Bamboo Grove after accepting or declining the Carp Pond photo. */
  resumeAfterPondPhoto() { day23State.dadPondPhotoAsked = true; this.pondInviteActive = false; this.dad.setSpecialHint(false); if (this.wpIdx < 5) this.wpIdx = 5; }
  /** Advances Dad one step along a waypoint list, resolving village collision & ground height. */
  stepAlong(list, idxKey, dt, playerPose, avoidPlayer = true, speed = 2.35) {
    const [tx, tz] = list[Math.min(this[idxKey], list.length - 1)];
    const res = NpcObstacleAvoidanceHelper.moveWithAvoidance(this.dad.group.position, tx, tz, speed, dt, avoidPlayer ? [playerPose] : []);
    if (!res.arrived) {
      this.playerCtrl?.collisionSystem?.resolvePosition(this.dad.group.position, 0.36);
      this.dad.group.position.y = Math.max(0.06, this.playerCtrl?.collisionSystem?.getGroundHeight(this.dad.group.position.x, this.dad.group.position.z) ?? 0.06);
      this.dad.turnToward(res.steerX, res.steerZ, dt * 7); this.dad.elapsed += dt; this.dad.animateLimbs(true); return "moving";
    }
    if (this[idxKey] < list.length - 1) { this[idxKey] += 1; return "next"; }
    return "done";
  }

  /** Syncs Dad's courtyard wait, Carp Pond bridge walk, Bamboo Grove walk, adaptive carry & Cay Neu. */
  update(dt, playerPose, paused = false) {
    if (paused) { this.carryHelper.update(this.dad, this.playerCtrl, dt); return; }
    const active = Boolean(day23State.isDay23 && day23State.carpReleased && !day23State.heardGrandpaStory);
    this.dad.group.visible = active; if (!active || !playerPose) { this.carryHelper.update(this.dad, this.playerCtrl, dt); return; }
    const desired = !day23State.dadBambooMet ? "home_wait" : !day23State.bambooSelected ? "to_bamboo" : !day23State.bambooDelivered ? "to_home" : "at_neu";
    if (desired !== this.phase) { if ((desired === "to_bamboo" || desired === "to_home") && this.phase !== desired) { this.wpIdx = 0; this.carryHelper.reset(); } this.phase = desired; }
    if (this.phase === "to_home" && this.carryHelper.reminding && this.carryHelper.handleCarryStep(this.dad, this.playerCtrl, playerPose, this.dialogue, dt, TO_HOME_WPS[Math.min(this.wpIdx, TO_HOME_WPS.length - 1)]) === "wait") return;
    if (this.dad.isTalkingFlag) { this.dad.update(dt, playerPose); this.carryHelper.update(this.dad, this.playerCtrl, dt); return; }
    if (this.pondWalkMode === "photo_hold") { this.dad.turnToward(playerPose.x - this.dad.group.position.x, playerPose.z - this.dad.group.position.z, dt * 6); this.dad.elapsed += dt; this.dad.animateLimbs(false); return; }
    if (this.pondWalkMode) {
      const st = this.stepAlong(this.pondWalkMode === "in" ? POND_IN_WPS : POND_OUT_WPS, "pondWpIdx", dt, playerPose, false);
      if (st !== "done") return;
      if (this.pondWalkMode === "out") { this.pondWalkMode = null; this.resumeAfterPondPhoto(); return; }
      this.dad.setSpecialHint(true); this.dad.turnToward(playerPose.x - this.dad.group.position.x, playerPose.z - this.dad.group.position.z, dt * 6); this.dad.elapsed += dt; this.dad.animateLimbs(false);
      if (Math.hypot(playerPose.x - (-3.55), playerPose.z - 42.3) <= 3.0) { const sp = this.pendingPondSpot, cb = this.onPondArrived; this.pondWalkMode = "photo_hold"; this.dad.setSpecialHint(false); cb?.(sp); }
      return;
    }
    this.dad.setSpecialHint(this.phase === "home_wait" || this.pondInviteActive);
    if (this.pondInviteActive) { if (playerPose.x < -23.0) { this.resumeAfterPondPhoto(); return; } this.dad.turnToward(playerPose.x - this.dad.group.position.x, playerPose.z - this.dad.group.position.z, dt * 6); this.dad.elapsed += dt; this.dad.animateLimbs(false); return; }
    if (this.phase === "home_wait" || this.phase === "at_neu") { const lx = (this.phase === "home_wait" ? playerPose.x : 4.2) - this.dad.group.position.x, lz = (this.phase === "home_wait" ? playerPose.z : -9.8) - this.dad.group.position.z; this.dad.turnToward(lx, lz, dt * 5); this.dad.elapsed += dt; this.dad.animateLimbs(false); this.carryHelper.update(this.dad, this.playerCtrl, dt); return; }
    if (this.phase === "to_home" && this.carryHelper.handleCarryStep(this.dad, this.playerCtrl, playerPose, this.dialogue, dt, TO_HOME_WPS[Math.min(this.wpIdx, TO_HOME_WPS.length - 1)]) === "wait") return;
    const list = this.phase === "to_bamboo" ? TO_BAMBOO_WPS : TO_HOME_WPS, pDist = Math.hypot(playerPose.x - this.dad.group.position.x, playerPose.z - this.dad.group.position.z);
    if (this.phase === "to_home" || pDist < 16.0) {
      const spd = this.phase === "to_home" ? this.carryHelper.computeWalkSpeed(this.dad, this.playerCtrl, playerPose, list[Math.min(this.wpIdx, list.length - 1)]) : 2.35;
      const st = this.stepAlong(list, "wpIdx", dt, playerPose, this.phase !== "to_home", spd);
      if (st === "moving") { this.carryHelper.update(this.dad, this.playerCtrl, dt); return; }
      if (this.phase === "to_bamboo" && this.wpIdx === 5 && !day23State.dadPondPhotoAsked && st === "next") { this.wpIdx = 4; this.pondInviteActive = true; this.dad.setSpecialHint(true); return; }
      if (st === "next") { this.carryHelper.update(this.dad, this.playerCtrl, dt); return; }
      if (this.phase === "to_home" && !day23State.bambooDelivered) { day23State.bambooDelivered = true; day23State.emit(); this.carryHelper.onDelivered(); }
    }
    if (this.phase !== "to_home") this.dad.turnToward(playerPose.x - this.dad.group.position.x, playerPose.z - this.dad.group.position.z, dt * 5);
    this.dad.elapsed += dt; this.dad.animateLimbs(false); this.carryHelper.update(this.dad, this.playerCtrl, dt);
  }

  /** Returns true once Dad is physically waiting inside the Southwest Bamboo Grove clearing. */
  isAtBambooGrove() { return Boolean(this.dad?.group?.visible && Math.hypot(this.dad.group.position.x + 46.5, this.dad.group.position.z - 49.5) < 6.5); }
  /** Returns the [F] spot when Dad waits at home, invites a Pond photo, or arrives at Bamboo Grove. */
  getSpot(playerPose) {
    if (!this.dad.group.visible || this.pondWalkMode) return null;
    const d = Math.hypot(playerPose.x - this.dad.group.position.x, playerPose.z - this.dad.group.position.z);
    if (!day23State.dadBambooMet && d <= 3.5) return { type: "dad-home-bamboo", x: this.dad.group.position.x, z: this.dad.group.position.z, r: 3.5, label: i18n.pick("Gặp Bố ở sân nhà cùng đi chọn tre dựng Cây Nêu", "Meet Dad at courtyard to pick bamboo together") };
    if (this.pondInviteActive && d <= 4.2) return { type: "dad-pond-photo", x: this.dad.group.position.x, z: this.dad.group.position.z, r: 4.2, label: i18n.pick("Trò chuyện với Bố gần Ao Cá Thủy Đình", "Talk with Dad near the Carp Pond") };
    if (day23State.carpReleased && day23State.dadBambooMet && !day23State.bambooSelected && this.isAtBambooGrove() && Math.hypot(playerPose.x + 46.8, playerPose.z - 48.5) <= 5.2) return { type: "bamboo", x: -46.8, z: 48.5, r: 5.2, label: i18n.pick("Chọn cây tre bánh tẻ cùng Bố", "Pick straight green bamboo with Dad") };
    return null;
  }
  /** Plays Dad's warm home dialogue and begins the joint walk to the Bamboo Grove. */
  interact(dialogue) {
    this.dad.setTalking(true); this.playerCtrl?.animState?.triggerBow();
    dialogue.startDialogue(Day23CompanionDialogues.getDadBambooHomeLines(this.playerCtrl?.playerName || "con"), () => { this.dad.setTalking(false); this.dad.setSpecialHint(false); day23State.dadBambooMet = true; day23State.emit(); this.wpIdx = 0; });
  }
}
