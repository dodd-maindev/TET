import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23SideQuestDialogues } from "../../domain/day23/Day23SideQuestDialogues.js";
import { Day23CompanionDialogues } from "../../domain/day23/Day23CompanionDialogues.js";
import { Day23VillagePropsFactory } from "../../infrastructure/day23/Day23VillagePropsFactory.js";
import { Day23DadBambooCompanion } from "./Day23DadBambooCompanion.js";
import { RiverBoatBoardingHelper } from "./RiverBoatBoardingHelper.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Dispatches embodied Day 23 outdoor F-key interactions across stalls, river dock, Be Bi, and Dad.
 */
export class Day23OutdoorActionDispatcher {
  /** Handles the selected outdoor spot interaction cleanly and returns true when handled. */
  static handle(coord, s) {
    const name = coord.playerCtrl.playerName || "con", cam = coord.env.camera;
    if (s.type === "escort-grab") return false;
    if (s.type === "mom-market") { coord.momCompanion.interact(coord.dialogue); return true; }
    if (s.type === "dad-home-bamboo") { coord.dadCompanion.interact(coord.dialogue); return true; }
    if (s.type === "dad-pond-photo") { this.handleDadPondPhoto(coord, name); return true; }
    if (s.type === "stall" && !day23State.talkedMomAtMarketGate) { coord.hud.show(i18n.pick("💬 Mẹ đang xách làn vẫy gọi ngay trước Cổng Chợ Tết kìa — ra nghe Mẹ dặn dò trước nhé!", "💬 Mom is waving right before the Market Gate—talk to her first!"), 10); setTimeout(() => coord.hud.hide(), 2400); return true; }
    if (s.type === "stall") coord.marketAct.start({ stallType: s.key, options: { carp: coord.marketProps.carpOptions, crowns: coord.marketProps.crownOptions, flowers: coord.marketProps.flowerOptions }[s.key], camera: cam, playerCtrl: coord.playerCtrl, hudBanner: coord.hud, questManager: coord.questManager });
    else if (s.type === "cu-them") { coord.playerCtrl.animState?.triggerBow(); coord.npcs.cuThem.setTalking(true); coord.dialogue.startDialogue(Day23SideQuestDialogues.getCuThemLines(name), () => { coord.npcs.cuThem.setTalking(false); day23State.hasGrandmaFlower = true; if (day23State.marketCash >= 30000) { day23State.marketCash -= 30000; coord.hud.show(i18n.pick(`💵 Gửi Cụ Thêm 30.000đ mua cơi trầu biếu Bà (còn ${Math.round(day23State.marketCash / 1000)}k)`, `💵 Paid 30k VND to Grandma Them (${Math.round(day23State.marketCash / 1000)}k left)`), 100); setTimeout(() => coord.hud.hide(), 2600); } }); }
    else if (s.type === "burn-joss") coord.jossBurnAct.start({ camera: cam, playerCtrl: coord.playerCtrl, jossBurner: coord.villageProps.jossBurner, hudBanner: coord.hud, onComplete: () => coord.questManager?.completeQuest("d23-burn-joss") });
    else if (s.type === "carp-release") { if (!day23State.jossPaperBurned) { coord.hud.show(i18n.pick("🔥 Hãy ra chậu hóa vàng ngoài góc sân hóa bộ Mũ Áo Hia trước rồi hẵng đi thả cá nhé!", "🔥 Burn the paper robes at the courtyard brazier first before releasing the carp!"), 10); setTimeout(() => coord.hud.hide(), 2800); return true; } if (!day23State.carpPickedFromAltar) { coord.hud.show(i18n.pick("🐟 Hãy vào Ban Thờ Gia Tiên bưng chậu cá chép đỏ xuống trước khi ra sông thả nhé!", "🐟 Pick up the red carp basin from your home altar first!"), 10); setTimeout(() => coord.hud.hide(), 2600); return true; } coord.carpAct.start({ villageScene: coord.scene, camera: cam, playerCtrl: coord.playerCtrl, riverCarp: coord.villageProps.releasedCarp, hudBanner: coord.hud, onComplete: () => coord.questManager?.completeQuest("d23-release-carp") }); }
    else if (s.type === "bamboo") { if (!coord.dadCompanion?.isAtBambooGrove()) { coord.hud.show(i18n.pick("🚶 Đợi Bố đi tới Rừng Tre rồi hai bố con cùng chọn tre nhé!", "🚶 Wait for Dad to arrive at the Bamboo Grove first!"), 10); setTimeout(() => coord.hud.hide(), 2400); return true; } coord.cayNeuAct.startBambooSelect({ camera: cam, playerCtrl: coord.playerCtrl, stalks: coord.villageProps.bambooStalks, boNpc: coord.dadCompanion?.dad, dialogue: coord.dialogue, hudBanner: coord.hud }); }
    else if (s.type === "cay-neu") coord.cayNeuAct.startErectCayNeu({ camera: cam, playerCtrl: coord.playerCtrl, cayNeu: coord.villageProps.cayNeu, boNpc: coord.dadCompanion?.dad, hudBanner: coord.hud, onErected: () => coord.applySunsetLighting(), onComplete: () => this.launchCayNeuDadPhoto(coord, name) });
    else if (s.type === "ong-do") coord.ongDoAct.startQuiz({ scene: coord.scene, camera: cam, playerCtrl: coord.playerCtrl, ongDoNpc: coord.npcs.ongDo, dialogue: coord.dialogue, hudBanner: coord.hud });
    else if (s.type === "shrine") coord.shrineAct.start({ villageScene: coord.scene, camera: cam, playerCtrl: coord.playerCtrl, leaves: coord.villageProps.banyanLeaves, staticBroom: coord.villageProps.shrineBroom, hudBanner: coord.hud });
    else if (s.type === "pinwheel-cry") this.talkCryingBeBi(coord, name);
    else if (s.type === "pinwheel-pick") coord.sideAct.playPinwheelPickup({ playerCtrl: coord.playerCtrl, pinwheelMesh: coord.villageProps.droppedPinwheel, onDone: () => { day23State.pinwheelPicked = true; coord.villageProps.droppedPinwheel.visible = false; coord.hud.show(i18n.pick("🌀 Đã nhặt chong chóng tre! Mang về cho Bé Bi nhé.", "🌀 Picked up pinwheel! Return it to Little Bi."), 100); setTimeout(() => coord.hud.hide(), 2400); } });
    else if (s.type === "pinwheel-give") coord.sideAct.playGivePinwheel({ scene: coord.scene, playerCtrl: coord.playerCtrl, beBiNpc: coord.npcs.beBi, makePinwheelFn: (sc) => Day23VillagePropsFactory.makePinwheel(sc), onDone: () => { coord.npcs.beBi.setTalking(true); coord.dialogue.startDialogue(Day23SideQuestDialogues.getKidPinwheelLines(name), () => { coord.npcs.beBi.setTalking(false); day23State.pinwheelReturned = true; coord.beBiRun.start({ beBiNpc: coord.npcs.beBi, homePinwheel: coord.villageProps.homePinwheel, collisionSystem: coord.playerCtrl.collisionSystem, hud: coord.hud }); tetClockService.awardBonus("d23-pinwheel", 1, "Giúp bé hàng xóm giữ nụ cười Tết", "Returned kid's pinwheel"); }); } });
    else if (s.type === "boatman") this.talkBoatman(coord, name);
    else if (s.type === "boat-cleanup") coord.boatCleanupAct.start({ scene: coord.scene, boat: coord.scene.userData.riverBoat, litter: coord.villageProps.litter, playerCtrl: coord.playerCtrl, boatmanNpc: coord.npcs.laiDo, hudBanner: coord.hud });
    else if (s.type === "cay-neu-photo-join") coord.familyGathering.beginPhotoPose();
    else if (s.type === "cay-neu-story-sit") coord.familyGathering.beginStorySit();
    else if (s.type === "photo") { if (s.spot?.id === "pond" && coord.dadCompanion?.pondWalkMode === "in") this.talkPhotographerWaitingForDad(coord); else coord.photoService.startSession(s.spot); }
    return true;
  }

