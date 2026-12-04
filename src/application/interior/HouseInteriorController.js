import * as THREE from "three";
import { HousePortalRegistry } from "../../domain/HousePortalRegistry.js";
import { HouseInteriorSceneBuilder } from "../../infrastructure/interior/HouseInteriorSceneBuilder.js";
import { InteriorInteractionController } from "./InteriorInteractionController.js";
import { HomeFamilySpawner } from "./HomeFamilySpawner.js";
import { FamilyRoutineController } from "./FamilyRoutineController.js";
import { VillageCollisionSystem } from "../VillageCollisionSystem.js";

/**
 * Manages entering and exiting every village house with room-clamped camera and indoor cooking parents.
 */
export class HouseInteriorController {
  /** Initializes portal list, interior scene state, and E/F key bindings. */
  constructor({ renderer, camera, villageScene, loadingScreen, villageMusic, onWakeDay23 }) {
    this.renderer = renderer; this.camera = camera; this.villageScene = villageScene;
    this.loadingScreen = loadingScreen; this.villageMusic = villageMusic; this.onWakeDay23 = onWakeDay23;
    this.portals = HousePortalRegistry.getAllPortals();
    this.interactions = new InteriorInteractionController(); this.routines = new FamilyRoutineController();
    this.activePortal = null; this.interiorScene = null; this.indoorNpcs = []; this.roomRefs = null;
    this.nearbyPortal = null; this.isNearExitDoor = false; this.isTransitioning = false;

    this.promptBtn = document.getElementById("door-prompt-button");
    this.promptText = document.getElementById("door-prompt-text");
    this.promptBtn?.addEventListener("click", () => this.triggerActiveDoor());
    window.addEventListener("keydown", (e) => {
      if (document.activeElement?.tagName === "INPUT" || this.isTransitioning) return;
      const k = e.key.toLowerCase();
      if (k === "e") this.triggerActiveDoor();
      if (k === "f" && this.isInside()) this.interactions.interact({ interiorScene: this.interiorScene, camera: this.camera, playerCtrl: this.playerController, indoorNpcs: this.indoorNpcs, dialogue: this.npcManager.dialogue, questManager: this.questManager, loadingScreen: this.loadingScreen, villageMusic: this.villageMusic, roomRefs: this.roomRefs, onWakeDay23: this.onWakeDay23 });
    });
  }

  /** Attaches player, NPC manager, and quest manager for indoor sync and quest completion. */
  bindSystems(playerController, npcManager, questManager) {
    this.playerController = playerController; this.npcManager = npcManager; this.questManager = questManager;
    npcManager?.dialogue?.onSpeakerChange((speaker) => {
      for (const n of this.indoorNpcs) n.setTalking(Boolean(speaker && n.name === speaker));
      if (this.playerController) this.playerController.isTalking = Boolean(speaker && (speaker === this.playerController.playerName || speaker === "con" || speaker === "Bạn"));
    });
  }
  /** Returns true when the player is currently inside a house interior scene. */
  isInside() { return Boolean(this.activePortal && this.interiorScene); }

  /** Checks proximity to village house doors or interior exit door and animates indoor NPCs. */
  update(dt, playerPose) {
    if (!playerPose || this.isTransitioning) return;
    if (this.isInside()) {
      const p = this.playerController.vrm?.scene.position;
      if (p && this.playerController.posture === "stand") {
        this.interiorCollision?.resolvePosition(p, 0.34);
        for (const n of this.indoorNpcs) {
          const dx = p.x - n.group.position.x, dz = p.z - n.group.position.z, dist = Math.hypot(dx, dz);
          if (dist > 0.001 && dist < 0.62) { p.x = n.group.position.x + (dx / dist) * 0.62; p.z = n.group.position.z + (dz / dist) * 0.62; }
        }
        p.x = Math.max(-10.65, Math.min(10.65, p.x)); p.z = Math.max(-5.75, Math.min(5.65, p.z)); p.y = 0;
      }
      this.roomRefs?.particles?.update(dt); this.roomRefs?.tvController?.update(dt);
      this.routines.update(dt, this.indoorNpcs, this.interactions.isBusyWith3dActivity() || this.npcManager.dialogue.isOpen);
      for (const npc of this.indoorNpcs) npc.update(dt, playerPose);
      this.interactions.update(dt, this.camera, playerPose, this.playerController, this.indoorNpcs, this.npcManager.dialogue);
      this.isNearExitDoor = !this.interactions.isBusyWith3dActivity() && Math.hypot(playerPose.x, playerPose.z - 5.65) < 2.05;
      this.setDoorPrompt(this.isNearExitDoor ? `Ra ngoài sân (${this.activePortal.title})` : null);
      this.renderer.render(this.interiorScene, this.camera);
      return;
    }
    let closest = null, best = 2.85;
    for (const portal of this.portals) {
      const d = Math.hypot(playerPose.x - portal.doorX, playerPose.z - portal.doorZ);
      if (d < best) { best = d; closest = portal; }
    }
    this.nearbyPortal = closest; this.setDoorPrompt(closest ? `Vào ${closest.title}` : null);
  }

