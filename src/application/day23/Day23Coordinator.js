import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23MarketPropsFactory } from "../../infrastructure/day23/Day23MarketPropsFactory.js";
import { Day23VillagePropsFactory } from "../../infrastructure/day23/Day23VillagePropsFactory.js";
import { Day23VillageNpcsAndSpots } from "./Day23VillageNpcsAndSpots.js";
import { Day23MomMarketCompanion } from "./Day23MomMarketCompanion.js";
import { Day23DadBambooCompanion } from "./Day23DadBambooCompanion.js";
import { MarketShoppingActivity } from "./MarketShoppingActivity.js";
import { CarpReleaseActivity } from "./CarpReleaseActivity.js";
import { JossPaperBurnActivity } from "./JossPaperBurnActivity.js";
import { CayNeuActivity } from "./CayNeuActivity.js";
import { ShrineSweepActivity } from "./ShrineSweepActivity.js";
import { OngDoCalligraphyActivity } from "./OngDoCalligraphyActivity.js";
import { Day23PhotoCaptureService } from "./Day23PhotoCaptureService.js";
import { Day23PhotoEscortController } from "./Day23PhotoEscortController.js";
import { Day23MarketCrowdController } from "./Day23MarketCrowdController.js";
import { BeBiPinwheelRunController } from "./BeBiPinwheelRunController.js";
import { Day23SideActionHelper } from "./Day23SideActionHelper.js";
import { RiverBoatCleanupActivity } from "./RiverBoatCleanupActivity.js";
import { RiverBoatBoardingHelper } from "./RiverBoatBoardingHelper.js";
import { Day23OutdoorActionDispatcher } from "./Day23OutdoorActionDispatcher.js";
import { Day23CayNeuFamilyGatheringController } from "./Day23CayNeuFamilyGatheringController.js";
import { Day22MiniGamePresenter } from "../../presentation/Day22MiniGamePresenter.js";
/**
 * Coordinates outdoor Day 23 props, Mom market & Dad bamboo companions, NPCs, mini-games & sunset.
 */
