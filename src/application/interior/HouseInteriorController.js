import { day24 } from "../../domain/day24/Day24.js";
import { Day24Home } from "../day24/Day24Home.js";
import { InteriorNavigation } from "./InteriorNavigation.js";
import { HomeWelcome } from "./HomeWelcome.js";
import * as THREE from "three";
import { HousePortalRegistry } from "../../domain/HousePortalRegistry.js";
import { HouseInteriorSceneBuilder } from "../../infrastructure/interior/HouseInteriorSceneBuilder.js";
import { InteriorInteractionController } from "./InteriorInteractionController.js";
import { HomeFamilySpawner } from "./HomeFamilySpawner.js";
import { FamilyRoutineController } from "./FamilyRoutineController.js";
import { VillageCollisionSystem } from "../VillageCollisionSystem.js";
import { CameraCollisionResolver } from "../CameraCollisionResolver.js";
import { SceneDisposalHelper } from "../../infrastructure/SceneDisposalHelper.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { TetEntityLocaleHelper } from "../../infrastructure/i18n/TetEntityLocaleHelper.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

/**
 * Manages entering and exiting every village house with room-clamped camera and indoor cooking parents.
 */
export class HouseInteriorController {
  /** Initializes portal list, interior scene state, and E/F key bindings. */
  constructor({ environment = null, renderer, camera, villageScene, loadingScreen, villageMusic, onWakeDay23 }) {
    this.environment = environment; this.renderer = renderer; this.camera = camera; this.villageScene = villageScene;
    this.loadingScreen = loadingScreen; this.villageMusic = villageMusic; this.onWakeDay23 = onWakeDay23;
    this.portals = HousePortalRegistry.getAllPortals();
    this.interactions = new InteriorInteractionController(); this.routines = new FamilyRoutineController();
    this.activePortal = null; this.interiorScene = null; this.indoorNpcs = []; this.roomRefs = null;
    this.nearbyPortal = null; this.isNearExitDoor = false; this.isTransitioning = false; this.isWelcomeLock = false;

    this.promptBtn = document.getElementById("door-prompt-button");
    this.promptText = document.getElementById("door-prompt-text");
    this.promptBtn?.addEventListener("click", () => this.triggerActiveDoor());
    window.addEventListener("keydown", (e) => {
      if (document.activeElement?.tagName === "INPUT" || this.isTransitioning || this.npcManager?.dialogue?.isOpen || this.isWelcomeLock) return;
      const k = e.key.toLowerCase();
      if (k === "e") this.triggerActiveDoor();
      if (k==="f" && day24.active && this.isInside() && this.activePortal.id==="character-home"){if(!e.repeat) this.laterHome?.action?.();return;}
      if (k === "f" && this.isInside()) this.interactions.interact({ interiorScene: this.interiorScene, camera: this.camera, playerCtrl: this.playerController, indoorNpcs: this.indoorNpcs, dialogue: this.npcManager.dialogue, questManager: this.questManager, loadingScreen: this.loadingScreen, villageMusic: this.villageMusic, roomRefs: this.roomRefs, portalId: this.activePortal?.id, onWakeDay23: this.onWakeDay23, onExitToYard: () => this.exitHouse() });
    });
  }

  /** Attaches player, NPC manager, and quest manager for indoor sync and quest completion. */
  bindSystems(playerController, npcManager, questManager) {
    this.playerController = playerController; this.npcManager = npcManager; this.questManager = questManager;
    npcManager?.dialogue?.onSpeakerChange((speaker) => {
      for (const n of this.indoorNpcs) n.setTalking(Boolean(speaker && n.name === speaker));
      if (this.playerController) this.playerController.isTalking = Boolean(speaker && (speaker === this.playerController.playerName || speaker === "con" || speaker === "Bạn"));
      if (!speaker && !this.npcManager?.dialogue?.isOpen) for (const n of this.indoorNpcs) n.endConversation();
      if (!speaker && !this.isWelcomeLock && !this.npcManager?.dialogue?.isOpen && !this.interactions.isBusyWith3dActivity() && !this.playerController?.cameraLockedByActivity) {
        if (this.playerController?.cameraRig) { this.playerController.cameraRig.allowPointerLock = true; this.playerController.cameraRig.requestLock(); }
      }
    });
  }
  /** Returns true when the player is currently inside a house interior scene. */
  isInside() { return Boolean(this.activePortal && this.interiorScene); }

