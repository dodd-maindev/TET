import { sofaSpot } from "../../domain/TeaRoom.js";
import * as THREE from "three";
import { Day23StoryDialogues } from "../../domain/day23/Day23StoryDialogues.js";
import { Day23BedtimeCutsceneHelper } from "./Day23BedtimeCutsceneHelper.js";
import { Day23NightstandPhotoHelper } from "../../infrastructure/day23/Day23NightstandPhotoHelper.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Drives Day 23 evening seated Grandpa story and serene bedtime sequence (sitting on bed edge,
 * contemplating each Day 23 keepsake photo one by one, placing them on cabinet, and sleeping).
 */
export class Day23EveningSleepActivity {
  /** Initializes active mode, keepsake timeline state, and seat/bed vectors. */
  constructor() { this.mode = null; this.t = 0; this.didLie = false; this.activeFrames = []; }

  /** Routes player obstacle-free to right living-room sofa, frames family, and plays Grandpa's story. */
  startGrandpaStory({ camera, playerCtrl, indoorNpcs = [], dialogue, hudBanner, onComplete }) {
    if (this.mode) return;
    Object.assign(this, { mode: "story", camera, playerCtrl, dialogue, hud: hudBanner, onComplete, storyOpened: false });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.cameraLockedByActivity = true;
    const spot = sofaSpot({ id: "sofa-r" }, indoorNpcs, 0) || sofaSpot({ id: "sofa-l" }, indoorNpcs, 0);
    if (spot) {
      const right = spot.x > 0;
      playerCtrl.setPosture("sit", spot.seat, right ? -Math.PI / 2 : Math.PI / 2,
        right ? [1.34, 2.02, -1.53, 0.33] : [-2.02, -1.34, -1.53, 0.33]);
    }
    hudBanner.show(i18n.pick("🍵 Đang ngồi xuống ghế salon nghe Ông kể chuyện…", "🍵 Sitting down on the sofa for Grandpa's tale…"), 20);
  }

  /** Sits on bed edge (right-side top-down angle), contemplates each photo one by one, then sleeps. */
  startNightSleep({ camera, playerCtrl, roomRefs, newMomPhoto = null, hudBanner, loadingScreen, onComplete }) {
    if (this.mode) return;
    if (newMomPhoto) Day23NightstandPhotoHelper.refresh(newMomPhoto);
    const activeFrames = newMomPhoto?.userData?.activeFrames || (newMomPhoto ? [newMomPhoto] : []);
    activeFrames.forEach((f) => { f.visible = false; });
    Object.assign(this, {
      mode: "sleep", t: 0, sitElapsed: 0, photosStarted: false, photoT: 0,
      didLie: false, hasPhoto: activeFrames.length > 0, activeFrames,
      placedFlags: new Set(), rustledFlags: new Set(), lampOff: false,
      newMomPhoto, camera, playerCtrl, roomRefs, hud: hudBanner, loadingScreen, onComplete,
    });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.cameraLockedByActivity = true;
    playerCtrl.setPosture("sit", [-6.18, 0.14, -3.58], Math.PI * 0.58, [new THREE.Vector3(-5.72, 0, -3.42)]);
    hudBanner.setSubtitle(i18n.pick("Bạn nhẹ nhàng ngồi xuống mép giường, mở những tấm ảnh kỷ niệm ngày 23…", "You sit softly on the bed edge, taking out today's treasured photos…"));
    hudBanner.setCinematicMode(true);
  }

  /** Advances Grandpa's story or the seated keepsake contemplation + bedtime sequence. */
  update(dt, camera) {
    if (!this.mode) return;
    if (this.mode === "story") {
      camera.position.lerp(new THREE.Vector3(0.0, 1.88, 2.35), Math.min(1, dt * 3.5)); camera.lookAt(0.0, 0.92, -0.95);
      if (!this.storyOpened && this.playerCtrl.posture === "sit") {
        this.storyOpened = true; this.hud.hide();
        this.dialogue.startDialogue(Day23StoryDialogues.getGrandpaSunsetStory(this.playerCtrl.playerName, day23State.selectedWish), () => {
          day23State.heardGrandpaStory = true; this.mode = null;
          if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
          this.playerCtrl.standUp(); this.playerCtrl.cameraLockedByActivity = false;
          this.playerCtrl.cameraRig.allowPointerLock = true; this.playerCtrl.cameraRig.requestLock(); this.onComplete?.();
        });
      }
      return;
    }
    this.t += dt;
    Day23BedtimeCutsceneHelper.update(this, dt, camera);
  }

  /** Completes Day 23 rest quest with warm transition banner, restoring lights and upright player. */
  async finishSleep() {
    this.mode = null; day23State.phase = "completed";
    this.hud.setFade(0); this.hud.setSubtitle(""); this.hud.hide(); this.hud.setCinematicMode(false);
    this.playerCtrl.vrm?.expressionManager?.setValue("happy", 0);
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    await this.loadingScreen.runTransition(i18n.pick("✨ Hoàn thành Ngày 23 Tháng Chạp!", "✨ 23rd of Lunar December Completed!"), i18n.pick("Hẹn gặp lại vào Sáng 24 — Tảo mộ & Gói Bánh Chưng", "See you on the 24th — Tending Graves & Wrapping Banh Chung"), async () => {
      if (this.roomRefs?.bedroomLight) this.roomRefs.bedroomLight.intensity = 14;
      if (this.roomRefs?.moonLight) this.roomRefs.moonLight.intensity = 0;
      if (this.roomRefs?.lampShade?.material) this.roomRefs.lampShade.material.emissiveIntensity = 0.95;
      if (this.roomRefs?.quilt) { this.roomRefs.quilt.position.set(-7.1, 0.65, -2.95); this.roomRefs.quilt.scale.set(1, 1, 1); }
      this.playerCtrl.standUp(-5.6, -2.5); this.playerCtrl.cameraLockedByActivity = false;
      tetClockService.advanceTo(21 * 60 + 15); this.onComplete?.();
    });
  }
}
