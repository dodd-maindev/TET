import { readDialogue } from "../../domain/dialogue/scene.js";
import { sofaSpot } from "../../domain/TeaRoom.js";
import { Day22FamilyDialogue } from "../../domain/day22/Day22FamilyDialogue.js";
import { Day22HiddenTasksDialogue } from "../../domain/day22/Day22HiddenTasksDialogue.js";
import { Day22MiniGamePresenter } from "../../presentation/Day22MiniGamePresenter.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { HomeFamilySpawner } from "./HomeFamilySpawner.js";
import { SinkWashActivity } from "./SinkWashActivity.js";
import { ChopstickDinnerActivity } from "./ChopstickDinnerActivity.js";
import { TeaGiftActivity } from "./TeaGiftActivity.js";
import { ClearTableActivity } from "./ClearTableActivity.js";
import { AltarIncenseActivity } from "./AltarIncenseActivity.js";
import { WardrobeStorageActivity } from "./WardrobeStorageActivity.js";
import { Day22BedroomCutscene } from "./Day22BedroomCutscene.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23IndoorController } from "../day23/Day23IndoorController.js";
import { IndoorAmbientInteractionService } from "./IndoorAmbientInteractionService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Coordinates Day 22 3D activities: Sink wash, Chopstick dinner, Altar incense, Wardrobe & Sleep film.
 */
export class InteriorInteractionController {
  /** Initializes 3D activity controllers and interactive house spots. */
  constructor() {
    this.hud = new Day22MiniGamePresenter(); this.sinkActivity = new SinkWashActivity();
    this.dinnerActivity = new ChopstickDinnerActivity(); this.teaGiftActivity = new TeaGiftActivity();
    this.clearTableActivity = new ClearTableActivity();
    this.incenseActivity = new AltarIncenseActivity(); this.wardrobeActivity = new WardrobeStorageActivity();
    this.ambient = new IndoorAmbientInteractionService({ sinkActivity: this.sinkActivity, wardrobeActivity: this.wardrobeActivity, incenseActivity: this.incenseActivity, hud: this.hud });
    this.bedroomCutscene = new Day22BedroomCutscene(); this.day23Indoor = new Day23IndoorController(this.ambient);
    this.hasWashedHands = false; this.hasEatenDinner = false; this.hasGivenTeaGift = false; this.hasLitIncense = false;
    this.hasTurnedOffTv = false; this.hasStoredWardrobe = false; this.isTableCleared = false; this.momClearTimer = 0; this.momAtTable = false;
    this.spots = [
      { id: "sink", x: 10.1, z: -2.4, radius: 2.6, label: "Mở vòi rửa tay trước bữa cơm", type: "sink" },
      { id: "dinner", x: 7.7, z: 1.8, radius: 3.15, label: "Ngồi vào mâm cầm đũa gắp thức ăn cùng cả nhà", type: "dinner" },
      { id: "tea-table", x: 0.0, z: -0.55, radius: 3.25, label: "Ngồi uống trà & tặng quà Tết Ông Bà", type: "tea-gift" },
      { id: "sofa-l", x: -1.55, z: -0.6, radius: 2.15, label: "Ngồi ghế salon uống trà", type: "sit", seat: [-1.68, 0, -0.6], yaw: Math.PI / 2, box: [-2.02, -1.34, -1.53, 0.33] },
      { id: "sofa-r", x: 1.55, z: -0.6, radius: 2.15, label: "Ngồi ghế salon uống trà", type: "sit", seat: [1.68, 0, -0.60], yaw: -Math.PI / 2, box: [1.34, 2.02, -1.53, 0.33] },
      { id: "wardrobe", x: -9.5, z: 1.8, radius: 2.35, label: "Mở tủ cất quần áo vào tủ", type: "wardrobe" },
      { id: "bed", x: -7.1, z: -3.5, radius: 3.0, label: "Lên giường đi ngủ (Kết thúc Ngày 22)", type: "sleep" },
      { id: "desk", x: -6.4, z: 3.6, radius: 2.1, label: "Ngồi vào bàn học", type: "sit", seat: [-6.4, 0, 3.55], yaw: 0, box: [-6.66, -6.14, 3.28, 3.82] },
      { id: "altar", x: 0, z: -4.25, radius: 2.45, label: "Thắp hương tổ tiên", type: "altar" },
      { id: "tv-off", x: 2.45, z: -4.15, radius: 2.35, label: "Tắt TV phòng khách trước khi đi ngủ", type: "tv-off" },
    ];
    this.activeSpot = null;
  }

