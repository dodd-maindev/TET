import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23SideQuestDialogues } from "../../domain/day23/Day23SideQuestDialogues.js";
import { Day23CompanionDialogues } from "../../domain/day23/Day23CompanionDialogues.js";
import { Day23KitchenPropsFactory } from "../../infrastructure/day23/Day23KitchenPropsFactory.js";
import { Day23MomMarketCompanion } from "./Day23MomMarketCompanion.js";
import { MorningBreakfastActivity } from "./MorningBreakfastActivity.js";
import { StoveScrubActivity } from "./StoveScrubActivity.js";
import { KitchenGodOfferingActivity } from "./KitchenGodOfferingActivity.js";
import { Day23EveningSleepActivity } from "./Day23EveningSleepActivity.js";
import { Day23SideActionHelper } from "./Day23SideActionHelper.js";
import { TakeCarpFromAltarActivity } from "./TakeCarpFromAltarActivity.js";
import { Day23IndoorFamilyExitHelper } from "./Day23IndoorFamilyExitHelper.js";
import { IndoorAmbientInteractionService } from "../interior/IndoorAmbientInteractionService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
/** Manages Day 23 indoor quests, shared everyday home interactions & live NPC chore labels. */
export class Day23IndoorController {
  /** Initializes Day 23 mini-game controllers and shared indoor ambient interaction service. */
  constructor(ambient = new IndoorAmbientInteractionService()) { Object.assign(this, { breakfastAct: new MorningBreakfastActivity(), scrubAct: new StoveScrubActivity(), offeringAct: new KitchenGodOfferingActivity(), takeCarpAct: new TakeCarpFromAltarActivity(), eveningAct: new Day23EveningSleepActivity(), sideAct: new Day23SideActionHelper(), ambient, props: null, rightOfferingsGroup: null, activeSpot: null, momDoorBasket: null, onRoutinesReady: null }); }
  /** Moves family NPCs cleanly from breakfast to chores & enables 24 living daily routines. */
  positionPostBreakfast(indoorNpcs = [], walk = false) {
    if (!indoorNpcs?.length) return;
    const [mom, grandma, grandpa, dad] = indoorNpcs, boughtAll = day23State.hasCarp && day23State.hasCrowns && day23State.hasFlowers, outGather = day23State.familyCalledForCayNeu && !day23State.heardGrandpaStory;
    this.momDoorBasket = Day23MomMarketCompanion.syncIndoorMom(mom, this.props, this.momDoorBasket, walk, boughtAll);
    if (outGather && mom) mom.group.visible = false; if (mom) mom.lockRoutine = !boughtAll || !mom.group.visible;
    if (grandma) { grandma.group.visible = !outGather; grandma.lockRoutine = outGather; if (!outGather && !this.onRoutinesReady) grandma.assignTask(1.52, -1.18, -Math.PI / 2, true, walk ? [[9.65, 0], [5.4, 0], [4.2, -1.55], [2.55, -2.15], [1.12, -2.15], [1.12, -1.18]] : [], 0.56, { label: "đang ngồi uống trà", anim: "sip", prop: "cup" }); }
    if (grandpa) { grandpa.group.visible = !outGather; grandpa.lockRoutine = outGather; if (!outGather && !this.onRoutinesReady) grandpa.assignTask(-1.52, -1.18, Math.PI / 2, true, walk ? [[5.4, 1.2], [4.2, -1.55], [2.55, -2.15], [-1.12, -2.15], [-1.12, -1.18]] : [], 0.56, { label: "đang ngồi uống trà", anim: "sip", prop: "cup" }); }
    if (dad) { dad.group.visible = !(day23State.carpReleased && !day23State.dadCayNeuPhotoDone); dad.lockRoutine = !dad.group.visible; if (dad.group.visible && !this.onRoutinesReady) dad.assignTask(2.2, -2.8, 0, false, walk ? [[5.4, 0], [4.2, -1.55], [2.55, -2.15]] : [], 0.46, { label: "đang sửa soạn đón Tết", anim: "idle", prop: "none" }); }
    this.onRoutinesReady?.(indoorNpcs);
  }
  /** Configures interior lighting and builds Day 23 indoor props with altar wing sync. */
  setupInterior(interiorScene, roomRefs, indoorNpcs) {
    (roomRefs.feastItems || []).forEach((f) => { f.visible = false; });
    const m = day23State.phase === "morning"; interiorScene.background?.setHex(m ? 0x2b1911 : 0x1d100b);
    if (roomRefs.mainLight) roomRefs.mainLight.intensity = m ? 20 : 16; if (roomRefs.bedroomLight) roomRefs.bedroomLight.intensity = m ? 15 : 12; if (roomRefs.moonLight) roomRefs.moonLight.intensity = 0;
    this.roomRefs = roomRefs; this.momDoorBasket = null; this.props = Day23KitchenPropsFactory.build(interiorScene); this.rightOfferingsGroup = interiorScene.userData.rightTetOfferingsGroup || null;
    if (this.rightOfferingsGroup) this.rightOfferingsGroup.visible = !(day23State.stoveCleaned || day23State.kitchenAltarDone);
    const [mom, grandma, grandpa, dad] = indoorNpcs;
    if (!day23State.breakfastDone) { indoorNpcs.forEach((n) => { if (n) n.lockRoutine = true; }); mom?.assignTask(8.35, 0.35, 0, false, [], 0.46, { label: "đang dọn xôi gấc bữa sáng", anim: "arrange", prop: "bowl" }); [grandma, grandpa, dad].forEach((n) => { if (n) { n.currentChoreLabel = ""; n.currentChoreAnim = "idle"; n.setChoreProp("none"); } }); grandma?.sitAtTable(9.12, 1.80, -Math.PI / 2, 0.46); grandpa?.sitAtTable(6.28, 1.80, Math.PI / 2, 0.46); dad?.sitAtTable(7.25, 0.78, 0, 0.46); } else this.positionPostBreakfast(indoorNpcs, false);
    const callReady = day23State.cayNeuErected && !day23State.familyCalledForCayNeu;
    if (callReady) [mom, grandma, grandpa].forEach((n) => n?.setSpecialHint(true));
    if (day23State.phase === "sunset" && !day23State.heardGrandpaStory && !callReady) grandpa?.setSpecialHint(true);
    if (day23State.hasGrandmaFlower && !day23State.grandmaFlowerGiven && !callReady) grandma?.setSpecialHint(true);
  }
  /** Returns true while any Day 23 quest or shared ambient indoor activity owns the player/camera. */
  isBusy() { return this.breakfastAct.isActive || this.scrubAct.isActive || this.offeringAct.isActive || this.takeCarpAct.isActive || Boolean(this.eveningAct.mode) || this.sideAct.isBusy() || this.ambient.isBusy(); }
  /** Updates active mini-games and merges Day 23 quests with all everyday indoor furniture & NPC spots. */
  update(dt, camera, playerPose, playerCtrl, indoorNpcs, dialogue, roomRefs = null) {
    if (roomRefs) this.roomRefs = roomRefs;
    const now = performance.now() * 0.006, mom = indoorNpcs?.[0];
    if (this.momDoorBasket?.visible && mom?.limbs?.leftArm) { mom.limbs.leftArm.rotation.z = 0.22; this.momDoorBasket.rotation.x = -mom.limbs.leftArm.rotation.x * 0.72; }
    (this.props?.fishList || []).forEach((f, i) => { if (f.userData.tailPivot) f.userData.tailPivot.rotation.y = Math.sin(now * 2 + i) * 0.25; });
    if (this.props?.altarGroup) this.props.altarGroup.visible = Boolean(day23State.stoveCleaned || day23State.kitchenAltarDone);
    if (this.rightOfferingsGroup) this.rightOfferingsGroup.visible = !(day23State.stoveCleaned || day23State.kitchenAltarDone);
    if (this.sideAct.isBusy()) { this.sideAct.update(dt); return; }
    Day23IndoorFamilyExitHelper.update(indoorNpcs);
    if (this.isBusy()) { this.breakfastAct.update(dt, camera); this.scrubAct.update(dt, camera); this.offeringAct.update(dt, camera); this.takeCarpAct.update(dt, camera); this.eveningAct.update(dt, camera); this.ambient.update(dt, camera); return; }
    if (!playerPose || dialogue.isOpen) return;
    if (playerCtrl.posture !== "stand") { dialogue.setPrompt(i18n.pick("Đứng dậy (Hoặc nhấn WASD)", "Stand up (Or press WASD)")); this.activeSpot = { type: "stand" }; return; }
    let best = null, minD = Infinity;
    for (const npc of indoorNpcs) {
      if (!npc.group.visible) continue;
      const d = Math.hypot(playerPose.x - npc.group.position.x, playerPose.z - npc.group.position.z);
      if (d < 2.45 && d < minD) {
        minD = d; const callFam = day23State.cayNeuErected && !day23State.familyCalledForCayNeu && npc.role !== "dad", special = !callFam && npc.role === "grandma" && day23State.hasGrandmaFlower && !day23State.grandmaFlowerGiven, story = !callFam && !day23State.familyCalledForCayNeu && npc.role === "grandpa" && day23State.cayNeuErected && !day23State.heardGrandpaStory;
        best = { type: "npc", npc, callFam, special, story, label: callFam ? i18n.pick("Gọi Ông, Bà và Mẹ ra sân chụp ảnh bên Cây Nêu", "Call Grandpa, Grandma & Mom to Cay Neu") : special ? i18n.pick("Tặng hoa cúc & trầu cau cho Bà", "Present marigolds & betel to Grandma") : story ? i18n.pick("Ngồi nghe Ông kể Sự Tích Cây Nêu Ngày Tết", "Hear Grandpa's Cay Neu Legend") : this.ambient.formatNpcLabel(npc) };
      }
    }
    const boughtAll = day23State.hasCarp && day23State.hasCrowns && day23State.hasFlowers;
    const spots = [
      !day23State.breakfastDone && { type: "breakfast", prio: true, x: 7.7, z: 1.8, r: 3.15, label: i18n.pick("Ngồi vào mâm xới & ăn xôi gấc cùng cả nhà", "Sit & serve Xoi Gac breakfast") },
      boughtAll && !day23State.stoveCleaned && { type: "scrub", prio: true, x: 7.6, z: -4.85, r: 2.6, label: i18n.pick("Lau sạch bóng mặt bếp trước giờ cúng", "Scrub kitchen stove clean") },
      day23State.stoveCleaned && !day23State.kitchenAltarDone && { type: "altar23", prio: true, x: 7.70, z: 1.80, r: 3.25, label: i18n.pick("Bày mâm lễ & thắp hương Táo Quân", "Arrange offering tray & light incense") },
      day23State.kitchenAltarDone && !day23State.carpPickedFromAltar && !day23State.carpReleased && { type: "take-carp", prio: true, x: 0.75, z: -4.25, r: 2.85, label: i18n.pick("Bưng chậu cá chép đỏ từ ban thờ mang ra sông thả", "Take red carp basin from altar to river") },
      day23State.heardGrandpaStory && { type: "sleep23", prio: true, x: -7.1, z: -3.5, r: 3.0, label: i18n.pick("Lên phòng đi ngủ (Kết thúc Ngày 23)", "Go to sleep (Finish Day 23)") },
      ...this.ambient.getAmbientSpots(this.roomRefs),
    ].filter(Boolean);
    for (const s of spots) { const d = Math.hypot(playerPose.x - s.x, playerPose.z - s.z); if (d < s.r && (d < minD || s.prio)) { minD = s.prio ? -1 : d; best = s; } }
    this.activeSpot = best; dialogue.setPrompt(best ? best.label : null); }
  /** Launches the Day 23 quest, shared ambient furniture/ritual action, or chore-aware NPC chat. */
  interact({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, questManager, loadingScreen, roomRefs = null, hud, onExitToYard = null }) {
    if (!this.activeSpot || dialogue.isOpen || this.isBusy()) return;
    const s = this.activeSpot, name = playerCtrl.playerName || "con", boughtAll = day23State.hasCarp && day23State.hasCrowns && day23State.hasFlowers;
    if (s.type === "stand") { playerCtrl.standUp(); return; }
    dialogue.setPrompt(null);
    if (this.ambient.handleInteract(s, { interiorScene, camera, playerCtrl, roomRefs: roomRefs || this.roomRefs, hud })) return; playerCtrl.cameraLockedByActivity = true;
    if (s.type === "breakfast") this.breakfastAct.start({ interiorScene, camera, playerCtrl, indoorNpcs, kitchenProps: this.props, dialogue, hudBanner: hud, onPostBreakfast: (n, w) => this.positionPostBreakfast(n, w), onComplete: () => { playerCtrl.cameraLockedByActivity = false; questManager?.completeQuest("d23-morning-family"); } });
    else if (s.type === "scrub") this.scrubAct.start({ camera, playerCtrl, momNpc: indoorNpcs?.[0], greasePatches: this.props?.greasePatches, hudBanner: hud, onComplete: () => { playerCtrl.cameraLockedByActivity = false; questManager?.completeQuest("d23-scrub-stove"); } });
    else if (s.type === "altar23") this.offeringAct.start({ interiorScene, camera, playerCtrl, altarGroup: this.props?.altarGroup, offeringItems: this.props?.offeringItems, trayMeta: this.props?.trayMeta, dialogue, hudBanner: hud, onComplete: () => { playerCtrl.cameraLockedByActivity = false; questManager?.completeQuest("d23-kitchen-altar"); } });
    else if (s.type === "take-carp") this.takeCarpAct.start({ interiorScene, camera, playerCtrl, carpItem: this.props?.offeringItems?.find((x) => x.id === "carp"), hudBanner: hud });
    else if (s.type === "sleep23") this.eveningAct.startNightSleep({ camera, playerCtrl, roomRefs: roomRefs || this.roomRefs, newMomPhoto: this.props?.newMomPhoto, hudBanner: hud, loadingScreen, onComplete: () => questManager?.completeQuest("d23-evening-rest") });
    else if (s.type === "npc") {
      playerCtrl.cameraLockedByActivity = false; s.npc.setTalking(true);
      if (s.callFam) dialogue.startDialogue(Day23CompanionDialogues.getCallFamilyInsideLines(name), () => { s.npc.setTalking(false); indoorNpcs.forEach((n) => n?.setSpecialHint(false)); day23State.familyCalledForCayNeu = true; day23State.emit(); Day23IndoorFamilyExitHelper.startWalkOut(indoorNpcs, hud); });
      else if (s.special) this.sideAct.playGiveGrandmaFlowers({ scene: interiorScene, playerCtrl, grandmaNpc: s.npc, vaseMesh: this.props?.grandmaVase, onDone: () => dialogue.startDialogue(Day23SideQuestDialogues.getGrandmaGiftReaction(name), () => { s.npc.setTalking(false); s.npc.setSpecialHint(false); day23State.grandmaFlowerGiven = true; tetClockService.awardBonus("d23-grandma-flower", 1, "Hiếu thảo với Bà Nội", "Sweet gift for Grandma"); }) });
      else if (s.story) this.eveningAct.startGrandpaStory({ camera, playerCtrl, dialogue, hudBanner: hud, onComplete: () => s.npc.setSpecialHint(false) });
      else dialogue.startDialogue(s.npc.role === "mom" && day23State.breakfastDone && !boughtAll ? [{ speaker: "Mẹ", text: "Mẹ xách làn đợi sẵn ở cửa rồi đây, trong nhà có Bố với Ông Bà lo bếp núc — con nhấn [E] ra sân hai mẹ con mình đi Chợ Tết nhé!", enText: "I have our baskets ready by the door! Dad and your grandparents have home covered—press [E] to step outside to the Tet Market with me!" }] : this.ambient.getChoreBanter(s.npc, name), () => s.npc.setTalking(false));
    }
  }
}
