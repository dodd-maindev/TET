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
import { i18n } from "./infrastructure/i18n/LocalizationService.js";

const viewport = document.getElementById("viewport-container");
const application = new VillageMapApplication(viewport);
const minimap = new MinimapPresenter(application);
const introOverlay = new IntroOverlayPresenter();
const loadingScreen = new LoadingScreenPresenter();
const villageMusic = new VillageMusicController();
const tetHud = new TetHudBarPresenter({ villageMusic, application });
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
  if (isEnteringVillage) return;
  isEnteringVillage = true;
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

const introController = new IntroCutsceneController(
  application.environment.renderer,
  introOverlay,
  () => { if (!isEnteringVillage) enterVillageSmoothly(false); }
);

introOverlay.bindEvents(
  (name) => { FullscreenService.requestFullscreen(); viewportGuard.markGameStarted(); application.setPlayerName(name); introController.setPlayerName(name); introController.startPlayback(); },
  (name) => { FullscreenService.requestFullscreen(); viewportGuard.markGameStarted(); application.setPlayerName(name); introController.setPlayerName(name); introController.skipToDisembark(); }
);

async function debugJump(enterHomeDirectly) {
  if (isEnteringVillage) return;
  isEnteringVillage = true;
  const name = document.getElementById("player-name-input")?.value?.trim() || "ALICE";
  FullscreenService.requestFullscreen(); viewportGuard.markGameStarted();
  application.setPlayerName(name);
  await loadingScreen.runTransition(enterHomeDirectly ? "🏠 [DEBUG] Vào thẳng Trong Nhà..." : "⚡ [DEBUG] Vào thẳng Cổng Làng...", "Bỏ qua toàn bộ Intro & Flyover", async () => {
    introController.skipIntro();
    await ensureVillageReady();
    application.setAtmosphere(true);
    minimap.refreshBackdrop();
    cinemaHud.setCinematicMode(false);
    tetHud.setVisible(true);
    application.playerController?.cameraRig?.setMode("third", application.playerController?.vrm?.scene);
    application.playerController?.cameraRig?.requestLock();
  });
  villageMusic.start();
  if (enterHomeDirectly) {
    const homePortal = application.interiorController?.portals?.find((p) => p.id === "character-home");
    if (homePortal) application.interiorController.enterHouse(homePortal);
  }
}
document.getElementById("debug-skip-village-button")?.addEventListener("click", () => debugJump(false));
document.getElementById("debug-skip-home-button")?.addEventListener("click", () => debugJump(true));

application.setIntroController(introController);
application.setLoadingScreen(loadingScreen);
application.setInteriorController(new HouseInteriorController({
  renderer: application.environment.renderer, camera: application.environment.camera,
  villageScene: application.environment.scene, loadingScreen, villageMusic,
  onWakeDay23: () => { application.setAtmosphere(false); minimap.refreshBackdrop(); },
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