  /** Returns true when any 3D activity or cutscene is actively controlling the camera. */
  isBusyWith3dActivity() { return this.sinkActivity.isActive || this.dinnerActivity.isActive || this.teaGiftActivity.isActive || this.clearTableActivity.isActive || this.incenseActivity.isActive || this.wardrobeActivity.isActive || this.bedroomCutscene.isActive || this.day23Indoor.isBusy(); }
  /** Keep pointer ownership consistent even when a chapter supplies its own interactions. */
  syncCursor(playerCtrl, lockCursor) {
    if (this._mobilePad === undefined) this._mobilePad = document.getElementById("mobile-controls-layer");
    if (this._mobilePad && this._lastLockCursor !== lockCursor) {
      this._mobilePad.style.display = lockCursor ? "none" : "";
      this._lastLockCursor = lockCursor;
    }
    if (playerCtrl?.cameraRig) {
      playerCtrl.cameraRig.allowPointerLock = !lockCursor;
      if (this.wasCursorUnlocked && !lockCursor) playerCtrl.cameraRig.requestLock();
    }
    this.wasCursorUnlocked = lockCursor;
    if (lockCursor && document.pointerLockElement) document.exitPointerLock?.();
  }
  /** Updates active 3D activities/cutscenes, autonomous Mom dish-clearing, or nearby [F] interaction prompt. */
  update(dt, camera, playerPose, playerCtrl, indoorNpcs, dialogue, roomRefs = null, portalId = "character-home") {
    this.syncCursor(playerCtrl, this.isBusyWith3dActivity() || dialogue.isOpen);
    if (day23State.isDay23 && portalId === "character-home") {
      this.day23Indoor.update(dt, camera, playerPose, playerCtrl, indoorNpcs, dialogue, roomRefs); return;
    }
    if (this.isBusyWith3dActivity()) {
      this.sinkActivity.update(dt, camera); this.dinnerActivity.update(dt, camera); this.teaGiftActivity.update(dt, camera);
      this.clearTableActivity.update(dt, camera); this.incenseActivity.update(dt, camera); this.wardrobeActivity.update(dt, camera); this.bedroomCutscene.update(dt, camera); return;
    }
    this.updateAutonomousMomClearing(dt, indoorNpcs, dialogue, roomRefs);
    if (!playerPose || dialogue.isOpen) return;
    if (playerCtrl.posture !== "stand") { dialogue.setPrompt(i18n.pick("Đứng dậy (Hoặc nhấn WASD)", "Stand up (Or press WASD)")); this.activeSpot = { type: "stand" }; return; }
    let closest = null, best = Infinity;
    for (const npc of indoorNpcs) {
      const d = Math.hypot(playerPose.x - npc.group.position.x, playerPose.z - npc.group.position.z);
      if (d < 2.2 && d < best) { best = d; closest = { type: "npc", npc, label: this.ambient.formatNpcLabel(npc) }; }
    }
    const teaQuestActive = this.hasEatenDinner && !this.hasGivenTeaGift;
    const altarQuestActive = this.hasEatenDinner && !this.hasLitIncense && portalId === "character-home";
    const tvOff = Boolean(roomRefs?.tvController?.isOff);
    const enLabels = { sink: "Wash hands at kitchen sink", dinner: "Sit for Tet reunion dinner", "tea-table": "Pour tea & gift Grandparents", "sofa-l": "Sit on living-room sofa", "sofa-r": "Sit on living-room sofa", wardrobe: "Open wardrobe & store clothes", bed: "Rest & sleep (End Day 22)", desk: "Sit at study desk", altar: altarQuestActive ? "Light incense to report home to ancestors" : "Light incense for ancestors", "tv-off": tvOff ? "Turn on living-room TV" : "Turn off living-room TV" };
    for (const candidate of this.spots) {
      const s = sofaSpot(candidate, indoorNpcs, playerPose.z);
      if (!s) continue;
      if (s.type === "tea-gift" && !teaQuestActive) continue;
      if (s.type === "dinner" && this.hasEatenDinner && this.isTableCleared) continue;
      if (teaQuestActive && (s.id === "sofa-l" || s.id === "sofa-r")) continue;
      const d = Math.hypot(playerPose.x - s.x, playerPose.z - s.z);
      const customLbl = s.type === "dinner" && this.hasEatenDinner && !this.isTableCleared
        ? i18n.pick("Phụ Mẹ dọn sạch bát đĩa trên mâm cơm", "Help Mom clear the dinner table")
        : s.type === "tv-off" && !i18n.isEn()
          ? (tvOff ? "Bật TV phòng khách" : (this.hasLitIncense && !this.hasTurnedOffTv ? "Tắt TV phòng khách trước khi đi ngủ" : "Tắt TV phòng khách"))
          : (s.type === "altar" && altarQuestActive && !i18n.isEn() ? "Thắp hương báo cáo tổ tiên con đã về ăn Tết" : (i18n.isEn() ? (enLabels[s.id] || s.label) : s.label));
      if (d < s.radius && d < best) { best = d; closest = { ...s, label: customLbl }; }
    }
    this.activeSpot = closest; dialogue.setPrompt(closest ? closest.label : null);
  }