  /** Shows or hides the clickable [E] house-door action button. */
  setDoorPrompt(label) { if (!this.promptBtn) return; this.promptBtn.classList.toggle("hidden", !label); if (label) this.promptText.textContent = label; }
  /** Enters the nearby house or exits the current interior when E or the button is triggered. */
  triggerActiveDoor() { if (!this.isTransitioning && this.playerController?.vrm) { if (this.isInside() && this.isNearExitDoor) this.exitHouse(); else if (!this.isInside() && this.nearbyPortal) this.enterHouse(this.nearbyPortal); } }

  /** Smoothly transitions into the 3-bay house interior with wall-safe camera clamping. */
  async enterHouse(portal) {
    this.isTransitioning = true; this.setDoorPrompt(null);
    this.npcManager?.dialogue.setPrompt(null);
    await this.loadingScreen.runTransition(`Đang vào ${portal.title}...`, "Không gian 3 gian ấm cúng đón xuân", async () => {
      this.interiorScene = new THREE.Scene(); this.indoorNpcs = [];
      this.roomRefs = HouseInteriorSceneBuilder.build(this.interiorScene, portal);
      this.interiorCollision = new VillageCollisionSystem(); this.interiorCollision.collectFromScene(this.interiorScene);
      if (portal.id === "character-home") {
        this.indoorNpcs = HomeFamilySpawner.spawn(this.interiorScene);
        this.questManager?.completeQuest("enter-home-22");
      }
      const vrmScene = this.playerController.vrm.scene; this.villageScene.remove(vrmScene);
      vrmScene.position.set(0, 0, 4.4); vrmScene.rotation.y = Math.PI; this.interiorScene.add(vrmScene);
      const rig = this.playerController.cameraRig; rig.yaw = 0; rig.pitch = -0.18;
      rig.targetDistance = 3.8; rig.currentDistance = 3.8; rig.effectiveDistance = 3.8;
      rig.roomBounds = { minX: -10.85, maxX: 10.85, minZ: -5.95, maxZ: 5.95, maxY: 3.65 };
      const walls = [];
      this.interiorScene.traverse((o) => {
        if (!o.isMesh || o.geometry?.type !== "BoxGeometry") return;
        o.updateWorldMatrix(true, false);
        const b = new THREE.Box3().setFromObject(o);
        if (b.max.y - b.min.y >= 1.5 && b.min.y < 3.6) walls.push(o);
      });
      rig.occluderMeshes = walls;
      this.playerController.isIndoor = true; this.activePortal = portal; this.renderer.compile(this.interiorScene, this.camera);
    });
    if (portal.id === "character-home" && !this.hasPlayedHomeWelcome) {
      this.hasPlayedHomeWelcome = true;
      HomeFamilySpawner.playFirstWelcome(this.indoorNpcs, this.playerController.playerName, this.npcManager.dialogue, () => this.routines.enable(this.indoorNpcs));
    }
    this.isTransitioning = false;
  }

  /** Smoothly returns the player outside to the exact doorstep of the house they entered. */
  async exitHouse() {
    this.isTransitioning = true; this.setDoorPrompt(null); const portal = this.activePortal;
    await this.loadingScreen.runTransition("Đang bước ra sân...", "Trở lại Làng Tết", async () => {
      const vrmScene = this.playerController.vrm.scene; this.interiorScene.remove(vrmScene);
      vrmScene.position.set(portal.exitX, 0.1, portal.exitZ); vrmScene.rotation.y = portal.exitYaw; this.villageScene.add(vrmScene);
      this.playerController.cameraRig.roomBounds = null; this.playerController.cameraRig.occluderMeshes = [];
      this.playerController.cameraRig.targetDistance = 5.8; this.playerController.cameraRig.effectiveDistance = 5.8;
      this.playerController.isIndoor = false; this.activePortal = null; this.interiorScene = null; this.indoorNpcs = [];
      this.renderer.compile(this.villageScene, this.camera);
    });
    this.isTransitioning = false;
  }
}