  /** Prompts player to step beside Dad on the bridge carpet instead of asking solo vs family. */
  static talkPhotographerWaitingForDad(coord) {
    coord.playerCtrl.animState?.triggerBow(); coord.photoService.npc.setTalking(true);
    const lines = [{ speaker: i18n.pick("Bác Phó Nháy", "Village Photographer"), text: i18n.pick("Bố cháu đang đứng đợi trên cầu rồi đấy, cháu bước lên thảm đỏ đứng cạnh bố đi rồi bác bấm máy cho hai bố con một kiểu!", "Your Dad is already waiting on the bridge—step onto the red carpet beside him and I'll snap a portrait of you two!") }];
    coord.dialogue.startDialogue(lines, () => coord.photoService.npc.setTalking(false));
  }

  /** Plays Be Bi's crying story (or hint reminder) and drops the pinwheel into the village. */
  static talkCryingBeBi(coord, name) {
    coord.playerCtrl.animState?.triggerBow(); coord.npcs.beBi.setTalking(true);
    const lines = day23State.pinwheelQuestStarted ? Day23CompanionDialogues.getKidPinwheelReminderLines(name) : Day23CompanionDialogues.getKidPinwheelCryLines(name);
    coord.dialogue.startDialogue(lines, () => {
      coord.npcs.beBi.setTalking(false); day23State.pinwheelQuestStarted = true;
      if (coord.villageProps?.droppedPinwheel && !day23State.pinwheelPicked) coord.villageProps.droppedPinwheel.visible = true;
      coord.hud.show(i18n.pick("🌀 Hãy đi tìm chiếc chong chóng tre của Bé Bi rơi đâu đó quanh Làng Tết nhé!", "🌀 Search around the Tet Village for Little Bi's lost bamboo pinwheel!"), 10);
      setTimeout(() => coord.hud.hide(), 3000);
    });
  }