  /** If the player doesn't help after dinner, Mom genuinely shuttles dishes from table to sink until spotless. */
  updateAutonomousMomClearing(dt, indoorNpcs, dialogue, roomRefs) {
    if (!this.hasEatenDinner || this.isTableCleared || dialogue.isOpen || !roomRefs?.feastItems) return;
    const mom = indoorNpcs[0];
    if (!mom) return;
    const left = roomRefs.feastItems.filter((it) => it.visible && !it.userData.cleared);
    if (!left.length) {
      this.isTableCleared = true; mom.setSpecialHint(false);
      mom.currentChoreLabel = "đang nghỉ tay sau khi dọn sạch mâm cơm"; return;
    }
    this.momClearTimer += dt;
    if (this.momClearTimer < 5.5) return;
    this.momClearTimer = 0;
    this.momAtTable = !this.momAtTable;
    if (this.momAtTable) {
      mom.assignTask(8.35, 0.35, 0, false, [[9.45, -1.10]], 0.46, { label: "đang thu dọn bát đũa trên bàn ăn", anim: "arrange", prop: "bowl" });
    } else {
      const nextDish = left[left.length - 1];
      nextDish.userData.cleared = true; nextDish.visible = false;
      mom.assignTask(9.95, -2.35, Math.PI / 2, false, [[9.45, -1.10]], 0.46, { label: "đang mang bát đũa ra chậu rửa", anim: "wash", prop: "bowl" });
    }
  }

