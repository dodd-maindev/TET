import {graveModel} from "./day24/GraveModel.js";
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
import { ScenePerformanceOptimizer } from "../infrastructure/ScenePerformanceOptimizer.js";
import { VillageAnimationSystem } from "./VillageAnimationSystem.js";
import { VillageEntryFlyover } from "./VillageEntryFlyover.js";
import { tetClockService } from "./TetClockAndFireworkService.js";
import { PlayerCharacterController } from "./PlayerCharacterController.js";
import { VillageCollisionSystem } from "./VillageCollisionSystem.js";
import { CameraCollisionResolver } from "./CameraCollisionResolver.js";
import { VillageNpcManager } from "./npc/VillageNpcManager.js";
import { QuestManager } from "./QuestManager.js";
import { Day23Coordinator } from "./day23/Day23Coordinator.js";
import { DialogueOverlayPresenter } from "../presentation/DialogueOverlayPresenter.js";
import { QuestPanelPresenter } from "../presentation/QuestPanelPresenter.js";
import { VillageAmbientAudioController } from "../infrastructure/audio/VillageAmbientAudioController.js";
import { FireworkStreakParticleSystem } from "../infrastructure/fireworks/FireworkStreakParticleSystem.js";
import { FireworkShowDirector } from "./fireworks/FireworkShowDirector.js";
import { i18n } from "../infrastructure/i18n/LocalizationService.js";
import { GlbPropRegistryService } from "../infrastructure/GlbPropRegistryService.js";
import { TetLanternLightEffectSystem } from "../infrastructure/TetLanternLightEffectSystem.js";
import { GraphicsQualityController } from "./GraphicsQualityController.js";
/** Coordinates the 3D Vietnamese Tet village map construction and render loop. */
export class VillageMapApplication {
  /** Initializes the map application bound to a viewport container. */
  constructor(containerElement) {
    this.containerElement = containerElement; this.environment = new WorldEnvironmentController(containerElement);
    this.lanternLights = []; this.swayTargets = []; this.clock = new THREE.Clock();
    this.isNightMode = false; this._lastClockPeriod = null; this.introController = null; this.interiorController = null;
    this.entryFlyover = new VillageEntryFlyover();
    this.ambientAudio = new VillageAmbientAudioController();
    this.graphicsQuality = new GraphicsQualityController(this.environment);
  }
  /** Attaches IntroCutsceneController, HouseInteriorController, and LoadingScreenPresenter. */
  setIntroController(introController) { this.introController = introController; }
  setInteriorController(interiorController) { this.interiorController = interiorController; }
  setLoadingScreen(loadingScreen) { this.loadingScreen = loadingScreen; }
  setFpsMonitor(fpsMonitor) {
    this.fpsMonitor = fpsMonitor;
    this.environment?.postProcessor?.setTargetFps?.(fpsMonitor?.getFpsCap?.() || 0);
  }
  /** Builds all terrain & 10 village zones across yielded animation frames so the loading spinner stays 60 FPS. */
  async start(onProgress = null) {
    await GlbPropRegistryService.preloadAll(this.environment.renderer);
    const scene = this.environment.scene, archFactory = new TraditionalArchitectureFactory();
    scene.userData.isVillageScene = true;
    const yieldFrame = () => new Promise((r) => requestAnimationFrame(r));
    let petals = [], carpList = [], boat = null, twinkleMats = [];
    const stages = [
      () => { new VillageTerrainBuilder().build(scene); new CentralHomeZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); },
      () => { petals = new SpringGardenZoneBuilder().build(scene, this.swayTargets); new VillageGateZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); },
      () => { new VillageShrineZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); new MarketZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); },
      () => { new CommunalHouseZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); new BambooGroveZoneBuilder().build(scene, archFactory); },
      () => { carpList = new CarpPondZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); boat = new RiverDockZoneBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); },
      () => { new FamilyNeighborhoodBuilder().build(scene, archFactory, this.lanternLights, this.swayTargets); new VillageBorderBuilder().build(scene, archFactory); twinkleMats = new TetVillageDecorZoneBuilder().build(scene, this.swayTargets); },
      () => {
        this.collisionSystem = new VillageCollisionSystem(); this.collisionSystem.collectFromScene(scene);
        this.cameraCollider = new CameraCollisionResolver(); this.cameraCollider.collectFromScene(scene);
        this.fireworkParticles = new FireworkStreakParticleSystem(scene, this.environment.isTouchMobile);
        scene.userData.lanternEffects = new TetLanternLightEffectSystem(scene, this.lanternLights);
        const doors = scene.userData.homeDoors;
        const dynamicSkip = [...(scene.userData.waterMeshes || []), ...(scene.userData.pondSkipObjects || []), scene.userData.skyDome, scene.userData.dayWildlife?.mesh, scene.userData.fireflies?.group, scene.userData.roadGroup, scene.userData.lanternEffects.group, this.fireworkParticles.mesh].filter(Boolean);
        const shadowBox = new THREE.Box3(), shadowSz = new THREE.Vector3();
        scene.traverse((o) => {
          if (!o.isMesh || o.material?.transparent || o.userData?.noCastShadow || dynamicSkip.includes(o)) return;
          if (o.geometry?.type !== "PlaneGeometry" && o.geometry?.type !== "ShapeGeometry" && shadowBox.setFromObject(o).getSize(shadowSz).y > 1.35) o.castShadow = true;
        });
        ScenePerformanceOptimizer.optimizeStaticVillage(scene, [...this.swayTargets, ...carpList, ...petals, boat, doors?.leftPivot, doors?.rightPivot, ...dynamicSkip], twinkleMats, 80);
      },
    ];
    for (let i = 0; i < stages.length; i += 1) {
      stages[i](); onProgress?.(10 + Math.round(((i + 1) / stages.length) * 38));
      await yieldFrame();
    }
    this.animationSystem = new VillageAnimationSystem({ scene, carpList, boat, petals, swayTargets: this.swayTargets, twinkleMats });
    this.graphicsQuality?.attachVillageSystems(scene, this.animationSystem);
    this.playerController = new PlayerCharacterController(scene, this.environment, this.collisionSystem);
    this.environment.viewPlayer = () => this.playerController?.vrm?.scene;
    graveModel({scene,playerCtrl:this.playerController});
    this.playerController.cameraRig.outdoorCameraCollider = this.cameraCollider;
    this.questManager = new QuestManager(scene, new QuestPanelPresenter());
    this.npcManager = new VillageNpcManager(scene, new DialogueOverlayPresenter(), this.questManager, this.playerController);
    this.npcManager.loadingScreen = this.loadingScreen;
    this.day23Coordinator = new Day23Coordinator({ environment: this.environment, playerController: this.playerController, dialogue: this.npcManager.dialogue, questManager: this.questManager });
    this.fireworkDirector = new FireworkShowDirector({ scene, playerController: this.playerController, collisionSystem: this.collisionSystem, particles: this.fireworkParticles, hud: this.npcManager.dialogue });
    this.npcManager.setDay23Coordinator(this.day23Coordinator);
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
  /** Starts holding a handheld sparkler or lighting one of the ground firework tiers outdoors. */
  startFireworkShow(itemId) {
    if (this.interiorController?.isInside()) return { ok: false, reason: i18n.pick("⚠️ Ra ngoài sân Làng Tết mới đốt pháo hoa được nhé!", "⚠️ Step outside to the village courtyard to light fireworks!") };
    if (this.fireworkDirector?.isActive || this.day23Coordinator?.isBusy()) return { ok: false, reason: i18n.pick("⚠️ Đang trong một màn đốt pháo hoặc hoạt cảnh khác!", "⚠️ Finish the current scene first!") };
    if (!tetClockService.consumeFirework(itemId)) return { ok: false, reason: i18n.pick("⚠️ Bạn chưa có pháo hoa loại này trong túi.", "⚠️ You don't own this firework yet.") };
    this.fireworkDirector.start(itemId, this.environment.camera);
    return { ok: true };
  }
  /** Returns the camera to the bird's-eye overview from the Village Gate side. */
  focusOverview() { this.playerController?.releaseCameraFollow(); this.environment.flyTo([0, 1, 0], [-8, 92, -122]); }
  /** Maps minutesOfDay to daylight, golden sunset (17:00-18:29), or night (>=18:30 / <06:00). */
  getClockPeriod(minutesOfDay = tetClockService.minutesOfDay) {
    const m = ((minutesOfDay % 1440) + 1440) % 1440;
    return (m >= 18 * 60 + 30 || m < 6 * 60) ? "night" : m >= 17 * 60 ? "sunset" : "day";
  }
  /** Transitions sky, sun/lantern lighting, and toggle button automatically when crossing 17:00 or 18:30. */
  syncAtmosphereToClock() {
    const period = this.getClockPeriod(tetClockService.minutesOfDay);
    if (period === this._lastClockPeriod) return;
    this._lastClockPeriod = period;
    if (period === "night") this.setAtmosphere(true);
    else if (period === "sunset") { this.isNightMode = false; this.environment.setSunsetMode(); }
    else this.setAtmosphere(false);
  }
  /** Sets Spring Daylight (false) or Warm Evening/Night Lantern Mode (true) and toggles it. */
  setAtmosphere(isNight) { this.isNightMode = isNight; this._lastClockPeriod = this.getClockPeriod(); this.environment.setNightMode(isNight, this.lanternLights); document.getElementById("atmosphere-toggle-button")?.classList?.toggle("active", isNight); return this.isNightMode; }
  toggleAtmosphere() { return this.setAtmosphere(!this.isNightMode); }
  /** Adjusts camera aspect, crisp pixelRatio, and renderer dimensions on resize/rotation/fullscreen. */
  handleResize() {
    const w = this.containerElement.clientWidth, h = this.containerElement.clientHeight;
    if (!w || !h) return;
    this.environment.camera.aspect = w / h; this.environment.camera.updateProjectionMatrix();
    this.environment.handleResize(w, h); this.introController?.handleResize(w, h);
  }
  /** Updates the displayed player character name above the VRM avatar and in NPC dialogues. */
  setPlayerName(name) { this.playerName = name; this.playerController?.setPlayerName(name); this.npcManager?.setPlayerName(name); }
  /** Captures a real 3D top-down orthographic snapshot of the village for the minimap. */
  captureMinimapSnapshot() { return MinimapSnapshotService.captureTopDownCanvas(this.environment.renderer, this.environment.scene); }
  /** Registers a per-frame callback receiving live camera position and orbit target. */
  setCameraObserver(callback) { this.cameraObserver = callback; }
  /** Starts the sweeping 42s cinematic arrival flyover around Tet Village and renders the first aerial frame. */
  startEntryFlyover(presenter, onComplete) {
    this.environment.wideView = true;
    this.entryFlyover.start({ playerCtrl: this.playerController, camera: this.environment.camera, presenter, onComplete });
    this.environment.renderScene(this.environment.scene, this.environment.camera, 0, false);
  }
  /** Executes the per-frame intro cutscene or main Tet Village render loop. */
  animate() {
    requestAnimationFrame(() => this.animate());
    if (this.fpsMonitor && !this.fpsMonitor.shouldRenderFrame(performance.now())) return;
    this.fpsMonitor?.recordFrame();
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.loadingScreen?.isVisible) return;
    this.environment.wideView = Boolean(this.entryFlyover.isActive);
    const task=this.playerController?.worldTask;
    if(task){
      this.questManager.beacon.ring.visible=this.questManager.beacon.dashes.visible=false;
      task.update(dt);
      this.syncAtmosphereToClock();
      const inside=this.interiorController?.isInside();
      this.environment.renderScene(inside?this.interiorController.interiorScene:this.environment.scene,this.environment.camera,dt,!!inside);
      return;
    }
    if (this.introController?.isActive) { this.introController.updateAndRender(dt); return; }
    if (this.entryFlyover.isActive) {
      this.animationSystem.update(dt); this.playerController?.animState?.mixer.update(dt); this.playerController?.vrm?.update(dt);
      this.entryFlyover.update(dt, this.environment.camera);
      this.environment.renderScene(this.environment.scene, this.environment.camera, dt, false); return;
    }
    const isDialogueOpen = Boolean(this.npcManager?.dialogue?.isOpen);
    const lockDialogue = Boolean((isDialogueOpen && !this.npcManager?.dialogue?.allowMovement) || this.interiorController?.isWelcomeLock);
    const clockPaused = Boolean(isDialogueOpen || this.interiorController?.interactions?.isBusyWith3dActivity() || this.interiorController?.isTransitioning || this.day23Coordinator?.isBusy() || this.fireworkDirector?.isActive);
    tetClockService.setPaused(clockPaused);
    tetClockService.update(dt);
    this.syncAtmosphereToClock();
    if (this.playerController) {
      this.playerController.isMovementLocked = lockDialogue || Boolean(this.day23Coordinator?.isBusy()) || Boolean(this.fireworkDirector?.isActive);
      this.playerController.cameraRig?.setInputLocked(lockDialogue || Boolean(this.playerController.cameraLockedByActivity) || Boolean(this.day23Coordinator?.isBusy()) || Boolean(this.fireworkDirector?.isActive));
    }
    this.playerController?.update(dt);
    this.fireworkDirector?.update(dt, this.environment.camera);
    this.fireworkParticles?.update(dt, this.environment.camera);
    const playerPose = this.playerController?.getPlayerPose();
    const tvIsOff = Boolean(this.interiorController?.roomRefs?.tvController?.isOff);
    this.ambientAudio.update(dt, {
      playerPose, listenerYaw: this.playerController?.cameraRig?.yaw ?? playerPose?.yaw ?? 0,
      isIndoor: this.interiorController?.isInside(),
      isNight: this.isNightMode || this.environment?.atmosphereMode === "night",
      isSunset: this.environment?.atmosphereMode === "sunset",
      tvIsOff, hasPinwheel: Boolean(this.day23Coordinator?.villageProps?.homePinwheel?.visible)
    });
    if (this.interiorController?.isInside()) {
      this.interiorController.update(dt, playerPose); this.questManager?.update(dt, playerPose, true);
      this.cameraObserver?.(this.environment.camera.position, this.environment.controls.target, { x: 0, y: 0, z: -3.5, yaw: 0 }, this.questManager?.getActiveTarget());
      return;
    }
    const cam = this.environment.camera, rig = this.playerController?.cameraRig;
    const isOverview = Boolean(this.entryFlyover.isActive || this.environment.controls.enabled || rig?.isHoldingOverview || (rig?.overviewBlend || 0) > 0.02);
    this.environment.wideView = Boolean(isOverview || this.fireworkDirector?.isActive);
    const overviewBlend = this.environment.wideView ? (this.entryFlyover.isActive || this.environment.controls.enabled || this.fireworkDirector?.isActive ? 1 : (rig?.overviewBlend || 0)) : 0;
    this.environment.overviewBlend = overviewBlend;
    const baseFar = this.graphicsQuality?.getCameraFar() || (this.environment.isTouchMobile ? 118 : 135);
    const targetFar = baseFar + (460 - baseFar) * overviewBlend;
    if (Math.abs(cam.far - targetFar) > 0.5) { cam.far = targetFar; cam.updateProjectionMatrix(); }
    this.animationSystem.update(dt, playerPose, isOverview, this.npcManager?.npcs); this.npcManager?.update(dt, playerPose, isOverview);
    if (!this.fireworkDirector?.isActive) this.playerController?.syncCamera(dt);
    this.interiorController?.update(dt, playerPose); this.questManager?.update(dt, playerPose, false);
    const pc = this.playerController, npcs = this.npcManager?.npcs, px = playerPose?.x || 0, pz = playerPose?.z || 0;
    const shR2 = ((this.environment.shadowExtent || 34) + 6) ** 2;
    let casterMoving = Boolean(pc && (pc.velocity?.lengthSq() > 0.004 || pc.posture !== "stand" || pc.animState?.isBowing?.() || pc.animState?.getJumpMotionState?.()?.isJumping));
    if (!casterMoving && npcs) for (let i = 0; i < npcs.length; i += 1) {
      const n = npcs[i]; if (!n?.group?.visible) continue;
      if ((n.group.position.x - px) ** 2 + (n.group.position.z - pz) ** 2 <= shR2 && (n.isWalking || n.state === "walking_task" || n.state === "greeting" || n.isTalkingFlag)) { casterMoving = true; break; }
    }
    this._shadowMotionTail = casterMoving ? 0.65 : Math.max(0, (this._shadowMotionTail || 0) - dt);
    this.environment.updateShadowFocus(px, pz, isOverview, this._shadowMotionTail > 0, dt);
    this.environment.updateAndRender(dt);
    this.cameraObserver?.(this.environment.camera.position, this.environment.controls.target, playerPose, this.questManager?.getActiveTarget());
  }
}
