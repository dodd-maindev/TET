import { Day22FamilyDialogue } from "../../domain/day22/Day22FamilyDialogue.js";
import { Day22MiniGamePresenter } from "../../presentation/Day22MiniGamePresenter.js";
import { HomeFamilySpawner } from "./HomeFamilySpawner.js";
import { SinkWashActivity } from "./SinkWashActivity.js";
import { ChopstickDinnerActivity } from "./ChopstickDinnerActivity.js";
import { TeaGiftActivity } from "./TeaGiftActivity.js";
import { AltarIncenseActivity } from "./AltarIncenseActivity.js";
import { WardrobeStorageActivity } from "./WardrobeStorageActivity.js";
import { Day22BedroomCutscene } from "./Day22BedroomCutscene.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Coordinates Day 22 3D activities: Sink wash, Chopstick dinner, Altar incense, Wardrobe & Sleep film.
 */
export class InteriorInteractionController {
  /** Initializes 3D activity controllers and interactive house spots. */
  constructor() {
    this.hud = new Day22MiniGamePresenter(); this.sinkActivity = new SinkWashActivity();
    this.dinnerActivity = new ChopstickDinnerActivity(); this.teaGiftActivity = new TeaGiftActivity();
    this.incenseActivity = new AltarIncenseActivity(); this.wardrobeActivity = new WardrobeStorageActivity();
    this.bedroomCutscene = new Day22BedroomCutscene();
    this.hasWashedHands = false; this.hasEatenDinner = false; this.hasGivenTeaGift = false; this.hasLitIncense = false;
    this.spots = [
      { id: "sink", x: 10.1, z: -2.4, radius: 2.6, label: "Mở vòi rửa tay trước bữa cơm", type: "sink" },
      { id: "dinner", x: 7.7, z: 1.8, radius: 3.15, label: "Ngồi vào mâm cầm đũa gắp thức ăn cùng cả nhà", type: "dinner" },
      { id: "tea-table", x: 0.0, z: -0.55, radius: 3.25, label: "Ngồi uống trà & tặng quà Tết Ông Bà", type: "tea-gift" },
      { id: "sofa-l", x: -1.55, z: -0.6, radius: 2.15, label: "Ngồi ghế salon uống trà", type: "sit", seat: [-1.68, 0, -0.6], yaw: Math.PI / 2, box: [-2.02, -1.34, -1.53, 0.33] },
      { id: "sofa-r", x: 1.55, z: -0.6, radius: 2.15, label: "Ngồi ghế salon uống trà", type: "sit", seat: [1.68, 0, -0.60], yaw: -Math.PI / 2, box: [1.34, 2.02, -1.53, 0.33] },
      { id: "wardrobe", x: -9.5, z: 1.8, radius: 2.35, label: "Mở tủ cất quần áo vào tủ", type: "wardrobe" },
      { id: "bed", x: -7.1, z: -3.5, radius: 3.0, label: "Lên giường đi ngủ (Kết thúc Ngày 22)", type: "sleep" },
      { id: "desk", x: -6.4, z: 3.6, radius: 2.1, label: "Ngồi vào bàn học", type: "sit", seat: [-6.4, 0, 3.55], yaw: 0, box: [-6.66, -6.14, 3.28, 3.82] },
      { id: "altar", x: 0, z: -4.2, radius: 2.6, label: "Thắp hương bàn thờ gia tiên", type: "altar" },
    ];
    this.activeSpot = null;
  }

  /** Returns true when any 3D activity or cutscene is actively controlling the camera. */
  isBusyWith3dActivity() { return this.sinkActivity.isActive || this.dinnerActivity.isActive || this.teaGiftActivity.isActive || this.incenseActivity.isActive || this.wardrobeActivity.isActive || this.bedroomCutscene.isActive; }
  /** Updates active 3D activities/cutscenes or refreshes nearby [F] interaction prompt. */
  update(dt, camera, playerPose, playerCtrl, indoorNpcs, dialogue) {
    const lockCursor = this.isBusyWith3dActivity() || dialogue.isOpen;
    const mobilePad = document.getElementById("mobile-controls-layer");
    if (mobilePad) mobilePad.style.display = lockCursor ? "none" : "";
    if (playerCtrl?.cameraRig) {
      playerCtrl.cameraRig.allowPointerLock = !lockCursor;
      if (this.wasCursorUnlocked && !lockCursor) playerCtrl.cameraRig.requestLock();
    }
    this.wasCursorUnlocked = lockCursor;
    if (lockCursor && document.pointerLockElement) document.exitPointerLock?.();
    if (this.isBusyWith3dActivity()) {
      this.sinkActivity.update(dt, camera); this.dinnerActivity.update(dt, camera); this.teaGiftActivity.update(dt, camera);
      this.incenseActivity.update(dt, camera); this.wardrobeActivity.update(dt, camera); this.bedroomCutscene.update(dt, camera); return;
    }
    if (!playerPose || dialogue.isOpen) return;
    if (playerCtrl.posture !== "stand") { dialogue.setPrompt(i18n.pick("Đứng dậy (Hoặc nhấn WASD)", "Stand up (Or press WASD)")); this.activeSpot = { type: "stand" }; return; }
    let closest = null, best = Infinity;
    for (const npc of indoorNpcs) {
      const d = Math.hypot(playerPose.x - npc.group.position.x, playerPose.z - npc.group.position.z);
      const chore = !i18n.isEn() && npc.currentChoreLabel ? ` (${npc.currentChoreLabel})` : "";
      if (d < 2.2 && d < best) { best = d; closest = { type: "npc", npc, label: `${i18n.pick("Trò chuyện với", "Talk to")} ${npc.name}${chore}` }; }
    }
    const teaQuestActive = this.hasEatenDinner && !this.hasGivenTeaGift;
    const enLabels = { sink: "Wash hands at kitchen sink", dinner: "Sit for Tet reunion dinner", "tea-table": "Pour tea & gift Grandparents", "sofa-l": "Sit on living-room sofa", "sofa-r": "Sit on living-room sofa", wardrobe: "Open wardrobe & store clothes", bed: "Rest & sleep (End Day 22)", desk: "Sit at study desk", altar: "Light ancestral incense" };
    for (const s of this.spots) {
      if (s.type === "tea-gift" && !teaQuestActive) continue;
      if (teaQuestActive && (s.id === "sofa-l" || s.id === "sofa-r")) continue;
      const d = Math.hypot(playerPose.x - s.x, playerPose.z - s.z);
      if (d < s.radius && d < best) { best = d; closest = { ...s, label: i18n.isEn() ? (enLabels[s.id] || s.label) : s.label }; }
    }
    this.activeSpot = closest; dialogue.setPrompt(closest ? closest.label : null);
  }