  /** Checks proximity to village house doors or interior exit door and animates indoor NPCs. */
  update(dt, playerPose) {
    if (!playerPose || this.isTransitioning) return;
    if (this.isInside()) {
      const p = this.playerController.vrm?.scene.position;
      const clampRoomAndProps = () => {
        if (!p || this.playerController.posture !== "stand") return;
        // Movement is swept against static and dynamic bodies before committing.
        p.x = Math.max(-10.65, Math.min(10.65, p.x)); p.z = Math.max(-5.75, Math.min(5.65, p.z)); p.y = 0;
      };
      clampRoomAndProps();
      this.roomRefs?.particles?.update(dt);
      this.roomRefs?.windowView?.update(dt, { mode: this.environment?.atmosphereMode || "day", minutesOfDay: tetClockService.minutesOfDay });
      this.roomRefs?.tvController?.setHintVisible(this.interactions.hasLitIncense && !this.interactions.hasTurnedOffTv);
      this.roomRefs?.tvController?.update(dt);
      this.routines.update(dt, this.indoorNpcs, this.interactions.isBusyWith3dActivity() || this.npcManager.dialogue.isOpen, this.playerController.seatPlan?.sofa, this.interiorCollision?.physicsWorld);
      for (const npc of this.indoorNpcs) npc.update(dt, playerPose);
      const pw = this.interiorCollision?.physicsWorld;
      if (pw) {
        pw.syncHumans();
        const playerBusy = this.playerController.posture === "busy_3d";
        for (const npc of this.indoorNpcs) {
          const isWalker = npc.state === "walking_task" || npc.state === "greeting";
          if (npc.group?.visible && npc.entity && playerBusy && !isWalker) {
            pw.resolveHumanSeparation(npc.entity, npc.group.position, null, { onlyAgainstPlayer: true });
          }
        }
      }
      clampRoomAndProps();
      this.homeWelcome?.update(dt);
      if(day24.active && this.activePortal.id==="character-home"){
        if(this.laterHome?.scene!==this.interiorScene) this.laterHome=new Day24Home(this);
        this.laterHome.update(dt,playerPose);
      } else this.interactions.update(dt, this.camera, playerPose, this.playerController, this.indoorNpcs, this.npcManager.dialogue, this.roomRefs, this.activePortal?.id);
      if (this.isWelcomeLock) this.npcManager.dialogue.setPrompt(null);
      this.isNearExitDoor = !this.npcManager?.dialogue?.isOpen && !this.isWelcomeLock && !this.interactions.isBusyWith3dActivity() && Math.hypot(playerPose.x, playerPose.z - 5.65) < 2.05;
      const pTitle = i18n.isEn() ? TetEntityLocaleHelper.localizePortalTitle(this.activePortal.id, this.activePortal.title) : this.activePortal.title;
      this.setDoorPrompt(this.isNearExitDoor ? `${i18n.t("hud.exitHouse")} (${pTitle})` : null);
      if (this.environment) this.environment.renderScene(this.interiorScene, this.camera, dt, true);
      else this.renderer.render(this.interiorScene, this.camera);
      return;
    }
    let closest = null, best = 2.85;
    for (const portal of this.portals) {
      const d = Math.hypot(playerPose.x - portal.doorX, playerPose.z - portal.doorZ);
      if (d < best) { best = d; closest = portal; }
    }
    const cTitle = closest && i18n.isEn() ? TetEntityLocaleHelper.localizePortalTitle(closest.id, closest.title) : closest?.title;
    this.nearbyPortal = closest; this.setDoorPrompt(closest ? `${i18n.t("hud.enterHouse")} ${cTitle}` : null);
  }

  /** Shows or hides the clickable [E] house-door action button. */
  setDoorPrompt(label) {
    if (!this.promptBtn) return;
    const key = label || "";
    if (this._lastDoorLabel === key) return;
    this._lastDoorLabel = key;
    this.promptBtn.classList.toggle("hidden", !label);
    if (label) this.promptText.textContent = label;
  }
  /** Enters the nearby house or exits the current interior when E or the button is triggered. */
  triggerActiveDoor() { if (!this.isTransitioning && !this.npcManager?.dialogue?.isOpen && !this.isWelcomeLock && this.playerController?.vrm) { if (this.isInside() && this.isNearExitDoor) this.exitHouse(); else if (!this.isInside() && this.nearbyPortal) this.enterHouse(this.nearbyPortal); } }

