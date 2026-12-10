import { day23State } from "../domain/day23/Day23StateService.js";
import { tetClockService } from "./TetClockAndFireworkService.js";
import { PlayerCarryPropHelper } from "./PlayerCarryPropHelper.js";
import { Day23DadBambooCompanion } from "./day23/Day23DadBambooCompanion.js";

/**
 * Provides one-click developer/QA shortcuts directly to key Day 23 chapters.
 */
export class DebugQuickJumpHelper {
  /** Executes shared Day 23 scene bootstrap, quest/clock sync, and outdoor player placement. */
  static async runDay23Jump(context, loadingTitle, loadingSubtitle, configureChapter) {
    const { application, introController, ensureVillageReady, loadingScreen, minimap, cinemaHud, tetHud, villageMusic, viewportGuard, FullscreenService } = context;
    const playerName = document.getElementById("player-name-input")?.value?.trim() || "ALICE";
    FullscreenService.requestFullscreen();
    viewportGuard.markGameStarted();
    application.setPlayerName(playerName);
    await loadingScreen.runTransition(loadingTitle, loadingSubtitle, async () => {
      introController.skipIntro();
      await ensureVillageReady();
      await configureChapter();
      application.setAtmosphere(false);
      minimap.refreshBackdrop();
      cinemaHud.setCinematicMode(false);
      tetHud.setVisible(true);
    });
    villageMusic.start();
    application.playerController?.cameraRig?.requestLock();
  }

  /** Jumps directly to the River Dock holding the red carp basin ready to release & clean river. */
  static async jumpToCarpRelease(context) {
    const { application } = context;
    await this.runDay23Jump(context, "🐟 [DEBUG] Vào thẳng Bến Sông · Thả Cá...", "Chuẩn bị Bến Sông & chậu cá chép đỏ 23 Tháng Chạp", () => {
      Object.assign(day23State, {
        isDay23: true, phase: "morning", breakfastDone: true, momAtMarket: true, momReturnedHome: true,
        talkedMomAtMarketGate: true, hasCarp: true, hasCrowns: true, hasFlowers: true,
        stoveCleaned: true, kitchenAltarDone: true, carpPickedFromAltar: true,
      });
      day23State.emit();
      for (const qid of ["sleep-day-22", "d23-morning-family", "market-with-mom", "d23-scrub-stove", "d23-kitchen-altar"]) {
        application.questManager?.completeQuest(qid);
      }
      application.day23Coordinator?.ensureInitialized();
      tetClockService.startNewDay(11 * 60, { targetMin: 12 * 60, viLabel: "Thả cá Ông Táo", enLabel: "Release Carp" });
      const pc = application.playerController;
      if (pc?.vrm) {
        pc.isIndoor = false; pc.posture = "stand"; pc.cameraLockedByActivity = false;
        pc.vrm.scene.position.set(41.4, 0.56, 52.6); pc.vrm.scene.rotation.set(0, 1.15, 0);
        PlayerCarryPropHelper.syncCarpBasinCarry(pc, 0, 0);
        pc.cameraRig?.setMode("third", pc.vrm.scene);
      }
    });
  }

  /** Jumps directly to the Southwest Bamboo Grove with Dad waiting to pick bamboo & erect Cay Neu. */
  static async jumpToBambooGrove(context) {
    const { application } = context;
    await this.runDay23Jump(context, "🎍 [DEBUG] Vào thẳng Vườn Tre · Dựng Cây Nêu...", "Chuẩn bị Vườn Tre Tây Nam & Bố chờ chọn tre chiều 23", () => {
      Object.assign(day23State, {
        isDay23: true, phase: "afternoon", breakfastDone: true, momAtMarket: true, momReturnedHome: true,
        talkedMomAtMarketGate: true, hasCarp: true, hasCrowns: true, hasFlowers: true,
        stoveCleaned: true, kitchenAltarDone: true, carpPickedFromAltar: true,
        carpReleased: true, dadBambooMet: true, dadPondPhotoAsked: true,
      });
      day23State.emit();
      for (const qid of ["sleep-day-22", "d23-morning-family", "market-with-mom", "d23-scrub-stove", "d23-kitchen-altar", "d23-release-carp"]) {
        application.questManager?.completeQuest(qid);
      }
      application.day23Coordinator?.ensureInitialized();
      tetClockService.startNewDay(14 * 60 + 30, { targetMin: 17 * 60, viLabel: "Dựng Cây Nêu", enLabel: "Raise Cay Neu" });
      const dc = application.day23Coordinator?.dadCompanion;
      if (dc) {
        dc.phase = "to_bamboo"; dc.wpIdx = Day23DadBambooCompanion.BAMBOO_FINAL_WP_IDX; dc.pondInviteActive = false; dc.pondWalkMode = null;
        dc.dad.group.position.set(-45.5, 0.06, 50.8); dc.dad.group.rotation.set(0, Math.PI, 0);
        dc.dad.group.visible = true;
      }
      const pc = application.playerController;
      if (pc?.vrm) {
        pc.isIndoor = false; pc.posture = "stand"; pc.cameraLockedByActivity = false;
        pc.vrm.scene.position.set(-47.0, 0.06, 51.0); pc.vrm.scene.rotation.set(0, Math.PI, 0);
        pc.cameraRig?.setMode("third", pc.vrm.scene);
      }
    });
  }

  /** Jumps to open front village courtyard at night with 50 pts & x3 of all 4 firework tiers. */
  static async jumpToFireworkTestYard(context) {
    const { application } = context;
    await this.runDay23Jump(context, "🎆 [DEBUG] Sân Đêm · Test 4 Pháo Hoa...", "Cấp sẵn 50 Điểm Pháo Hoa & đủ 4 loại pháo trong Ba Lô", () => {
      for (const id of ["sparkler", "fountain", "chrysanthemum", "grand-finale"]) tetClockService.ownedFireworks.set(id, 3);
      tetClockService.points = Math.max(tetClockService.points, 50); tetClockService.startNewDay(21 * 60, null);
      const pc = application.playerController;
      if (pc?.vrm) { pc.isIndoor = false; pc.posture = "stand"; pc.cameraLockedByActivity = false; pc.vrm.scene.position.set(0, 0.06, -28.0); pc.vrm.scene.rotation.set(0, 0, 0); pc.cameraRig?.setMode("third", pc.vrm.scene); }
    });
    application.setAtmosphere(true);
  }
}