  /** Triggers the active 3D interaction (Sink, Dinner, Altar Incense, Wardrobe, Sleep Film, or NPC chat). */
  interact({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, questManager, loadingScreen, villageMusic, roomRefs, onWakeDay23 }) {
    if (!this.activeSpot || dialogue.isOpen || this.isBusyWith3dActivity()) return;
    const spot = this.activeSpot, name = playerCtrl.playerName || "con";
    if (spot.type === "stand") { playerCtrl.standUp(); return; }
    if (spot.type === "sit") { playerCtrl.setPosture("sit", spot.seat, spot.yaw, spot.box); return; }
    if (spot.type === "npc") {
      spot.npc.setTalking(true);
      const dMap = { mom: Day22FamilyDialogue.getMomDialogue(this.hasWashedHands, name), dad: Day22FamilyDialogue.getDadDialogue(name), grandma: Day22FamilyDialogue.getGrandmaDialogue(name) };
      dialogue.startDialogue(dMap[spot.npc.role] || Day22FamilyDialogue.getGrandpaDialogue(name), () => spot.npc.setTalking(false)); return;
    }
    if (spot.type === "sink") {
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.sinkActivity.start({ interiorScene, camera, playerCtrl, hudBanner: this.hud, onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.hasWashedHands = true; questManager?.completeQuest("wash-hands"); } }); return;
    }
    if (spot.type === "dinner") {
      if (!this.hasWashedHands) { dialogue.startDialogue([{ speaker: "Mẹ", text: "Rửa tay ở bồn rửa bên góc bếp rồi mới vào ăn cơm con nhé!", enText: "Please wash your hands at the kitchen sink before sitting down for dinner!" }]); return; }
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.dinnerActivity.start({ interiorScene, camera, playerCtrl, indoorNpcs, hudBanner: this.hud, subtitleSetter: (t) => this.hud.setSubtitle(t), onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.hasEatenDinner = true; HomeFamilySpawner.assignPostDinnerTasks(indoorNpcs); questManager?.completeQuest("family-dinner"); } }); return;
    }
    if (spot.type === "tea-gift") {
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.teaGiftActivity.start({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, hudBanner: this.hud, onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.hasGivenTeaGift = true; questManager?.completeQuest("tea-gift"); } }); return;
    }
    if (spot.type === "altar") {
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.incenseActivity.start({ interiorScene, playerCtrl, hudBanner: this.hud, subtitleSetter: (t) => this.hud.setSubtitle(t), onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.hasLitIncense = true; questManager?.completeQuest("light-incense"); } }); return;
    }
    if (spot.type === "wardrobe") {
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.wardrobeActivity.start({ interiorScene, playerCtrl, roomRefs, hudBanner: this.hud, subtitleSetter: (t) => this.hud.setSubtitle(t), onComplete: () => { playerCtrl.cameraLockedByActivity = false; } }); return;
    }
    if (spot.type === "sleep") {
      if (this.hasEatenDinner && !this.hasLitIncense) { dialogue.startDialogue([{ speaker: "Ông", text: "Cháu ra bàn thờ gian giữa thắp nén hương báo cáo tổ tiên rồi hẵng lên ngủ nhé!", enText: "Please light incense at the ancestral altar in the living room before heading to bed!" }]); return; }
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true; villageMusic?.fadeOut(2200);
      this.bedroomCutscene.start({ interiorScene, playerCtrl, roomRefs, setCinematicMode: (v) => this.hud.setCinematicMode(v), setSubtitle: (t) => this.hud.setSubtitle(t), setFade: (o) => this.hud.setFade(o), onComplete: async () => { await loadingScreen.runTransition(i18n.pick("✨ Ngày 22 Tháng Chạp Hoàn Thành!", "✨ 22nd of Lunar December Completed!"), i18n.pick("Chào đón nắng sớm Ngày 23 Tháng Chạp — đi Chợ Tết cùng Mẹ", "Welcome the morning of the 23rd — Tet Market with Mom"), async () => { playerCtrl.cameraLockedByActivity = false; playerCtrl.standUp(-5.6, -2.5); questManager?.completeQuest("sleep-day-22"); onWakeDay23?.(); }); } });
    }
  }
}
