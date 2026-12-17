import * as THREE from "three";
import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { Day23PhotographerPropsBuilder } from "../../infrastructure/day23/Day23PhotographerPropsBuilder.js";
import { Day23SideQuestDialogues } from "../../domain/day23/Day23SideQuestDialogues.js";
import { Day23CompanionDialogues } from "../../domain/day23/Day23CompanionDialogues.js";
import { Day23PolaroidModalPresenter } from "../../presentation/Day23PolaroidModalPresenter.js";
import { Day23PhotoPoseHelper } from "./Day23PhotoPoseHelper.js";
import { Day23PhotographerDepartureHelper } from "./Day23PhotographerDepartureHelper.js";
import { VrmPhotoPoseLibrary } from "../../infrastructure/day23/VrmPhotoPoseLibrary.js";
import { PhotoBrightnessHelper } from "../../infrastructure/day23/PhotoBrightnessHelper.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Embodies Village Photographer "Bac Pho Nhay" with Solo/[Q] Family posing & Cay Neu Dad portraits.
 */
export class Day23PhotoCaptureService {
  /** Spawns Bac Pho Nhay, attaches chest camera, tripod, easel, and binds escort controller. */
  constructor({ scene, env, playerCtrl, dialogue, hud, momCompanion = null, escortCtrl = null }) {
    Object.assign(this, { scene, env, playerCtrl, dialogue, hud, momCompanion, escortCtrl, isActive: false, waitingPostDialogue: false, departing: false, phase: "idle", timer: 0, flashT: 0, withMom: false, companionNpc: null, lastDataUrl: null, onCustomDone: null });
    this.npc = new NpcCharacterAgent({ id: "d23-photographer", name: "Bác Phó Nháy", role: "dad", propType: "tool", homePos: [-34.42, 0.06, 5.92], greetPos: [-34.42, 0.06, 5.92], avatar: "cozy-family", cozyModel: "photographer", scene });
    this.npc.state = "idle_happy"; this.npc.currentChoreAnim = "idle"; Day23PhotographerPropsBuilder.attachPhotographerOutfit(this.npc);
    this.gear = Day23PhotographerPropsBuilder.createTripodAndEasel(); scene.add(this.gear.tripod, this.gear.easel);
    this.station = null; this.startPos = new THREE.Vector3(); this.poseVec = new THREE.Vector3(); this.compStart = new THREE.Vector3(); this.compPoseVec = new THREE.Vector3();
  }
  /** Returns true while a Mom portrait OR post-photo dialogue with Mom is still in progress. */
  isPausingMom() { return Boolean((this.isActive && this.withMom) || this.waitingPostDialogue); }
  /** Transitions Bac Pho Nhay to pack his tripod & easel and walk home out of the village. */
  startPackAndDepart() { Day23PhotographerDepartureHelper.start(this); }
  /** Moves photographer & tripod/easel to preferred landmark or nearest station without pop-in. */
  syncStation(playerPose, spots, preferredId = null) {
    if (this.stationLocked || !spots?.length) return;
    const pref = preferredId ? spots.find((s) => s.id === preferredId) : null;
    const setSpot = (c) => { this.station = c; this.npc.group.position.set(...c.npcPos); this.npc.group.rotation.y = c.npcYaw; this.gear.tripod.position.set(...c.tripodPos); this.gear.tripod.rotation.y = c.tripodYaw; this.gear.easel.position.set(...c.easelPos); this.gear.easel.rotation.y = c.easelYaw; };
    if (pref) { if (this.station !== pref) setSpot(pref); this.npc.setSpecialHint(!day23State.photos.some((p) => p.id === pref.id)); return; }
    const chosen = spots.reduce((b, s) => (!b || Math.hypot(playerPose.x - s.x, playerPose.z - s.z) < Math.hypot(playerPose.x - b.x, playerPose.z - b.z) ? s : b), null);
    if (!this.station || !spots.includes(this.station) || Math.hypot(playerPose.x - chosen.x, playerPose.z - chosen.z) + 6 < Math.hypot(playerPose.x - this.station.x, playerPose.z - this.station.z)) setSpot(chosen);
    this.npc.setSpecialHint(!day23State.photos.some((p) => p.id === this.station?.id));
  }
  /** Returns the [F] spot when near Bac Pho Nhay or the active landmark posing carpet. */
  getSpot(playerPose) {
    if (this.departing || this.stationLocked || !this.station) return null;
    const dNpc = Math.hypot(playerPose.x - this.npc.group.position.x, playerPose.z - this.npc.group.position.z), dCar = Math.hypot(playerPose.x - this.station.x, playerPose.z - this.station.z);
    if (dNpc > 4.2 && dCar > 3.6) return null;
    return { type: "photo", spot: this.station, x: dNpc <= dCar ? this.npc.group.position.x : this.station.x, z: dNpc <= dCar ? this.npc.group.position.z : this.station.z, r: 4.5, label: i18n.pick(`📸 Nhờ Bác Phó Nháy chụp: ${this.station.vi}`, `📸 Pose for Photographer: ${this.station.en}`) };
  }
  /** Asks Solo vs Family photo mode (allows unlimited retakes & both modes at any landmark). */
  startSession(spot) {
    if (this.isActive || !spot) return;
    const name = this.playerCtrl?.playerName || "con"; this.playerCtrl?.animState?.triggerBow(); this.npc.setTalking(true);
    if (this.escortCtrl?.state === "escorting" && this.escortCtrl.targetSpot?.id === spot.id) { this.npc.setTalking(false); this.beginPoseCapture(spot, this.escortCtrl.escortNpc); return; }
    let mode = null; const hr = Math.floor((tetClockService.minutesOfDay || 540) / 60);
    this.dialogue.startDialogue(Day23SideQuestDialogues.getPhotographerIntroLines(name, spot.vi, spot.en, (m) => { mode = m; }, hr), () => { this.npc.setTalking(false); if (mode === "solo") this.beginPoseCapture(spot, null); else if (mode === "family") this.escortCtrl?.startSeeking(spot); });
  }
  /** Locks player & optional companion relative into frame and starts the shutter countdown. */
  beginPoseCapture(spot, companionNpc = null, onCustomDone = null) {
    if (this.isActive || !spot) return;
    if (document.pointerLockElement) document.exitPointerLock?.(); this.escortCtrl?.reset();
    this.companionNpc = companionNpc; this.withMom = Boolean(companionNpc && companionNpc === this.momCompanion?.mom); this.onCustomDone = onCustomDone;
    if (companionNpc?.nameplate) companionNpc.nameplate.visible = false;
    this.isActive = true; this.phase = "posing"; this.timer = 0; this.activeSpot = spot; this.activePose = VrmPhotoPoseLibrary.pickNextPose();
    this.playerCtrl.velocity.set(0, 0, 0); this.playerCtrl.posture = "busy_3d"; this.playerCtrl.cameraLockedByActivity = true;
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = false;
    this.npc.setSpecialHint(false); if (this.npc.nameplate) this.npc.nameplate.visible = false; Day23PhotoPoseHelper.setupStandVectors(this, spot, companionNpc);
  }
  /** Drives posing countdown, bright WebGL capture, Polaroid preview, or post-Neu departure. */
  update(dt, camera, playerPose, spots, preferredId = null) {
    if (this.flashT > 0) { this.flashT = Math.max(0, this.flashT - dt * 3.5); this.gear.flashBulbMat.emissiveIntensity = 0.15 + this.flashT * 3.8; }
    if (this.departing) { Day23PhotographerDepartureHelper.update(this, dt, playerPose, this.playerCtrl?.collisionSystem); return; }
    if (!this.isActive) { this.syncStation(playerPose, spots, preferredId); this.npc.update(dt, playerPose); return; }
    if (this.phase !== "posing") return;
    this.timer += dt; const spot = this.activeSpot;
    if (this.timer < 4.7) { Day23PhotoPoseHelper.updatePosing({ timer: this.timer, spot, activePose: this.activePose, playerCtrl: this.playerCtrl, startPos: this.startPos, poseVec: this.poseVec, momComp: this.momCompanion, compNpc: this.companionNpc, compStart: this.compStart, compPoseVec: this.compPoseVec, hud: this.hud }, dt, camera); return; }
    this.phase = "preview"; this.hud?.hide(); this.flashT = 1; if (this.npc.nameplate) this.npc.nameplate.visible = false; if (this.npc.speechBubble) this.npc.speechBubble.visible = false;
    camera.position.set(...spot.shotCam); camera.lookAt(new THREE.Vector3(...spot.shotLook)); camera.updateMatrixWorld(true);
    if (this.env.renderScene) this.env.renderScene(this.scene, camera, 0, false); else this.env.renderer.render(this.scene, camera);
    this.lastDataUrl = PhotoBrightnessHelper.captureBrightDataUrl(this.env.renderer.domElement, 0.88); if (this.npc.nameplate) this.npc.nameplate.visible = true;
    day23State.addPhoto({ id: spot.id, vi: spot.vi, en: spot.en, dataUrl: this.lastDataUrl });
    Day23PolaroidModalPresenter.triggerFlashAndShutter();
    Day23PolaroidModalPresenter.show({ dataUrl: this.lastDataUrl, spot, count: day23State.photos.length, onClose: () => this.finishSession() });
  }
  /** Restores controls, prompts print choice with Mom or Cay Neu closing with Dad. */
  finishSession() {
    VrmPhotoPoseLibrary.resetPose(this.playerCtrl.vrm);
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    if (this.companionNpc?.nameplate) this.companionNpc.nameplate.visible = true;
    this.playerCtrl.standUp(); this.playerCtrl.cameraLockedByActivity = false; this.isActive = false; this.phase = "idle";
    const count = day23State.photos.length, name = this.playerCtrl?.playerName || "con", withMom = this.withMom, comp = this.companionNpc, isCayNeu = this.activeSpot?.id === "cay-neu-dad", withDad = Boolean(comp && !withMom && !isCayNeu), cb = this.onCustomDone;
    this.withMom = false; this.companionNpc = null; this.onCustomDone = null;
    if (count >= 3) tetClockService.awardBonus("d23-photo-album", 1, "Nhiếp ảnh gia Làng Tết", "Tet Village Photographer");
    if (isCayNeu) comp?.setTalking(true); else { this.npc.setTalking(true); if (withMom) { this.waitingPostDialogue = true; this.momCompanion?.mom?.setTalking(true); } if (withDad) comp?.setTalking(true); }
    const lines = isCayNeu ? Day23CompanionDialogues.getDadCayNeuPhotoOutroLines(name) : (withMom || withDad) ? Day23SideQuestDialogues.getPhotographerPrintChoiceLines(name, (want) => { if (want) { if (day23State.marketCash >= 20000) day23State.marketCash -= 20000; day23State.addPrintedPhoto({ id: this.activeSpot?.id || (withDad ? "pond" : "market"), vi: this.activeSpot?.vi || (withDad ? "Ao Cá & Thủy Đình" : "Chợ Tết"), en: this.activeSpot?.en || (withDad ? "Carp Pond & Pavilion" : "Tet Market"), dataUrl: this.lastDataUrl }); } else day23State.emit(); }, withDad) : Day23SideQuestDialogues.getPhotographerOutroLines(name, count);
    this.dialogue.startDialogue(lines, () => { this.npc.setTalking(false); this.waitingPostDialogue = false; this.momCompanion?.mom?.setTalking(false); comp?.setTalking(false); if (isCayNeu) day23State.dadCayNeuPhotoDone = true; this.playerCtrl.cameraRig.allowPointerLock = true; this.playerCtrl.cameraRig.requestLock(); if (withMom) this.momCompanion?.resumeMarketFlow(); cb?.(); });
  }
}
