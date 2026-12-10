import { VillageMapApplication } from "./application/VillageMapApplication.js";
import { MinimapPresenter } from "./presentation/MinimapPresenter.js";
import { IntroOverlayPresenter } from "./presentation/IntroOverlayPresenter.js";
import { GameCursorPresenter } from "./presentation/GameCursorPresenter.js";
import { LoadingScreenPresenter } from "./presentation/LoadingScreenPresenter.js";
import { IntroCutsceneController } from "./application/intro/IntroCutsceneController.js";
import { HouseInteriorController } from "./application/interior/HouseInteriorController.js";
import { VillageMusicController } from "./infrastructure/VillageMusicController.js";
import { TetHudBarPresenter } from "./presentation/TetHudBarPresenter.js";
import { TetClockHudPresenter } from "./presentation/TetClockHudPresenter.js";
import { Day22MiniGamePresenter } from "./presentation/Day22MiniGamePresenter.js";
import { MobileControlsPresenter } from "./presentation/MobileControlsPresenter.js";
import { MobileViewportGuard } from "./presentation/MobileViewportGuard.js";
import { FullscreenService } from "./infrastructure/FullscreenService.js";
import { day23State } from "./domain/day23/Day23StateService.js";
import { i18n } from "./infrastructure/i18n/LocalizationService.js";
import { FpsMonitorPresenter } from "./presentation/FpsMonitorPresenter.js";

const viewport = document.getElementById("viewport-container");
const application = new VillageMapApplication(viewport);
const minimap = new MinimapPresenter(application), introOverlay = new IntroOverlayPresenter(), loadingScreen = new LoadingScreenPresenter();
const villageMusic = new VillageMusicController(), fpsMonitor = new FpsMonitorPresenter(application);
const tetHud = new TetHudBarPresenter({ villageMusic, application, fpsMonitor });
new TetClockHudPresenter();
const cinemaHud = new Day22MiniGamePresenter();
new GameCursorPresenter();
new MobileControlsPresenter({ application, tetHudLayer: document.getElementById("tet-hud-layer") });
const viewportGuard = new MobileViewportGuard(application);

document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
  btn.addEventListener("click", () => i18n.setLang(btn.getAttribute("data-lang-btn")));
});
i18n.applyDom();

let isEnteringVillage = false;
let villageReadyPromise = null;
const tryEnter = () => (isEnteringVillage ? false : (isEnteringVillage = true));

/** Ensures the village map & player VRM are built in the background (idempotent). */
function ensureVillageReady() {
  if (!villageReadyPromise) {
    villageReadyPromise = (async () => {
      await application.start();
      minimap.initialize();
      await application.preparePlayer();
    })();
  }
  return villageReadyPromise;
}

/** Smoothly masks the intro-to-village switch behind the Tet loading screen. */
async function enterVillageSmoothly(skipRequested) {
  if (!tryEnter()) return;
  await loadingScreen.runTransition(
    i18n.pick("Đang về tới Làng Tết...", "Arriving at Tet Village..."),
    i18n.pick("Mở cổng làng và chuẩn bị không khí đón xuân", "Opening the village gate for the New Year"),
    async () => {
      if (skipRequested) introController.skipIntro();
      await ensureVillageReady();
      application.setAtmosphere(true);
      minimap.refreshBackdrop();
      application.startEntryFlyover(cinemaHud, () => tetHud.setVisible(true));
    }
  );
  villageMusic.start();
}

const introController = new IntroCutsceneController(application.environment.renderer, introOverlay, () => { if (!isEnteringVillage) enterVillageSmoothly(false); });
const beginIntro = (name, skip) => {
  FullscreenService.requestFullscreen(); viewportGuard.markGameStarted();
  application.setPlayerName(name); introController.setPlayerName(name);
  if (skip) introController.skipToDisembark(); else introController.startPlayback();
};
introOverlay.bindEvents((name) => beginIntro(name, false), (name) => beginIntro(name, true));
if (import.meta.env.DEV) import("./application/DebugQuickJumpBinder.js").then(({ DebugQuickJumpBinder }) => DebugQuickJumpBinder.bindAll({ application, introController, ensureVillageReady, loadingScreen, minimap, cinemaHud, tetHud, villageMusic, viewportGuard, FullscreenService, tryEnter }));

application.setIntroController(introController);
application.setLoadingScreen(loadingScreen);
application.setFpsMonitor(fpsMonitor);
application.setInteriorController(new HouseInteriorController({
  environment: application.environment, renderer: application.environment.renderer, camera: application.environment.camera,
  villageScene: application.environment.scene, loadingScreen, villageMusic,
  onWakeDay23: () => { day23State.activateDay23(); application.day23Coordinator?.ensureInitialized(); application.setAtmosphere(false); minimap.refreshBackdrop(); application.interiorController?.refreshForDay23?.(); villageMusic.start("/music/chapter/day_22/Tet Homecoming.mp3", null, 1800); },
}));
application.setCameraObserver((pos, target, playerPose, questTarget) => minimap.updateCamera(pos, target, playerPose, questTarget));

(async () => {
  await loadingScreen.waitFrames(2);
  loadingScreen.setProgress(40, i18n.pick("Đang tải nhân vật và khung cảnh bến xe...", "Loading character & sunset bus stop..."));
  await introController.initialize();
  loadingScreen.setProgress(100, i18n.pick("Sẵn sàng khởi hành!", "Ready to depart!"));
  await loadingScreen.waitFrames(3);
  loadingScreen.hide();
  if (!application.isLoopRunning) { application.isLoopRunning = true; application.animate(); }
  setTimeout(() => ensureVillageReady(), 250);
})();
