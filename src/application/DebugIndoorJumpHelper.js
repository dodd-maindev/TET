import { day24 } from "../domain/day24/Day24.js";
import { day23State } from "../domain/day23/Day23StateService.js";
import { tetClockService } from "./TetClockAndFireworkService.js";

/**
 * Provides dev-only indoor Day 23 shortcuts for QA testing altar offering arrangement
 * and the evening bedtime keepsake cutscene without replaying preceding chapters.
 */
export class DebugIndoorJumpHelper {
  static jumpToDay24(c) {
    return DebugIndoorJumpHelper.enterHomeChapter(c,{
      title:"Sáng 24 Tháng Chạp",subtitle:"Ngỗng Tướng Quân",isNight:false,
      setupState(){
        day23State.marketCash=140000;
        day24.begin();
        c.application.questManager.completeQuest("d23-evening-rest");
        tetClockService.startNewDay(450);
      }
    });
  }
  /** Bootstraps world, syncs Day 23 state, enters Character Home, and positions the player. */
  static async enterHomeChapter(context, { title, subtitle, isNight, setupState, afterEnter }) {
    const { application, introController, ensureVillageReady, loadingScreen, minimap, cinemaHud, tetHud, villageMusic, viewportGuard, FullscreenService } = context;
    const playerName = document.getElementById("player-name-input")?.value?.trim() || "ALICE";
    FullscreenService.requestFullscreen(); viewportGuard.markGameStarted(); application.setPlayerName(playerName);
    await loadingScreen.runTransition(title, subtitle, async () => {
      introController.skipIntro(); await ensureVillageReady(); await setupState();
      application.setAtmosphere(isNight); minimap.refreshBackdrop(); cinemaHud.setCinematicMode(false); tetHud.setVisible(true);
      application.playerController?.cameraRig?.setMode("third", application.playerController?.vrm?.scene);
    });
    villageMusic.start(isNight ? "/music/chapter/day_22/moonlit_lullaby.mp3" : "/music/chapter/day_22/Tet Homecoming.mp3", null, 1800);
    const homePortal = application.interiorController?.portals?.find((p) => p.id === "character-home");
    if (homePortal) await application.interiorController.enterHouse(homePortal, true, isNight);
    afterEnter?.(application.playerController);
    application.playerController?.cameraRig?.requestLock();
  }

  /** Jumps directly beside the indoor dining-table offering tray ready for Kitchen Gods arrangement. */
  static async jumpToAltarOffering(context) {
    const { application } = context;
    await this.enterHomeChapter(context, {
      title: "🍡 [DEBUG] Bày Mâm Cỗ · Cúng Táo Quân...",
      subtitle: "Vào thẳng gian bếp bàn ăn · Chuẩn bị bày mâm & bưng lên Ban Thờ",
      isNight: false,
      setupState: () => {
        Object.assign(day23State, {
          isDay23: true, phase: "morning", breakfastDone: true, momAtMarket: true, momReturnedHome: true,
          talkedMomAtMarketGate: true, hasCarp: true, hasCrowns: true, hasFlowers: true,
          stoveCleaned: true, kitchenAltarDone: false, carpPickedFromAltar: false, carpReleased: false,
        });
        day23State.emit();
        for (const qid of ["sleep-day-22", "d23-morning-family", "market-with-mom", "d23-scrub-stove"]) {
          application.questManager?.completeQuest(qid);
        }
        application.day23Coordinator?.ensureInitialized();
        tetClockService.startNewDay(10 * 60, { targetMin: 12 * 60, viLabel: "Thả cá Ông Táo", enLabel: "Release Carp" });
      },
      afterEnter: (pc) => {
        if (!pc?.vrm) return;
        pc.vrm.scene.position.set(7.70, 0, 3.25); pc.vrm.scene.rotation.set(0, Math.PI, 0);
        pc.cameraRig?.setMode("third", pc.vrm.scene);
      },
    });
  }

  /** Jumps directly into the bedroom on Day 23 night with all 3 keepsakes ready for bedtime. */
  static async jumpToDay23Sleep(context) {
    const { application } = context;
    await this.enterHomeChapter(context, {
      title: "🌙 [DEBUG] Đi Ngủ Cuối Ngày 23...",
      subtitle: "Vào thẳng phòng ngủ tối 23 · Đủ 3 khung ảnh kỷ niệm bên đèn ngủ",
      isNight: true,
      setupState: () => {
        Object.assign(day23State, {
          isDay23: true, phase: "evening", breakfastDone: true, momAtMarket: true, momReturnedHome: true,
          talkedMomAtMarketGate: true, hasCarp: true, hasCrowns: true, hasFlowers: true,
          stoveCleaned: true, kitchenAltarDone: true, carpPickedFromAltar: true, carpReleased: true,
          dadBambooMet: true, dadPondPhotoAsked: true, bambooSelected: true, bambooDelivered: true,
          cayNeuErected: true, familyCalledForCayNeu: true, dadCayNeuPhotoDone: true, heardGrandpaStory: true,
          printedPhotos: [
            { id: "market", vi: "Chợ Tết cùng Mẹ", en: "Tet Market with Mom", dataUrl: null },
            { id: "pond", vi: "Ao Cá cùng Bố", en: "Carp Pond with Dad", dataUrl: null },
            { id: "cay-neu-family", vi: "Đại gia đình bên Cây Nêu", en: "Family beside Cay Neu", dataUrl: null },
          ],
        });
        day23State.emit();
        for (const qid of ["sleep-day-22", "d23-morning-family", "market-with-mom", "d23-scrub-stove", "d23-kitchen-altar", "d23-release-carp", "d23-cay-neu"]) {
          application.questManager?.completeQuest(qid);
        }
        application.day23Coordinator?.ensureInitialized();
        tetClockService.startNewDay(20 * 60 + 30, { targetMin: 21 * 60, viLabel: "Nghỉ ngơi cuối ngày", enLabel: "Rest for night" });
      },
      afterEnter: (pc) => {
        if (!pc?.vrm) return;
        pc.vrm.scene.rotation.set(0, -Math.PI * 0.75, 0);
        pc.cameraRig?.setMode("third", pc.vrm.scene);
      },
    });
  }
}