  /** Plays a smooth 1.1s door-opening + walk-across-threshold animation before transitioning inside. */
  async playDoorEntryAnimation(portal) {
    const doors = portal.id === "character-home" ? this.villageScene.userData.homeDoors : null;
    const vrm = this.playerController?.vrm;
    if (!doors || !vrm) return;
    tetSfx.play("door_open");
    this.playerController.velocity.set(0, 0, 0);
    this.playerController.posture = "busy_3d";
    const inYaw = portal.exitYaw + Math.PI;
    vrm.scene.rotation.set(0, inYaw, 0);
    const startPos = vrm.scene.position.clone();
    const targetPos = new THREE.Vector3(portal.doorX - Math.sin(portal.exitYaw) * 0.55, startPos.y, portal.doorZ - Math.cos(portal.exitYaw) * 0.55);
    const t0 = performance.now();
    await new Promise((resolve) => {
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / 2300);
        const open = Math.min(1, t / 0.52), sOpen = open * open * open * (open * (open * 6 - 15) + 10);
        doors.leftPivot.rotation.y = sOpen * 1.35; doors.rightPivot.rotation.y = -sOpen * 1.35;
        if (t > 0.40) {
          const w = (t - 0.40) / 0.60, sw = w * w * (3 - 2 * w);
          const prevY = vrm.scene.position.y;
          vrm.scene.position.lerpVectors(startPos, targetPos, sw);
          const groundY = this.playerController.collisionSystem?.getGroundHeight(vrm.scene.position.x, vrm.scene.position.z) ?? startPos.y;
          vrm.scene.position.y = prevY + (Math.max(startPos.y, groundY) - prevY) * 0.28;
          this.playerController.animState?.update(0.016, 1.4, false);
        }
        if (t < 1) requestAnimationFrame(tick); else resolve();
      };
      requestAnimationFrame(tick);
    });
    this.playerController.posture = "stand";
  }

  /** Refreshes active Character Home interior props and morning NPCs when Day 23 starts inside. */
  refreshForDay23() {
    this.routines.isEnabled = false;
    this.interactions.day23Indoor.onRoutinesReady = (npcs) => this.routines.enable(npcs);
    if (this.interiorScene && this.roomRefs) this.interactions.day23Indoor.setupInterior(this.interiorScene, this.roomRefs, this.indoorNpcs);
  }

  /** Smoothly transitions into the 3-bay house interior with wall-safe camera clamping. */
  async enterHouse(portal, skipDoorAnim = false, wakeInBedroom = false) {
    this.isTransitioning = true; this.setDoorPrompt(null);
    this.npcManager?.dialogue.setPrompt(null);
    if (!skipDoorAnim) await this.playDoorEntryAnimation(portal);
    const enterTitle = i18n.isEn() ? TetEntityLocaleHelper.localizePortalTitle(portal.id, portal.title) : portal.title;
    await this.loadingScreen.runTransition(
      i18n.pick(`Đang vào ${enterTitle}...`, `Entering ${enterTitle}...`),
      i18n.pick("Không gian 3 gian ấm cúng đón xuân", "Stepping into the warm 3-bay Tet home"),
      async () => {
      const doors = this.villageScene.userData.homeDoors;
      if (doors) { doors.leftPivot.rotation.y = 0; doors.rightPivot.rotation.y = 0; }
      this.interiorScene = new THREE.Scene(); this.indoorNpcs = [];
      this.interiorScene.environment = this.villageScene.environment;
      this.interiorScene.environmentIntensity = 0.06;
      this.roomRefs = HouseInteriorSceneBuilder.build(this.interiorScene, portal);
      this.roomRefs?.windowView?.update(0, { mode: this.environment?.atmosphereMode || "day", minutesOfDay: tetClockService.minutesOfDay });
      this.interiorCollision = new VillageCollisionSystem("indoor"); this.interiorCollision.collectFromScene(this.interiorScene, "indoor");
      const indoorCamCol = new CameraCollisionResolver(); indoorCamCol.collectFromScene(this.interiorScene);
      if (portal.id === "character-home") {
        this.indoorNpcs = HomeFamilySpawner.spawn(this.interiorScene);
        if (day23State.isDay23) this.refreshForDay23();
        else if(!day24.active) this.questManager?.completeQuest("enter-home-22");
      }
      for (const npc of this.indoorNpcs) if (npc.entity) { npc.entity.domain = "indoor"; this.interiorCollision.physicsWorld.registerEntity(npc.entity); }
      this.navigation = new InteriorNavigation(this.interiorCollision, this.indoorNpcs, this.playerController);
      this.playerController.interiorNavigation = this.navigation;
      for (const npc of this.indoorNpcs) npc.interiorNavigation = this.navigation;
      const vrmScene = this.playerController.vrm.scene; this.villageScene.remove(vrmScene);
      this.playerController.velocity.set(0, 0, 0); this.playerController.animState?.playClip("Idle");
      if (wakeInBedroom) { vrmScene.position.set(-5.6, 0, -2.5); vrmScene.rotation.set(0, 0, 0); }
      else { vrmScene.position.set(0, 0, 4.4); vrmScene.rotation.set(0, Math.PI, 0); }
      this.interiorScene.add(vrmScene);
      if (this.playerController.entity) { this.playerController.entity.domain = "indoor"; this.playerController.entity.meshRoot = vrmScene; this.interiorCollision.physicsWorld.registerEntity(this.playerController.entity); }
      const rig = this.playerController.cameraRig; rig.yaw = 0; rig.pitch = -0.18;
      rig.targetDistance = 3.8; rig.currentDistance = 3.8; rig.effectiveDistance = 3.8;
      rig.roomBounds = { minX: -10.85, maxX: 10.85, minZ: -5.95, maxZ: 5.95, maxY: 3.65 };
      rig.indoorCameraCollider = indoorCamCol;
      rig.occluderMeshes = [];
      this.playerController.isIndoor = true; this.activePortal = portal;
      await this.loadingScreen.waitFrames(1);
      if (this.renderer.compileAsync) await this.renderer.compileAsync(this.interiorScene, this.camera);
      else this.renderer.compile(this.interiorScene, this.camera);
    });
    if (portal.id === "character-home" && !this.hasPlayedHomeWelcome && !day23State.isDay23 && !day24.active) {
      this.hasPlayedHomeWelcome = true;
      tetClockService.completeCheckpoint("d22-home-ontime", 1, "Kịp bữa cơm tối", "Home in time for dinner");
      tetClockService.advanceTo(19 * 60 + 30);
      this.isWelcomeLock = true;
      this.homeWelcome = new HomeWelcome(this.indoorNpcs, this.playerController, this.npcManager.dialogue, () => {
        this.homeWelcome = null;
        this.isWelcomeLock = false;
        this.routines.enable(this.indoorNpcs);
      });
    }
    this.isTransitioning = false;
  }

  /** Smoothly returns the player outside to the exact doorstep of the house they entered. */
  async exitHouse() {
    this.isTransitioning = true; this.setDoorPrompt(null); const portal = this.activePortal;
    tetSfx.play("door_close");
    await this.loadingScreen.runTransition(
      i18n.pick("Đang bước ra sân...", "Stepping outside..."),
      i18n.pick("Trở lại Làng Tết", "Returning to Tet Village"),
      async () => {
      const vrmScene = this.playerController.vrm.scene; this.interiorScene.remove(vrmScene);
      this.interiorScene.environment = null;
      this.playerController.velocity.set(0, 0, 0); this.playerController.animState?.playClip("Idle");
      SceneDisposalHelper.disposeScene(this.interiorScene, vrmScene);
      vrmScene.position.set(portal.exitX, 0.1, portal.exitZ); vrmScene.rotation.set(0, portal.exitYaw, 0); this.villageScene.add(vrmScene);
      this.playerController.cameraRig.roomBounds = null; this.playerController.cameraRig.occluderMeshes = []; this.playerController.cameraRig.indoorCameraCollider = null;
      this.playerController.cameraRig.targetDistance = 5.8; this.playerController.cameraRig.effectiveDistance = 5.8;
      this.playerController.interiorNavigation = null;
      this.interiorCollision?.physicsWorld?.clear();
      if (this.playerController.entity) { this.playerController.entity.domain = "outdoor"; this.playerController.entity.setBusy(false); this.playerController.collisionSystem?.physicsWorld?.registerEntity(this.playerController.entity); }
      this.laterHome=null;
      this.playerController.isIndoor = false; this.activePortal = null; this.interiorScene = null; this.indoorNpcs = [];
      await this.loadingScreen.waitFrames(1);
      if (this.renderer.compileAsync) await this.renderer.compileAsync(this.villageScene, this.camera);
      else this.renderer.compile(this.villageScene, this.camera);
    });
    this.isTransitioning = false;
  }
}