export class Day23Coordinator {
  /** Binds village scene, environment, player, quest, and dialogue systems. */
  constructor({ environment, playerController, dialogue, questManager }) {
    Object.assign(this, { env: environment, scene: environment.scene, playerCtrl: playerController, dialogue, questManager, initialized: false, activeSpot: null });
    this.hud = new Day22MiniGamePresenter(); this.sideAct = new Day23SideActionHelper();
    this.marketAct = new MarketShoppingActivity(); this.carpAct = new CarpReleaseActivity(); this.jossBurnAct = new JossPaperBurnActivity(); this.boatCleanupAct = new RiverBoatCleanupActivity(); this.cayNeuAct = new CayNeuActivity(); this.shrineAct = new ShrineSweepActivity(); this.ongDoAct = new OngDoCalligraphyActivity(); this.beBiRun = new BeBiPinwheelRunController();
  }
  /** Lazily initializes outdoor Day 23 3D props, Mom & Dad companions, and NPCs once active. */
  ensureInitialized() {
    if (this.initialized) return; this.initialized = true;
    this.marketProps = Day23MarketPropsFactory.build(this.scene); this.villageProps = Day23VillagePropsFactory.build(this.scene);
    this.npcs = Day23VillageNpcsAndSpots.spawnAll(this.scene);
    this.marketCrowd = new Day23MarketCrowdController(this.scene, this.env);
    this.momCompanion = new Day23MomMarketCompanion(this.scene, this.playerCtrl, this.hud);
    this.dadCompanion = new Day23DadBambooCompanion(this.scene, this.playerCtrl, this.dialogue, this.hud);
    this.photoEscort = new Day23PhotoEscortController({ getFamilyNpcs: () => [this.momCompanion?.mom, this.dadCompanion?.dad], playerCtrl: this.playerCtrl, dialogue: this.dialogue, hud: this.hud, momCompanion: this.momCompanion });
    this.photoService = new Day23PhotoCaptureService({ scene: this.scene, env: this.env, playerCtrl: this.playerCtrl, dialogue: this.dialogue, hud: this.hud, momCompanion: this.momCompanion, escortCtrl: this.photoEscort });
    this.familyGathering = new Day23CayNeuFamilyGatheringController({ scene: this.scene, env: this.env, playerCtrl: this.playerCtrl, dialogue: this.dialogue, hud: this.hud, questManager: this.questManager, dadCompanion: this.dadCompanion, photoService: this.photoService });
    this.marketProps.root.visible = true; this.villageProps.root.visible = true;
  }
  /** Returns true while any outdoor Day 23 mini-game or embodied side action is active. */
  isBusy() { return this.marketAct.isActive || this.carpAct.isActive || this.jossBurnAct.isActive || this.boatCleanupAct.isActive || Boolean(this.cayNeuAct.mode) || this.shrineAct.isActive || this.ongDoAct.isActive || this.sideAct.isBusy() || Boolean(this.photoService?.isActive) || this.familyGathering?.isActive; }
  /** Updates Mom & Dad companions, carp tail-wagging, bobbing litter, banners & interaction spots. */
  update(dt, playerPose, isOverview = false) {
    if (!day23State.isDay23 || !playerPose) return;
    this.ensureInitialized();
    const now = performance.now() * 0.001, distMarket = Math.hypot(playerPose.x + 56, playerPose.z - 8), distRiver = Math.hypot(playerPose.x - 45, playerPose.z - 55), distHome = Math.hypot(playerPose.x, playerPose.z + 10);
    this.marketProps.root.visible = isOverview || distMarket <= 54;
    if (distMarket <= 36) for (const opt of this.marketProps.carpOptions) opt.userData.fishList.forEach((f, i) => { f.userData.ang += dt * f.userData.spd; f.position.set(Math.cos(f.userData.ang) * 0.14, 0.10, Math.sin(f.userData.ang) * 0.14); f.rotation.y = -f.userData.ang; if (f.userData.tailPivot) f.userData.tailPivot.rotation.y = Math.sin(now * 9 + i) * 0.35; });
    if (distRiver <= 58) this.villageProps.litter.forEach((lt, i) => { if (lt.visible) lt.position.y = 0.16 + Math.sin(now * 2.4 + i) * 0.025; });
    if (distHome <= 38) {
      (this.villageProps.cayNeu.banner?.userData?.streamers || []).forEach((st, i) => { st.rotation.z = Math.sin(now * 2.5 + i) * 0.09; });
      (this.villageProps.cayNeu.flags?.userData?.pennants || []).forEach((p, i) => { p.rotation.z = Math.sin(now * 3.1 + i * 0.7) * 0.14; });
      if (this.villageProps.cayNeu.chime) this.villageProps.cayNeu.chime.rotation.z = Math.sin(now * 2.2) * 0.07;
      if (this.villageProps.homePinwheel.visible) this.villageProps.homePinwheel.userData.rotor.rotation.z += dt * 4.5;
    }
    this.cayNeuAct.playAmbientChime?.(dt, playerPose);
    if (this.npcs.beBi.group.visible && this.npcs.beBi.pinwheelRotor) this.npcs.beBi.pinwheelRotor.rotation.z += dt * 5.0;
    this.villageProps.cayNeu.root.visible = day23State.bambooDelivered || day23State.cayNeuErected;
    if (day23State.bambooSelected) { this.villageProps.bambooStalks[1].visible = false; this.villageProps.bambooStalks.forEach((st) => { if (st.children[1]) st.children[1].visible = false; }); }
    const pauseMom = Boolean(this.photoEscort.isPausedForNpc(this.momCompanion.mom) || this.photoService?.isPausingMom());
    const pauseDad = Boolean(this.photoEscort.isPausedForNpc(this.dadCompanion.dad) || this.familyGathering?.isControllingDad() || this.isBusy());
    this.photoService.stationLocked = Boolean(this.familyGathering?.ownsPhotographer());
    for (const npc of this.detailNpcs ??= [...this.marketCrowd._allNpcs, ...Object.values(this.npcs)]) npc?.familyRig?.updateDetail?.(this.env.camera.position, npc);
    this.marketCrowd.update(dt, playerPose, this.playerCtrl, isOverview);
    this.momCompanion.update(dt, playerPose, this.isBusy() && !this.marketAct.isActive, pauseMom);
    this.dadCompanion.update(dt, playerPose, pauseDad);
    // Carry and ritual controllers can override the normal walk pose.
    const dad = this.dadCompanion.dad;
    if (dad?.group.visible && day23State.bambooSelected) dad.familyRig?.sync(dad);
    this.photoEscort.update(dt, playerPose, (spot, npc) => this.photoService.beginPoseCapture(spot, npc));
    const prefPhotoId = day23State.carpReleased ? "pond" : "market";
    (this.villageProps.photoSpots || []).forEach((s) => { if (s.ring) s.ring.visible = !this.photoService.stationLocked && s.id === prefPhotoId; });
    if (this.villageProps.jossBurner?.guideRing) this.villageProps.jossBurner.guideRing.visible = Boolean(day23State.kitchenAltarDone && !day23State.jossPaperBurned && !this.jossBurnAct.isActive);
    this.photoService.update(dt, this.env.camera, playerPose, this.villageProps.photoSpots, prefPhotoId);
    this.familyGathering?.updateBackground(dt, playerPose, this.env.camera);
    if (!this.boatCleanupAct.isActive) RiverBoatBoardingHelper.updateWaitingBoatman(dt, this.scene.userData.riverBoat, this.npcs.laiDo, playerPose);
    if (this.sideAct.isBusy()) { this.sideAct.update(dt); return; }
    if (this.isBusy()) { this.marketAct.update(dt, this.env.camera); this.carpAct.update(dt, this.env.camera); this.jossBurnAct.update(dt, this.env.camera); this.boatCleanupAct.update(dt, this.env.camera); this.cayNeuAct.update(dt, this.env.camera); dad?.familyRig?.sync(dad); this.shrineAct.update(dt, this.env.camera); this.ongDoAct.update(dt, this.env.camera); this.familyGathering?.update(dt, this.env.camera); return; }
    if (this.dialogue.isOpen || this.playerCtrl.posture !== "stand") { this.beBiRun.update(dt); this.activeSpot = null; return; }
    const spots = [this.familyGathering?.getSpot(playerPose), this.photoEscort.getPromptSpot(playerPose), this.momCompanion.getSpot(playerPose), this.dadCompanion.getSpot(playerPose), this.photoService.getSpot(playerPose)];
    this.activeSpot = Day23VillageNpcsAndSpots.findSpotAndUpdateNpcs(dt, playerPose, this.npcs, this.villageProps, this.playerCtrl, spots, isOverview);
    Day23VillageNpcsAndSpots.resolveDynamicActors(this.playerCtrl, this.momCompanion?.mom, this.photoService, this.dadCompanion?.dad); this.beBiRun.update(dt);
  }

  /** Handles [Q] hand-holding escort grab/release when seeking or guiding a relative for photos. */
  handleEscortKey() { return Boolean(day23State.isDay23 && !this.dialogue.isOpen && !this.isBusy() && !this.playerCtrl.isIndoor && this.photoEscort?.handleQKey(this.playerCtrl?.getPlayerPose())); }
  /** Dispatches embodied 3D mini-game, companion dialogue, or side action for active spot. */
  handleInteract() { return (!day23State.isDay23 || !this.activeSpot || this.dialogue.isOpen || this.isBusy() || this.playerCtrl.isIndoor) ? false : Day23OutdoorActionDispatcher.handle(this, this.activeSpot); }
  /** Shifts village lighting, sky dome, and water shaders to golden Tet afternoon sunset after raising the Cay Neu. */
  applySunsetLighting() {
    if (this.env.setSunsetMode) { this.env.setSunsetMode(); return; }
    this.env.scene.background.setHex(0xf6c28b); this.env.scene.fog.color.setHex(0xf6c28b); this.env.sunLight.color.setHex(0xffb36b); this.env.sunLight.intensity = 1.65; this.env.hemiLight.intensity = 0.85;
  }
}