  /** Handles Boatman pre-carp chat, cleanup invitation, and post-dock completion reward. */
  static talkBoatman(coord, name) {
    coord.playerCtrl.animState?.triggerBow(); coord.npcs.laiDo.setTalking(true);
    const wasAccepted = day23State.boatCleanupAccepted, doneAll = wasAccepted && day23State.litterCleaned >= 6 && !day23State.riverCleaned;
    const lines = !day23State.carpReleased ? Day23SideQuestDialogues.getBoatmanEarlyChatLines(name) : (doneAll || day23State.riverCleaned) ? Day23SideQuestDialogues.getBoatmanCleanRiverLines(name) : Day23SideQuestDialogues.getBoatmanStoryLines(name, (ok) => { if (ok) day23State.boatCleanupAccepted = true; });
    coord.dialogue.startDialogue(lines, () => {
      coord.npcs.laiDo.setTalking(false);
      if (!wasAccepted && day23State.boatCleanupAccepted) RiverBoatBoardingHelper.startBoatmanWalkToBoat(coord.npcs.laiDo);
      if (doneAll) { day23State.riverCleaned = true; tetClockService.awardBonus("d23-river-clean", 1, "Giữ sạch dòng sông quê", "Kept Village River Clean"); }
    });
  }

  /** Offers Dad's optional Carp Pond Father-Child portrait before continuing to Bamboo Grove. */
  static handleDadPondPhoto(coord, name) {
    let want = false; coord.dadCompanion.dad.setTalking(true);
    coord.dialogue.startDialogue(Day23CompanionDialogues.getDadPondPhotoInviteLines(name, (ok) => { want = ok; }), () => {
      coord.dadCompanion.dad.setTalking(false);
      const pondSpot = coord.villageProps?.photoSpots?.find((p) => p.id === "pond");
      if (want && pondSpot) {
        coord.hud?.show(i18n.pick("🚶 Đi bộ theo Bố ra thảm đỏ trên cầu Ao Cá Thủy Đình để chụp ảnh nhé!", "🚶 Walk with Dad onto the Carp Pond bridge carpet for your photo!"), 15);
        setTimeout(() => coord.hud?.hide(), 3500);
        coord.dadCompanion.startWalkToPondPhoto(pondSpot, (sp) => coord.photoService.beginPoseCapture(sp, coord.dadCompanion.dad, () => coord.dadCompanion.startWalkFromPondPhoto()));
      } else coord.dadCompanion.resumeAfterPondPhoto();
    });
  }

  /** Prompts player to go inside and call Grandpa, Grandma & Mom out to the sunset Cay Neu. */
  static launchCayNeuDadPhoto(coord, name) {
    coord.dadCompanion.dad.setTalking(true);
    coord.dialogue.startDialogue(Day23CompanionDialogues.getDadCallFamilyForCayNeuLines(name), () => {
      coord.dadCompanion.dad.setTalking(false); day23State.emit();
    });
  }
}
