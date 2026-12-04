import * as THREE from "three";
import { WorldEnvironmentController } from "../infrastructure/WorldEnvironmentController.js";
import { TraditionalArchitectureFactory } from "../infrastructure/TraditionalArchitectureFactory.js";
import { VillageTerrainBuilder } from "../infrastructure/zones/VillageTerrainBuilder.js";
import { CentralHomeZoneBuilder } from "../infrastructure/zones/CentralHomeZoneBuilder.js";
import { SpringGardenZoneBuilder } from "../infrastructure/zones/SpringGardenZoneBuilder.js";
import { VillageGateZoneBuilder } from "../infrastructure/zones/VillageGateZoneBuilder.js";
import { VillageShrineZoneBuilder } from "../infrastructure/zones/VillageShrineZoneBuilder.js";
import { MarketZoneBuilder } from "../infrastructure/zones/MarketZoneBuilder.js";
import { CommunalHouseZoneBuilder } from "../infrastructure/zones/CommunalHouseZoneBuilder.js";
import { BambooGroveZoneBuilder } from "../infrastructure/zones/BambooGroveZoneBuilder.js";
import { CarpPondZoneBuilder } from "../infrastructure/zones/CarpPondZoneBuilder.js";
import { RiverDockZoneBuilder } from "../infrastructure/zones/RiverDockZoneBuilder.js";
import { FamilyNeighborhoodBuilder } from "../infrastructure/zones/FamilyNeighborhoodBuilder.js";
import { VillageBorderBuilder } from "../infrastructure/zones/VillageBorderBuilder.js";
import { TetVillageDecorZoneBuilder } from "../infrastructure/zones/TetVillageDecorZoneBuilder.js";
import { MinimapSnapshotService } from "../infrastructure/MinimapSnapshotService.js";
import { VillageAnimationSystem } from "./VillageAnimationSystem.js";
import { VillageEntryFlyover } from "./VillageEntryFlyover.js";
import { tetClockService } from "./TetClockAndFireworkService.js";
import { PlayerCharacterController } from "./PlayerCharacterController.js";
import { VillageCollisionSystem } from "./VillageCollisionSystem.js";
import { VillageNpcManager } from "./npc/VillageNpcManager.js";
import { QuestManager } from "./QuestManager.js";
import { DialogueOverlayPresenter } from "../presentation/DialogueOverlayPresenter.js";
import { QuestPanelPresenter } from "../presentation/QuestPanelPresenter.js";

