import * as THREE from "three";
import { Day23StoryDialogues } from "../../domain/day23/Day23StoryDialogues.js";
import { Day23BedtimeCutsceneHelper } from "./Day23BedtimeCutsceneHelper.js";
import { Day23NightstandPhotoHelper } from "../../infrastructure/day23/Day23NightstandPhotoHelper.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Drives Day 23 evening seated Grandpa story and serene bedtime sequence (including the
 * on-foot placement of captured Day 23 photos onto the widened bedroom cabinet).
 */
export class Day23EveningSleepActivity {
  /** Initializes active mode, bedtime elapsed timer, and photo-placement vectors. */
  constructor() {
    this.mode = null; this.t = 0; this.didLie = false; this.placedNewCount = 0;
    this.startPos = new THREE.Vector3(-5.02, 0, -3.38);
    this.handPos = new THREE.Vector3(-5.16, 1.02, -3.72);
    this.restPos = new THREE.Vector3(-5.40, 0.70, -4.08);
  }

  /** Routes player obstacle-free to right living-room sofa, frames family, and plays Grandpa's story. */
  startGrandpaStory({ camera, playerCtrl, dialogue, hudBanner, onComplete }) {
    if (this.mode) return;
    Object.assign(this, { mode: "story", camera, playerCtrl, dialogue, hud: hudBanner, onComplete, storyOpened: false });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.cameraLockedByActivity = true;
    playerCtrl.setPosture("sit", [1.68, 0, -0.60], -Math.PI / 2, [1.34, 2.02, -1.53, 0.33]);
    hudBanner.show(i18n.pick("🍵 Đang ngồi xuống ghế salon nghe Ông kể chuyện…", "🍵 Sitting down on the sofa for Grandpa's tale…"), 20);
  }

  /** Plays smooth on-foot cabinet photo placement (if captured) followed by serene tucked-in sleep. */
  startNightSleep({ camera, playerCtrl, roomRefs, newMomPhoto = null, hudBanner, loadingScreen, onComplete }) {
    if (this.mode) return;
    const newCount = newMomPhoto ? Day23NightstandPhotoHelper.refresh(newMomPhoto) : 0;
    const hasPhoto = newCount > 0;
    Object.assign(this, { mode: "sleep", t: 0, didLie: false, hasPhoto, placedNewCount: newCount, newMomPhoto, camera, playerCtrl, roomRefs, hud: hudBanner, loadingScreen, onComplete });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.cameraLockedByActivity = true;
    if (hasPhoto) {
      this.startPos.copy(playerCtrl.vrm.scene.position);
      this.handPos.set(-5.16, 1.02, -3.72); this.restPos.set(-5.40, 0.70, -4.08);
      (newMomPhoto.userData?.extraFrames || []).forEach((f) => { f.visible = false; });
      newMomPhoto.visible = true;
      newMomPhoto.position.set(this.startPos.x, 1.02, this.startPos.z - 0.36);
      newMomPhoto.rotation.set(0.14, 0.36, 0);
      const msg = newCount === 1
        ? i18n.pick("Bạn nâng niu mang tấm ảnh kỷ niệm ngày 23 đặt lên tủ đầu giường…", "You gently carry today's cherished portrait to your bedside cabinet…")
        : i18n.pick(`Bạn nâng niu mang ${newCount} khung ảnh kỷ niệm ngày 23 đặt lên tủ đầu giường…`, `You gently carry ${newCount} cherished portraits to your bedside cabinet…`);
      hudBanner.setSubtitle(msg);
    } else {
      playerCtrl.setPosture("sit", [-6.35, 0, -3.35], Math.PI / 2, [-7.25, -6.95, -4.65, -2.35]);
      hudBanner.setSubtitle(i18n.pick("Tiếng khánh Cây Nêu khẽ ngân ngoài sân, khép lại một ngày 23 ấm áp…", "Terracotta chimes softly outside, closing a heartfelt 23rd day…"));
    }
    hudBanner.setCinematicMode(true);
  }

  /** Advances Grandpa's story or the contemplative photo-placement + sleep sequence. */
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
    if (this.hasPhoto) { Day23BedtimeCutsceneHelper.update(this, dt, camera); return; }
    const t = this.t, dip = t >= 3.0 && t <= 5.2 ? Math.sin(((t - 3.0) / 2.2) * Math.PI) : 0;
    this.hud.setFade(dip);
    if (t >= 4.1 && !this.didLie) { this.didLie = true; this.playerCtrl.setPosture("lie", [-7.1, 0.70, -2.46], 0); if (this.roomRefs?.quilt) { this.roomRefs.quilt.position.set(-7.1, 0.66, -2.96); this.roomRefs.quilt.scale.set(1.04, 2.28, 1.04); } if (this.roomRefs?.bedroomLight) this.roomRefs.bedroomLight.intensity = 4.5; this.hud.setSubtitle(i18n.pick("Chúc ngủ ngon — hẹn nắng sớm 24 đi tảo mộ & gói bánh chưng.", "Sleep well — waking fresh on the 24th for graves & Banh Chung.")); }
    camera.position.lerp(t < 4.1 ? new THREE.Vector3(-4.95, 1.72, -1.95) : new THREE.Vector3(-5.15, 1.92, -1.55), Math.min(1, dt * 2.5)); camera.lookAt(-7.1, 0.78, -3.65);
    if (t >= 9.5) this.finishSleep();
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
