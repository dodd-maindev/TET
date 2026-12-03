import { Day22FamilyDialogue } from "../../domain/Day22FamilyDialogue.js";
import { Day22MiniGamePresenter } from "../../presentation/Day22MiniGamePresenter.js";
import { HomeFamilySpawner } from "./HomeFamilySpawner.js";
import { SinkWashActivity } from "./SinkWashActivity.js";
import { ChopstickDinnerActivity } from "./ChopstickDinnerActivity.js";
import { Day22BedroomCutscene } from "./Day22BedroomCutscene.js";

/**
 * Coordinates Day 22 3D activities: Sink scrubbing, 3D Chopstick dinner, Family chats & Auto Bedroom Cutscene.
 */
export class InteriorInteractionController {
  /** Initializes 3D activity controllers and interactive house spots. */
  constructor() {
    this.hud = new Day22MiniGamePresenter(); this.sinkActivity = new SinkWashActivity();
    this.dinnerActivity = new ChopstickDinnerActivity(); this.bedroomCutscene = new Day22BedroomCutscene();
    this.hasWashedHands = false; this.hasEatenDinner = false;
    this.spots = [
      { id: "sink", x: 10.1, z: -2.4, radius: 2.6, label: "Mở vòi rửa tay trước bữa cơm", type: "sink" },
      { id: "dinner", x: 7.7, z: 1.8, radius: 3.15, label: "Ngồi vào mâm cầm đũa gắp thức ăn cùng cả nhà", type: "dinner" },
      { id: "sofa-l", x: -1.55, z: -0.6, radius: 2.35, label: "Ngồi ghế salon uống trà", type: "sit", seat: [-1.68, 0, -0.6], yaw: Math.PI / 2, box: [-2.02, -1.34, -1.53, 0.33] },
      { id: "sofa-r", x: 1.55, z: -0.6, radius: 2.35, label: "Ngồi ghế salon uống trà", type: "sit", seat: [1.68, 0, -0.60], yaw: -Math.PI / 2, box: [1.34, 2.02, -1.53, 0.33] },
      { id: "bed", x: -7.1, z: -3.5, radius: 3.0, label: "Về phòng cất vali & đi ngủ (Kết thúc Ngày 22)", type: "sleep" },
      { id: "desk", x: -6.4, z: 3.9, radius: 2.1, label: "Ngồi vào bàn học", type: "sit", seat: [-6.4, 0, 3.80], yaw: 0, box: [-6.66, -6.14, 3.54, 4.06] },
      { id: "altar", x: 0, z: -4.4, radius: 2.6, label: "Thắp hương bàn thờ gia tiên", type: "examine", msg: "Bạn thắp nén nhang thơm lên bàn thờ gia tiên, khói trầm lan nhẹ ấm áp khắp gian nhà." },
    ];
    this.activeSpot = null;
  }

  /** Returns true when a 3D activity or bedroom cutscene is actively controlling the camera. */
  isBusyWith3dActivity() { return this.sinkActivity.isActive || this.dinnerActivity.isActive || this.bedroomCutscene.isActive; }

  /** Updates active 3D activities/cutscenes or refreshes nearby [F] interaction prompt. */
  update(dt, camera, playerPose, playerCtrl, indoorNpcs, dialogue) {
    const lockCursor = this.isBusyWith3dActivity() || dialogue.isOpen;
    if (playerCtrl?.cameraRig) playerCtrl.cameraRig.allowPointerLock = !lockCursor;
    if (lockCursor && document.pointerLockElement) document.exitPointerLock?.();
    if (this.isBusyWith3dActivity()) {
      this.sinkActivity.update(dt, camera); this.dinnerActivity.update(dt, camera); this.bedroomCutscene.update(dt, camera);
      return;
    }
    if (!playerPose || dialogue.isOpen) return;
    if (playerCtrl.posture !== "stand") { dialogue.setPrompt("Đứng dậy (Hoặc nhấn WASD)"); this.activeSpot = { type: "stand" }; return; }

    let closest = null, best = Infinity;
    for (const npc of indoorNpcs) {
      const d = Math.hypot(playerPose.x - npc.group.position.x, playerPose.z - npc.group.position.z);
      if (d < 2.2 && d < best) { best = d; closest = { type: "npc", npc, label: `Trò chuyện với ${npc.name}` }; }
    }
    for (const s of this.spots) {
      const d = Math.hypot(playerPose.x - s.x, playerPose.z - s.z);
      if (d < s.radius && d < best) { best = d; closest = s; }
    }
    this.activeSpot = closest;
    dialogue.setPrompt(closest ? closest.label : null);
  }

  /** Triggers the active 3D interaction (Sink scrub, Chopstick feast, Auto Bedroom Film, or NPC chat). */
  interact({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, questManager, loadingScreen, roomRefs, onWakeDay23 }) {
    if (!this.activeSpot || dialogue.isOpen || this.isBusyWith3dActivity()) return;
    const spot = this.activeSpot, name = playerCtrl.playerName || "con";
    if (spot.type === "stand") { playerCtrl.standUp(); return; }
    if (spot.type === "sit") { playerCtrl.setPosture("sit", spot.seat, spot.yaw, spot.box); return; }
    if (spot.type === "examine") { dialogue.startDialogue([{ speaker: "Ghi chú", text: spot.msg }]); return; }

    if (spot.type === "npc") {
      spot.npc.setTalking(true);
      const dMap = { mom: Day22FamilyDialogue.getMomDialogue(this.hasWashedHands, name), dad: Day22FamilyDialogue.getDadDialogue(name), grandma: Day22FamilyDialogue.getGrandmaDialogue(name) };
      dialogue.startDialogue(dMap[spot.npc.role] || Day22FamilyDialogue.getGrandpaDialogue(name), () => spot.npc.setTalking(false));
      return;
    }

    if (spot.type === "sink") {
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.sinkActivity.start({ interiorScene, playerCtrl, hudBanner: this.hud, onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.hasWashedHands = true; questManager?.completeQuest("wash-hands"); } });
      return;
    }

    if (spot.type === "dinner") {
      if (!this.hasWashedHands) { dialogue.startDialogue([{ speaker: "Mẹ", text: "Rửa tay ở bồn rửa bên góc bếp rồi mới vào ăn cơm con nhé!" }]); return; }
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.dinnerActivity.start({
        interiorScene, camera, playerCtrl, indoorNpcs, hudBanner: this.hud, subtitleSetter: (t) => this.hud.setSubtitle(t),
        onComplete: () => { playerCtrl.cameraLockedByActivity = false; this.hasEatenDinner = true; HomeFamilySpawner.assignPostDinnerTasks(indoorNpcs); questManager?.completeQuest("family-dinner"); },
      });
      return;
    }

    if (spot.type === "sleep") {
      dialogue.setPrompt(null); playerCtrl.cameraLockedByActivity = true;
      this.bedroomCutscene.start({
        interiorScene, playerCtrl, roomRefs, setCinematicMode: (v) => this.hud.setCinematicMode(v),
        setSubtitle: (t) => this.hud.setSubtitle(t), setFade: (o) => this.hud.setFade(o),
        onComplete: async () => {
          await loadingScreen.runTransition("✨ Ngày 22 Tháng Chạp Hoàn Thành!", "Chào đón nắng sớm Ngày 23 Tháng Chạp — đi Chợ Tết cùng Mẹ", async () => {
            playerCtrl.cameraLockedByActivity = false; playerCtrl.standUp(-5.6, -2.5);
            questManager?.completeQuest("sleep-day-22"); onWakeDay23?.();
          });
        },
      });
    }
  }
}