/** Coordinates the 3D Vietnamese Tet village map construction and render loop. */
export class VillageMapApplication {
  /** Initializes the map application bound to a viewport container. */
  constructor(containerElement) {
    this.containerElement = containerElement; this.environment = new WorldEnvironmentController(containerElement);
    this.lanternLights = []; this.swayTargets = []; this.clock = new THREE.Clock();
    this.isNightMode = false; this.introController = null; this.interiorController = null;
    this.entryFlyover = new VillageEntryFlyover();
  }
  /** Attaches IntroCutsceneController, HouseInteriorController, and LoadingScreenPresenter. */
  setIntroController(introController) { this.introController = introController; }
  setInteriorController(interiorController) { this.interiorController = interiorController; }
  setLoadingScreen(loadingScreen) { this.loadingScreen = loadingScreen; }
  /** Builds all terrain & 10 village zones across yielded animation frames so the loading spinner stays 60 FPS. */
  async start(onProgress = null) {
    const scene = this.environment.scene, archFactory = new TraditionalArchitectureFactory();
    const yieldFrame = () => new Promise((r) => requestAnimationFrame(r));
    let petals = [], carpList = [], boat = null, twinkleMats = [];
    const stages = [
      () => { new VillageTerrainBuilder().build(scene); new CentralHomeZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); },
      () => { petals = new SpringGardenZoneBuilder().build(scene); new VillageGateZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); },
      () => { new VillageShrineZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); new MarketZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); },
      () => { new CommunalHouseZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); new BambooGroveZoneBuilder().build(scene, archFactory); },
      () => { carpList = new CarpPondZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); boat = new RiverDockZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); },
      () => { new FamilyNeighborhoodBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); new VillageBorderBuilder().build(scene, archFactory); twinkleMats = new TetVillageDecorZoneBuilder().build(scene, this.swayTargets); },
      () => { this.collisionSystem = new VillageCollisionSystem(); this.collisionSystem.collectFromScene(scene); },
    ];
    for (let i = 0; i < stages.length; i += 1) {
      stages[i](); onProgress?.(10 + Math.round(((i + 1) / stages.length) * 38));
      await yieldFrame();
    }
    this.animationSystem = new VillageAnimationSystem({ carpList, boat, petals, swayTargets: this.swayTargets, twinkleMats });
    this.playerController = new PlayerCharacterController(scene, this.environment, this.collisionSystem);
    this.questManager = new QuestManager(scene, new QuestPanelPresenter());
    this.npcManager = new VillageNpcManager(scene, new DialogueOverlayPresenter(), this.questManager, this.playerController);
    if (this.playerName) { this.playerController.setPlayerName(this.playerName); this.npcManager.setPlayerName(this.playerName); }
    this.interiorController?.bindSystems(this.playerController, this.npcManager, this.questManager);
    window.addEventListener("resize", () => this.handleResize());
    if (!this.isLoopRunning) { this.isLoopRunning = true; this.animate(); }
  }
  /** Lazily loads the village player VRM & Mixamo clips once intro boot has finished. */
  preparePlayer() {
    if (!this.playerReadyPromise && this.playerController) this.playerReadyPromise = this.playerController.initialize();
    return this.playerReadyPromise;
  }

  /** Smoothly flies the camera to focus on a selected village zone. */
  focusZone(zone) { this.playerController?.releaseCameraFollow(); this.environment.flyTo(zone.target, zone.cameraOffset); }
  /** Returns the camera to the bird's-eye overview from the Village Gate side. */
  focusOverview() { this.playerController?.releaseCameraFollow(); this.environment.flyTo([0, 1, 0], [-8, 92, -122]); }
  /** Sets Spring Daylight (false) or Warm Evening/Night Lantern Mode (true) and toggles it. */
  setAtmosphere(isNight) { this.isNightMode = isNight; this.environment.setNightMode(isNight, this.lanternLights); return this.isNightMode; }
  toggleAtmosphere() { return this.setAtmosphere(!this.isNightMode); }
  /** Adjusts camera aspect, crisp pixelRatio, and renderer dimensions on resize/rotation/fullscreen. */
  handleResize() {
    const w = this.containerElement.clientWidth, h = this.containerElement.clientHeight;
    if (!w || !h) return;
    this.environment.camera.aspect = w / h; this.environment.camera.updateProjectionMatrix();
    this.environment.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    this.environment.renderer.setSize(w, h); this.introController?.handleResize(w, h);
  }
  /** Updates the displayed player character name above the VRM avatar and in NPC dialogues. */
  setPlayerName(name) { this.playerName = name; this.playerController?.setPlayerName(name); this.npcManager?.setPlayerName(name); }
  /** Captures a real 3D top-down orthographic snapshot of the village for the minimap. */
  captureMinimapSnapshot() { return MinimapSnapshotService.captureTopDownCanvas(this.environment.renderer, this.environment.scene, 84, 256); }
  /** Registers a per-frame callback receiving live camera position and orbit target. */
  setCameraObserver(callback) { this.cameraObserver = callback; }
  /** Starts the sweeping 12.5s cinematic arrival flyover around Tet Village and renders the first aerial frame. */
  startEntryFlyover(presenter, onComplete) {
    this.entryFlyover.start({ playerCtrl: this.playerController, camera: this.environment.camera, presenter, onComplete });
    this.environment.renderer.render(this.environment.scene, this.environment.camera);
  }
  /** Executes the per-frame intro cutscene or main Tet Village render loop. */
  animate() {
    requestAnimationFrame(() => this.animate());
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.loadingScreen?.isVisible) return;
    if (this.introController?.isActive) { this.introController.updateAndRender(dt); return; }
    if (this.entryFlyover.isActive) {
      this.animationSystem.update(dt); this.playerController?.animState?.mixer.update(dt); this.playerController?.vrm?.update(dt);
      this.entryFlyover.update(dt, this.environment.camera);
      this.environment.renderer.render(this.environment.scene, this.environment.camera); return;
    }
    const isDialogueOpen = Boolean(this.npcManager?.dialogue?.isOpen);
    const clockPaused = Boolean(isDialogueOpen || this.interiorController?.interactions?.isBusyWith3dActivity() || this.interiorController?.isTransitioning);
    tetClockService.setPaused(clockPaused);
    tetClockService.update(dt);
    if (this.playerController) this.playerController.isMovementLocked = isDialogueOpen;
    this.playerController?.update(dt);
    const playerPose = this.playerController?.getPlayerPose();
    if (this.interiorController?.isInside()) {
      this.interiorController.update(dt, playerPose); this.questManager?.update(dt, playerPose, true); return;
    }
    this.animationSystem.update(dt); this.npcManager?.update(dt, playerPose);
    this.interiorController?.update(dt, playerPose); this.questManager?.update(dt, playerPose, false);
    this.environment.updateAndRender();
    this.cameraObserver?.(this.environment.camera.position, this.environment.controls.target, playerPose, this.questManager?.getActiveTarget());
  }
}