  /** Plays Mom's pre-clearing dialogue first, then launches the interactive 3D table-clearing activity. */
  startClearTableFlow({ camera, playerCtrl, momNpc, feastItems, dialogue }) {
    const name = playerCtrl.playerName || "con";
    dialogue.setPrompt(null); momNpc?.setTalking(true);
    dialogue.startDialogue(Day22HiddenTasksDialogue.getMomClearDishesLines(name), () => {
      momNpc?.setTalking(false); playerCtrl.cameraLockedByActivity = true;
      momNpc?.assignTask(8.35, 0.35, 0, false, [[9.45, -1.10]], 0.46, { label: "đang dọn bát đũa cùng con", anim: "arrange", prop: "bowl" });
      this.clearTableActivity.start({ camera, playerCtrl, momNpc, feastItems, dialogue, hudBanner: this.hud, onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.isTableCleared = true; } });
    });
  }

  /** Triggers the active 3D interaction (Sink, Dinner, Altar Incense, Wardrobe, Sleep Film, or NPC chat). */
  interact({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, questManager, loadingScreen, villageMusic, roomRefs, portalId = "character-home", onWakeDay23, onExitToYard = null }) {
    if (day23State.isDay23 && portalId === "character-home") {
      this.day23Indoor.interact({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, questManager, loadingScreen, roomRefs, hud: this.hud, onExitToYard }); return;
    }
    if (!this.activeSpot || dialogue.isOpen || this.isBusyWith3dActivity()) return;
    const spot = this.activeSpot, name = playerCtrl.playerName || "con";
    if (spot.type === "stand") { playerCtrl.standUp(); return; }
    if (spot.type === "sit") { playerCtrl.setPosture("sit", spot.seat, spot.yaw, spot.box); return; }
    if (spot.type === "npc") {
      spot.npc.beginConversation();
      if (spot.npc.hasSpecialHint && spot.npc.role === "grandma") {
        dialogue.startDialogue(Day22HiddenTasksDialogue.getGrandmaHeartLines(name), () => {
          spot.npc.endConversation(); spot.npc.setSpecialHint(false);
          tetClockService.awardBonus("d22-grandma-heart", 1, "Ấm áp tình thân", "Warm check-in with Grandma");
        }); return;
      }
      if (spot.npc.hasSpecialHint && spot.npc.role === "mom" && !this.isTableCleared) {
        this.startClearTableFlow({ camera, playerCtrl, momNpc: spot.npc, feastItems: roomRefs?.feastItems, dialogue });
        return;
      }
      if(this.hasEatenDinner){
        const phase=this.hasLitIncense?"rest":this.hasGivenTeaGift?"altar":"afterDinner";
        dialogue.startDialogue(readDialogue("22."+phase+"."+spot.npc.role),()=>spot.npc.endConversation());
        return;
      }
      const dMap = { mom: Day22FamilyDialogue.getMomDialogue(this.hasWashedHands, name), dad: Day22FamilyDialogue.getDadDialogue(name), grandma: Day22FamilyDialogue.getGrandmaDialogue(name) };
      dialogue.startDialogue(dMap[spot.npc.role] || Day22FamilyDialogue.getGrandpaDialogue(name), () => spot.npc.endConversation()); return;
    }
    if (spot.type === "tv-off") {
      dialogue.setPrompt(null);
      this.ambient.handleInteract({ type: "tv-toggle" }, { interiorScene, playerCtrl, roomRefs, onTvToggled: (isOff) => { if (isOff && this.hasLitIncense && !this.hasTurnedOffTv) { this.hasTurnedOffTv = true; tetClockService.awardBonus("d22-tv-off", 1, "Tiết kiệm & chu đáo tắt TV", "Turned off TV before bed"); } } });
      return;
    }
    if (spot.type === "sink") {
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.sinkActivity.start({ interiorScene, camera, playerCtrl, hudBanner: this.hud, onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.hasWashedHands = true; questManager?.completeQuest("wash-hands"); } }); return;
    }
    if (spot.type === "dinner") {
      if (this.hasEatenDinner && !this.isTableCleared) {
        this.startClearTableFlow({ camera, playerCtrl, momNpc: indoorNpcs[0], feastItems: roomRefs?.feastItems, dialogue });
        return;
      }
      if (!this.hasWashedHands) { dialogue.startDialogue(readDialogue("22.wash")); return; }
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.dinnerActivity.start({
        interiorScene, camera, playerCtrl, indoorNpcs, dialogue, hudBanner: this.hud,
        subtitleSetter: (t) => this.hud.setSubtitle(t),
        onCancel: () => {
          playerCtrl.cameraLockedByActivity = false;
          dialogue.startDialogue(readDialogue("22.wait"));
        },
        onComplete: () => {
          playerCtrl.cameraLockedByActivity = false; this.hasEatenDinner = true;
          HomeFamilySpawner.assignPostDinnerTasks(indoorNpcs); questManager?.completeQuest("family-dinner");
        },
      }); return;
    }
    if (spot.type === "tea-gift") {
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.teaGiftActivity.start({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, hudBanner: this.hud, onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.hasGivenTeaGift = true; questManager?.completeQuest("tea-gift"); } }); return;
    }
    if (spot.type === "altar") {
      const altarQuestActive = this.hasEatenDinner && !this.hasLitIncense && portalId === "character-home";
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.incenseActivity.start({ interiorScene, playerCtrl, hudBanner: this.hud, subtitleSetter: (t) => this.hud.setSubtitle(t), isQuestMode: altarQuestActive, onComplete: () => { playerCtrl.cameraLockedByActivity = false; if (altarQuestActive) { this.hasLitIncense = true; questManager?.completeQuest("light-incense"); } } }); return;
    }
    if (spot.type === "wardrobe") {
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.wardrobeActivity.start({ interiorScene, playerCtrl, roomRefs, hudBanner: this.hud, subtitleSetter: (t) => this.hud.setSubtitle(t), onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.hasStoredWardrobe = true; } }); return;
    }
    if (spot.type === "sleep") {
      if (this.hasEatenDinner && !this.hasLitIncense) { dialogue.startDialogue(readDialogue("22.beforeSleep")); return; }
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true; villageMusic?.fadeOut(2200);
      this.bedroomCutscene.start({ interiorScene, playerCtrl, roomRefs, skipWardrobe: this.hasStoredWardrobe, setCinematicMode: (v) => this.hud.setCinematicMode(v), setSubtitle: (t) => this.hud.setSubtitle(t), setFade: (o) => this.hud.setFade(o), onComplete: async () => { await loadingScreen.runTransition(i18n.pick("✨ Ngày 22 Tháng Chạp Hoàn Thành!", "✨ 22nd of Lunar December Completed!"), i18n.pick("Chào đón nắng sớm Ngày 23 Tháng Chạp — đi Chợ Tết cùng Mẹ", "Welcome the morning of the 23rd — Tet Market with Mom"), async () => { playerCtrl.cameraLockedByActivity = false; playerCtrl.standUp(-5.6, -2.5); questManager?.completeQuest("sleep-day-22"); tetClockService.startNewDay(7 * 60 + 30, { targetMin: 12 * 60, viLabel: "Thả cá Ông Táo", enLabel: "Release Carp" }); onWakeDay23?.(); }); } });
    }
  }
}
