import { VillageMapApplication } from "./application/VillageMapApplication.js";
import { MinimapPresenter } from "./presentation/MinimapPresenter.js";
import { IntroOverlayPresenter } from "./presentation/IntroOverlayPresenter.js";
import { GameCursorPresenter } from "./presentation/GameCursorPresenter.js";
import { LoadingScreenPresenter } from "./presentation/LoadingScreenPresenter.js";
import { IntroCutsceneController } from "./application/intro/IntroCutsceneController.js";
import { HouseInteriorController } from "./application/interior/HouseInteriorController.js";
import { VillageMusicController } from "./infrastructure/VillageMusicController.js";
import { TetHudBarPresenter } from "./presentation/TetHudBarPresenter.js";

const viewport = document.getElementById("viewport-container");
const application = new VillageMapApplication(viewport);
const minimap = new MinimapPresenter(application);
const introOverlay = new IntroOverlayPresenter();
const loadingScreen = new LoadingScreenPresenter();
const villageMusic = new VillageMusicController();
const tetHud = new TetHudBarPresenter({ villageMusic, application });
new GameCursorPresenter();

let isEnteringVillage = false;

/** Smoothly masks the intro-to-village switch behind the Tet loading screen. */
async function enterVillageSmoothly(skipRequested) {
  if (isEnteringVillage) return;
  isEnteringVillage = true;
  await loadingScreen.runTransition(
    "Đang về tới Làng Tết...",
    "Mở cổng làng và chuẩn bị không khí đón xuân",
    async () => {
      if (skipRequested) introController.skipIntro();
      await application.playerReadyPromise;
      application.setAtmosphere(true);
      minimap.refreshBackdrop();
      tetHud.setVisible(true);
      villageMusic.start();
    }
  );
}

const introController = new IntroCutsceneController(
  application.environment.renderer,
  introOverlay,
  () => { if (!isEnteringVillage) enterVillageSmoothly(false); }
);

introOverlay.bindEvents(
  (name) => { application.setPlayerName(name); introController.setPlayerName(name); introController.startPlayback(); },
  (name) => { application.setPlayerName(name); introController.setPlayerName(name); enterVillageSmoothly(true); }
);

application.setIntroController(introController);
application.setInteriorController(new HouseInteriorController({
  renderer: application.environment.renderer, camera: application.environment.camera,
  villageScene: application.environment.scene, loadingScreen, villageMusic,
  onWakeDay23: () => { application.setAtmosphere(false); minimap.refreshBackdrop(); },
}));
application.setCameraObserver((pos, target, playerPose, questTarget) => minimap.updateCamera(pos, target, playerPose, questTarget));
application.start();
minimap.initialize();

(async () => {
  loadingScreen.setProgress(45, "Đang tải nhân vật và khung cảnh bến xe...");
  await introController.initialize();
  loadingScreen.setProgress(100, "Sẵn sàng khởi hành!");
  await loadingScreen.waitFrames(3);
  loadingScreen.hide();
})();
