import { readDialogue } from "../../domain/dialogue/scene.js";
import { SinkWashActivity } from "./SinkWashActivity.js";
import { WardrobeStorageActivity } from "./WardrobeStorageActivity.js";
import { AltarIncenseActivity } from "./AltarIncenseActivity.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { TetEntityLocaleHelper } from "../../infrastructure/i18n/TetEntityLocaleHelper.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

/**
 * Provides universal indoor home interactions (sink wash, sitting, wardrobe, TV toggle, altar incense)
 * and live NPC chore-label / banter formatting across both Day 22 and Day 23.
 */
export class IndoorAmbientInteractionService {
  /** Initializes shared 3D activity instances and HUD reference. */
  constructor({ sinkActivity = new SinkWashActivity(), wardrobeActivity = new WardrobeStorageActivity(), incenseActivity = new AltarIncenseActivity(), hud = null } = {}) {
    this.sinkActivity = sinkActivity; this.wardrobeActivity = wardrobeActivity; this.incenseActivity = incenseActivity; this.hud = hud;
  }

  /** Returns true when any shared ambient 3D activity is running. */
  isBusy() { return this.sinkActivity.isActive || this.wardrobeActivity.isActive || this.incenseActivity.isActive; }

  /** Advances whichever shared ambient 3D activity is active. */
  update(dt, camera) { this.sinkActivity.update(dt, camera); this.wardrobeActivity.update(dt, camera); this.incenseActivity.update(dt, camera); }

  /** Builds all everyday indoor furniture & ritual interaction spots for the current room state. */
  getAmbientSpots(roomRefs, { skipSofas = false, skipTv = false, altarLabel = null, sinkLabel = null } = {}) {
    const tvOff = Boolean(roomRefs?.tvController?.isOff);
    const tvLbl = tvOff ? i18n.pick("Bật TV phòng khách", "Turn on living-room TV") : i18n.pick("Tắt TV phòng khách", "Turn off living-room TV");
    return [
      { id: "sink", x: 10.1, z: -2.4, r: 2.35, radius: 2.35, type: "sink", label: sinkLabel || i18n.pick("Mở vòi rửa tay", "Wash hands at kitchen sink") },
      !skipSofas && { id: "sofa-l", x: -1.55, z: -0.6, r: 2.0, radius: 2.0, type: "sit", seat: [-1.68, 0, -0.6], yaw: Math.PI / 2, box: [-2.02, -1.34, -1.53, 0.33], label: i18n.pick("Ngồi ghế salon uống trà", "Sit on living-room sofa") },
      !skipSofas && { id: "sofa-r", x: 1.55, z: -0.6, r: 2.0, radius: 2.0, type: "sit", seat: [1.68, 0, -0.60], yaw: -Math.PI / 2, box: [1.34, 2.02, -1.53, 0.33], label: i18n.pick("Ngồi ghế salon uống trà", "Sit on living-room sofa") },
      { id: "dining-chair", x: 7.70, z: 3.10, r: 2.05, radius: 2.05, type: "sit", seat: [7.70, 0, 3.38], yaw: Math.PI, box: [5.95, 9.45, 0.48, 2.52], label: i18n.pick("Ngồi ghế bàn ăn", "Sit at the dining table") },
      { id: "desk", x: -6.4, z: 3.6, r: 2.0, radius: 2.0, type: "sit", seat: [-6.4, 0, 3.55], yaw: 0, box: [-6.66, -6.14, 3.28, 3.82], label: i18n.pick("Ngồi vào bàn học", "Sit at study desk") },
      { id: "wardrobe", x: -9.5, z: 1.8, r: 2.35, radius: 2.35, type: "wardrobe", label: i18n.pick("Mở tủ cất quần áo", "Open wardrobe & store clothes") },
      { id: "altar", x: 0.0, z: -4.25, r: 2.35, radius: 2.35, type: "altar", label: altarLabel || i18n.pick("Thắp hương tổ tiên", "Light incense for ancestors") },
      !skipTv && { id: "tv-toggle", x: 2.45, z: -4.15, r: 2.10, radius: 2.10, type: "tv-toggle", label: tvLbl },
    ].filter(Boolean);
  }

  /** Formats an indoor NPC interaction label including their localized name & live chore status. */
  formatNpcLabel(npc) {
    const npcName = i18n.isEn() ? TetEntityLocaleHelper.localizeNpcName(npc.name) : npc.name;
    const chore = npc?.currentChoreLabel ? ` (${i18n.isEn() ? TetEntityLocaleHelper.localizeChore(npc.currentChoreLabel) : npc.currentChoreLabel})` : "";
    return `${i18n.pick("Trò chuyện với", "Talk to")} ${npcName}${chore}`;
  }

  /** Builds warm chore-aware casual dialogue when chatting with an indoor family member. */
  getChoreBanter(npc) {
    const key=["sip","write","betel","read","repair"].includes(npc.currentChoreAnim)
      ? npc.currentChoreAnim : ["grandpa","grandma"].includes(npc.role)?"elders":"parents";
    return readDialogue("home."+key,{npc:npc.name});
  }

  /** Executes a shared ambient spot interaction (sit, TV toggle, sink, wardrobe, or altar incense). */
  handleInteract(spot, { interiorScene, camera, playerCtrl, roomRefs, hud, isAltarQuest = false, onSinkDone, onWardrobeDone, onAltarDone, onTvToggled }) {
    const banner = hud || this.hud;
    if (spot.type === "sit") { playerCtrl.cameraLockedByActivity = false; playerCtrl.setPosture("sit", spot.seat, spot.yaw, spot.box); return true; }
    if (spot.type === "tv-toggle") {
      tetSfx.play("tv_toggle");
      playerCtrl.cameraLockedByActivity = false;
      const isOff = !Boolean(roomRefs?.tvController?.isOff);
      if (roomRefs?.tvController) roomRefs.tvController.isOff = isOff;
      interiorScene.traverse((o) => { if (o.isMesh && o.userData?.isTvScreen) o.material.color.setHex(isOff ? 0x0b0f14 : 0xffffff); });
      onTvToggled?.(isOff); return true;
    }
    if (spot.type === "sink") {
      playerCtrl.cameraLockedByActivity = true;
      this.sinkActivity.start({ interiorScene, camera, playerCtrl, hudBanner: banner, onComplete: () => { playerCtrl.cameraLockedByActivity = false; onSinkDone?.(); } });
      return true;
    }
    if (spot.type === "wardrobe") {
      playerCtrl.cameraLockedByActivity = true;
      this.wardrobeActivity.start({ interiorScene, playerCtrl, roomRefs, hudBanner: banner, subtitleSetter: (t) => banner?.setSubtitle(t), onComplete: () => { playerCtrl.cameraLockedByActivity = false; onWardrobeDone?.(); } });
      return true;
    }
    if (spot.type === "altar") {
      playerCtrl.cameraLockedByActivity = true;
      this.incenseActivity.start({ interiorScene, playerCtrl, hudBanner: banner, subtitleSetter: (t) => banner?.setSubtitle(t), isQuestMode: isAltarQuest, onComplete: () => { playerCtrl.cameraLockedByActivity = false; onAltarDone?.(); } });
      return true;
    }
    return false;
  }
}
