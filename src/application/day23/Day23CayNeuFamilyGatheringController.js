import * as THREE from "three";
import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23CayNeuLegendDialogues } from "../../domain/day23/Day23CayNeuLegendDialogues.js";
import { Day23FamilySeatWalkHelper } from "./Day23FamilySeatWalkHelper.js";
import { Day23CayNeuPhotoStageHelper } from "./Day23CayNeuPhotoStageHelper.js";
import { Day23FamilyHouseReturnHelper } from "./Day23FamilyHouseReturnHelper.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Orchestrates the 100% on-foot Cay Neu portrait, print chat, live courtyard legend
 * storytelling (with unobstructed courtyard camera), and slow walk back into the house.
 */
export class Day23CayNeuFamilyGatheringController {
  /** Stores shared village services and builds a subtle golden floor guide ring. */
  constructor({ scene, env, playerCtrl, dialogue, hud, questManager, dadCompanion, photoService }) {
    Object.assign(this, { scene, env, playerCtrl, dialogue, hud, questManager, dadCompanion, photoService, isActive: false, phase: "idle", t: 0, npcs: null, walkers: [], startPos: new THREE.Vector3(), camGoal: new THREE.Vector3(), lookGoal: new THREE.Vector3() });
    this.guideRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 24), new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }));
    this.guideRing.rotation.x = -Math.PI / 2; this.guideRing.visible = false; scene.add(this.guideRing);
  }
  isControllingDad() { return this.phase !== "idle" && this.phase !== "done"; }
  ownsPhotographer() { return this.phase === "wait_at_neu" || this.phase === "photo_pose" || this.phase === "print_chat" || Boolean(this.photoService?.departing); }
  /** Ticks idle breathing for Grandma, Grandpa, Mom & Dad beside the Cây Nêu. */
  tickNpcIdles(dt) { [this.npcs?.grandma, this.npcs?.grandpa, this.npcs?.mom, this.dadCompanion?.dad].forEach((n) => { if (n) { n.elapsed += dt; n.animateLimbs(false); } }); }
  /** Lazily spawns outdoor Grandma, Grandpa & Mom (hidden until called out for Cay Neu). */
  ensureNpcs() {
    if (this.npcs) return;
    const mk = (id, name, role, url) => { const n = new NpcCharacterAgent({ id, name, role, propType: "none", homePos: [0, 0.06, -1.5], greetPos: [0, 0.06, -1.5], optionalVrmUrl: url, scene: this.scene }); n.group.visible = false; n.state = "idle_happy"; return n; };
    this.npcs = { grandma: mk("d23-neu-ba", "Bà", "grandma"), grandpa: mk("d23-neu-ong", "Ông", "grandpa"), mom: mk("d23-neu-me", "Mẹ", "mom", "/models/npc_mom.vrm") };
  }
  /** Transitions smoothly into the 5-person pose once Player reaches Cây Nêu. */
  beginPhotoPose() { Day23CayNeuPhotoStageHelper.beginPhotoPose(this); }
  /** Runs non-blocking wait, live family courtyard walks, print chat, and house return walk. */
  updateBackground(dt, playerPose, camera) {
    if (this.phase === "walk_inside") { if (Day23FamilyHouseReturnHelper.updateReturnWalkers(this.walkers, dt, this.playerCtrl.collisionSystem, this.scene.userData.homeDoors)) this.phase = "done"; return; }
    if (!day23State.familyCalledForCayNeu || day23State.heardGrandpaStory) return;
    if (this.phase === "idle") { Day23CayNeuPhotoStageHelper.enterWaitAtNeu(this); return; }
    if (this.phase === "wait_at_neu") {
      this.tickNpcIdles(dt); this.guideRing.scale.setScalar(1 + Math.sin(performance.now() * 0.005) * 0.08);
      if (playerPose && !this.dialogue.isOpen && Math.hypot(playerPose.x - 2.55, playerPose.z + 10.25) < 2.05) this.beginPhotoPose();
    } else if (this.phase === "print_chat" || this.phase === "walk_to_stool") {
      Day23FamilySeatWalkHelper.updateWalkers(this.walkers, dt, this.playerCtrl.collisionSystem);
      if (this.phase === "print_chat") Day23CayNeuPhotoStageHelper.updatePrintChat(this, dt, camera);
    }
  }
  /** Drives active photo pose or unobstructed courtyard storytelling cutscene. */
  update(dt, camera) {
    if (!this.isActive) return;
    if (this.phase === "photo_pose") { Day23CayNeuPhotoStageHelper.updatePhotoPose(this, dt, camera); return; }
    if (this.phase !== "story_sit") return;
    this.t += dt; Day23FamilySeatWalkHelper.updateWalkers(this.walkers, dt, this.playerCtrl.collisionSystem);
    const c = this.scene.userData?.courtyardStoneTeaSet?.center || [-2.87, 0.1, -3.94];
    camera.position.lerp(this.camGoal.set(c[0] + 4.05, 2.35, c[2] - 1.55), Math.min(1, dt * 3.0)); camera.lookAt(this.lookGoal.set(c[0] - 0.15, 0.92, c[2] + 0.15));
    if (!this.dialogueOpened && (this.playerCtrl.posture === "sit" || this.t >= 3.2)) { this.dialogueOpened = true; this.hud?.hide?.(); this.dialogue.startDialogue(Day23CayNeuLegendDialogues.getLegendLines(this.playerCtrl.playerName || "con", day23State.selectedWish), () => this.finish()); }
  }
  /** Starts family walking on foot to stone stools while Player walks to Bác Phó Nháy to print. */
  beginPrintChatAndFamilyWalk() {
    this.isActive = false; this.phase = "print_chat"; this.t = 0; this.printDlgOpen = false;
    const seats = this.scene.userData?.courtyardStoneTeaSet?.seats || Day23FamilySeatWalkHelper.DEFAULT_SEATS;
    this.walkers = Day23FamilySeatWalkHelper.createWalkers(this.npcs, this.dadCompanion?.dad, seats);
    if (this.playerCtrl.vrm) { this.startPos.copy(this.playerCtrl.vrm.scene.position); const b = (n) => this.playerCtrl.vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(0, 0, 0); b("rightUpperArm"); b("rightLowerArm"); this.playerCtrl.vrm.expressionManager?.setValue("happy", 0); }
    this.playerCtrl.cameraLockedByActivity = true; this.playerCtrl.isMovementLocked = true;
  }
  /** Unlocks controls so Player walks on foot to the 5th stone stool inside the courtyard. */
  beginWalkToStool() {
    this.phase = "walk_to_stool"; this.isActive = false; this.playerCtrl.standUp(); this.playerCtrl.cameraLockedByActivity = false; this.playerCtrl.isMovementLocked = false;
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    if (this.playerCtrl.cameraRig) { this.playerCtrl.cameraRig.allowPointerLock = true; this.playerCtrl.cameraRig.requestLock(); }
    const seats = this.scene.userData?.courtyardStoneTeaSet?.seats || Day23FamilySeatWalkHelper.DEFAULT_SEATS;
    this.guideRing.position.set(seats[2].x, 0.11, seats[2].z); this.guideRing.visible = true;
    this.hud?.show?.(i18n.pick("🍵 Ông Bà, Bố Mẹ đã vào sân! Đi bộ vào bàn đá nhấn [F] ngồi nghe Ông kể chuyện nhé!", "🍵 Walk into the courtyard and press [F] at the stone stool to hear Grandpa's tale!"), 100);
    setTimeout(() => { if (this.phase === "walk_to_stool") this.hud?.hide?.(); }, 4000);
  }
  /** Returns active [F] prompt when standing near Cây Nêu pose ring or the 5th courtyard stone stool. */
  getSpot(playerPose) {
    if (!playerPose) return null;
    if (this.phase === "wait_at_neu" && Math.hypot(playerPose.x - 2.55, playerPose.z + 10.25) < 3.4) return { type: "cay-neu-photo-join", x: 2.55, z: -10.25, r: 3.4, label: Day23FamilySeatWalkHelper.getPromptLabel("photo") };
    const seats = this.scene.userData?.courtyardStoneTeaSet?.seats || Day23FamilySeatWalkHelper.DEFAULT_SEATS, pSeat = seats[2];
    if (this.phase === "walk_to_stool" && Math.hypot(playerPose.x - pSeat.x, playerPose.z - pSeat.z) < 3.2) return { type: "cay-neu-story-sit", x: pSeat.x, z: pSeat.z, r: 3.2, label: Day23FamilySeatWalkHelper.getPromptLabel("sit") };
    return null;
  }
  /** Plays Player's smooth walk-and-sit onto the 5th stool and triggers Grandpa's full 10-beat legend. */
  beginStorySit() {
    if (this.phase !== "walk_to_stool") return;
    this.isActive = true; this.phase = "story_sit"; this.t = 0; this.dialogueOpened = false; this.guideRing.visible = false;
    const seats = this.scene.userData?.courtyardStoneTeaSet?.seats || Day23FamilySeatWalkHelper.DEFAULT_SEATS, pSeat = seats[2];
    this.playerCtrl.cameraLockedByActivity = true; this.playerCtrl.setPosture("sit", [pSeat.x, 0.1, pSeat.z], pSeat.yaw);
    this.hud?.show?.(i18n.pick("🍵 Ngồi quây quần bên bàn đá nghe Ông kể Sự Tích Cây Nêu Ngày Tết…", "🍵 Sitting with family at the stone table for Grandpa's Cay Neu legend…"), 20);
  }
  /** Sends all 4 family members walking slowly inside through the front door and unlocks controls. */
  finish() {
    this.isActive = false; this.phase = "walk_inside"; this.guideRing.visible = false; if (this.photoService && !this.photoService.departing) this.photoService.stationLocked = false;
    this.walkers = Day23FamilyHouseReturnHelper.createReturnWalkers(this.npcs, this.dadCompanion?.dad);
    day23State.heardGrandpaStory = true; day23State.dadCayNeuPhotoDone = true; day23State.emit(); this.questManager?.completeQuest("d23-bamboo-cay-neu");
    this.playerCtrl.standUp(); this.playerCtrl.cameraLockedByActivity = false; this.playerCtrl.isMovementLocked = false;
    if (this.playerCtrl.cameraRig) { this.playerCtrl.cameraRig.allowPointerLock = true; this.playerCtrl.cameraRig.requestLock(); }
    this.hud?.show?.(i18n.pick("🌙 Ông Bà, Bố Mẹ đang đứng dậy từ từ đi vào nhà nghỉ ngơi — con cũng vào phòng ngủ kết thúc Ngày 23 nhé!", "🌙 Your family is walking slowly indoors—head inside to rest and finish Day 23!"), 100); setTimeout(() => this.hud?.hide?.(), 4200);
  }
}
