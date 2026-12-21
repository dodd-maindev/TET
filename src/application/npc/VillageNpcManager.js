import { day24 } from "../../domain/day24/Day24.js";
import { Day24Outdoor } from "../day24/Day24Outdoor.js";
import { NpcCharacterAgent } from "./NpcCharacterAgent.js";
import { NpcObstacleAvoidanceHelper } from "./NpcObstacleAvoidanceHelper.js";
import { DynamicBodyCollisionResolver } from "../DynamicBodyCollisionResolver.js";
import { ReunionDialogueScript } from "../../domain/day22/ReunionDialogueScript.js";
import { Day22HiddenTasksDialogue } from "../../domain/day22/Day22HiddenTasksDialogue.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { BaSauEncounter } from "./BaSauEncounter.js";
import { BanyanSighting } from "./BanyanSighting.js";

/**
 * Orchestrates Tet Village NPCs, outdoor courtyard seats, and interactive F-key actions.
 */
export class VillageNpcManager {
  /** Initializes NPC collection, outdoor seats, quest hook, and binds the F interaction key. */
  constructor(scene, dialoguePresenter, questManager = null, playerCtrl = null) {
    this.scene = scene; this.dialogue = dialoguePresenter;
    this.questManager = questManager; this.playerCtrl = playerCtrl;
    this.npcs = []; this.playerName = "Người Con Xa Quê";
    this.hasCompletedReunion = false; this.nearestNpc = null; this.nearestSeat = null;
    this.outdoorSeats = [
      { x: -1.27, y: 0.1, z: -3.95, yaw: -Math.PI / 2 + 0.04, label: "Ngồi đôn đá uống trà ngoài sân" },
      { x: -3.57, y: 0.1, z: -3.86, yaw: Math.PI / 2 + 0.04, label: "Ngồi đôn đá uống trà ngoài sân" },
    ];
    this.spawnParents();
    this.baSau = new BaSauEncounter(scene, playerCtrl?.collisionSystem?.physicsWorld);
    this.npcs.push(this.baSau.npc);
    this.banyanSighting = new BanyanSighting(scene, playerCtrl?.collisionSystem);
    this.dialogue.onSpeakerChange((speaker) => {
      for (const n of this.npcs) n.setTalking(Boolean(speaker && n.name === speaker));
    });

    window.addEventListener("keydown", (e) => {
      if (document.activeElement?.tagName === "INPUT" || this.dialogue.isOpen || this.playerCtrl?.isIndoor) return;
      const k = e.key.toLowerCase();
      const canInteract = this.playerCtrl?.posture === "stand" && !this.playerCtrl?.cameraLockedByActivity && !this.day23?.isBusy();
      if (day24.active) {
        if (k==="f" && !e.repeat && !this.playerCtrl.cameraLockedByActivity) this.day24?.action?.();
        return;
      }
      if (canInteract && (k === "f" || k === "h") && !e.repeat &&
          this.banyanSighting.interact(k, this.playerCtrl.getPlayerPose(), this.dialogue)) return;
      if (k === "q" && this.day23?.handleEscortKey()) return;
      if (k !== "f") return;
      if (this.day23?.handleInteract()) return;
      if (this.day23?.isBusy() || this.playerCtrl?.cameraLockedByActivity || this.playerCtrl?.posture === "busy_3d") return;
      if (this.playerCtrl && this.playerCtrl.posture !== "stand") { this.playerCtrl.standUp(); return; }
      if (this.nearestNpc) this.startConversation(this.nearestNpc);
      else if (this.nearestSeat && this.playerCtrl) this.playerCtrl.setPosture("sit", [this.nearestSeat.x, this.nearestSeat.y, this.nearestSeat.z], this.nearestSeat.yaw);
    });
  }

  /** Spawns Bo, Me, and a strolling village Neighbor walking naturally along the lane near Nha Bac Ca. */
  spawnParents() {
    this.dad = new NpcCharacterAgent({ id: "dad", name: "Bố", role: "dad", homePos: [3.2, 0.1, -3.5], greetPos: [1.3, 0.1, -5.2], avatar: "cozy-family", scene: this.scene });
    this.mom = new NpcCharacterAgent({ id: "mom", name: "Mẹ", role: "mom", homePos: [-1.4, 0.1, -2.0], greetPos: [-1.1, 0.1, -5.0], avatar: "cozy-family", scene: this.scene });
    this.neighbor = new NpcCharacterAgent({ id: "neighbor-22", name: "Bác Hàng Xóm", role: "grandpa", propType: "none", homePos: [11.5, 0.0, -35.0], greetPos: [11.5, 0.0, -35.0], avatar: "cozy-family", cozyModel: "neighbor", scene: this.scene });
    this.neighborStroll = [[11.5, -35.0], [2.4, -36.5], [1.0, -24.5], [-10.5, -23.0]];
    this.neighborWpIdx = 1; this.neighborWait = 0; this.neighborGreeted = false;
    this.neighbor.state = "idle";
    this.dad.group.visible = false; this.mom.group.visible = false;
    this.npcs.push(this.dad, this.mom, this.neighbor);
  }

  /** Moves the village neighbor smoothly along the evening lane and reveals a subtle hint only when nearby. */
  updateNeighborStroll(dt, playerPose) {
    const nb = this.neighbor;
    if (!nb) return;
    if (day23State.isDay23) { nb.group.visible = false; nb.setSpecialHint(false); return; }
    if (!nb.group.visible) return;
    const distToPlayer = Math.hypot(playerPose.x - nb.group.position.x, playerPose.z - nb.group.position.z);
    nb.setSpecialHint(!this.neighborGreeted && distToPlayer < 11.5);
    if (nb.isTalkingFlag || this.dialogue.isOpen) return;
    if (this.neighborWait > 0) { this.neighborWait -= dt; nb.animateLimbs(false); return; }
    const [tx, tz] = this.neighborStroll[this.neighborWpIdx];
    const obstacles = [{ x: playerPose.x, z: playerPose.z, r: 0.48 }];
    for (const n of this.npcs) if (n !== nb && n.group.visible && n.state !== "indoor") obstacles.push(n.group.position);
    const res = NpcObstacleAvoidanceHelper.moveWithAvoidance(nb.group.position, tx, tz, 1.15, dt, obstacles, nb.group.position, this.playerCtrl?.collisionSystem, 0.36);
    if (!res.arrived) { nb.turnToward(res.steerX, res.steerZ, dt * 6); nb.animateLimbs(true); }
    else { this.neighborWait = 2.4; this.neighborWpIdx = (this.neighborWpIdx + 1) % this.neighborStroll.length; nb.animateLimbs(false); }
  }

  /** Attaches the outdoor Day 23 coordinator for village prompts and interactions. */
  setDay23Coordinator(coord) { this.day23 = coord; }
  /** Updates the stored player name used in personalized NPC dialogues. */
  setPlayerName(name) { this.playerName = name || "Người Con Xa Quê"; }

  /** Updates outdoor NPCs, checks outdoor stone stools, and refreshes the [F] prompt. */
  update(dt, playerPose, isOverview = false) {
    if (!playerPose) return;
    if(day24.active){this.day24 ??= new Day24Outdoor(this); this.day24.update(dt,playerPose); return;}
    if (this.day23 && day23State.isDay23) {
      this.baSau.npc.group.visible = false;
      this.day23.update(dt, playerPose, isOverview);
      if (this.day23.isBusy()) { this.dialogue.setPrompt(null); return; }
    }
    if (this.dialogue.isOpen) { for (const n of this.npcs) if (n.group.visible) n.update(dt, playerPose); return; }
    if (this.playerCtrl && this.playerCtrl.posture !== "stand") {
      this.dialogue.setPrompt(this.playerCtrl.posture === "busy_3d" ? null : i18n.pick("Đứng dậy (Nhấn F hoặc WASD)", "Stand up (Press F or WASD)"));
      return;
    }
    this.banyanSighting.update(dt, playerPose, this.playerCtrl?.cameraRig?.camera, tetClockService.minutesOfDay, isOverview);

    this.updateNeighborStroll(dt, playerPose);
    let closest = null, bestDist = 4.6;
    for (const npc of this.npcs) {
      if (!npc.group.visible) continue;
      if (npc !== this.neighbor) npc.update(dt, playerPose);
      else npc.elapsed += dt;
      if (npc.state === "walking_indoor" || npc.state === "indoor") continue;
      const dx = playerPose.x - npc.group.position.x, dz = playerPose.z - npc.group.position.z;
      npc._playerDistSq = dx * dx + dz * dz;
      const d = Math.hypot(dx, dz);
      if (d < bestDist) { bestDist = d; closest = npc; }
    }
    const p = this.playerCtrl?.vrm?.scene.position;
    if (p && this.playerCtrl.posture === "stand") {
      DynamicBodyCollisionResolver.resolvePlayerAgainstNpcs(p, this.playerCtrl.velocity, this.npcs, 0.72, this.playerCtrl);
      this.playerCtrl.collisionSystem?.resolvePosition(p, 0.36);
    }
    this.nearestNpc = closest;
    this.nearestSeat = null;
    const banyanPrompt = isOverview ? null : this.banyanSighting.prompt(playerPose);
    if (banyanPrompt) { this.dialogue.setPrompt(banyanPrompt.label, banyanPrompt.key); return; }
    if (closest) {
      if (closest === this.baSau.npc) {
        this.dialogue.setPrompt(i18n.pick("Hỏi Bà Sáu đang dọn hàng", "Talk to Aunt Sáu as she packs up"));
      } else if (closest.id === "neighbor-22") {
        this.dialogue.setPrompt(i18n.pick("Chào hỏi Bác Hàng Xóm", "Greet the Village Neighbor"));
      } else {
        this.dialogue.setPrompt(!this.hasCompletedReunion ? i18n.pick("Chào Bố Mẹ trở về nhà ăn Tết", "Greet parents on homecoming") : `${i18n.pick("Trò chuyện với", "Talk to")} ${closest.name}`);
      }
      return;
    }
    if (this.day23?.activeSpot) { this.dialogue.setPrompt(this.day23.activeSpot.label, this.day23.activeSpot.key || "F"); return; }
    for (const s of (this.scene?.userData?.courtyardStoneTeaSet?.seats || this.outdoorSeats)) {
      if (Math.hypot(playerPose.x - s.x, playerPose.z - s.z) < 2.1) { this.nearestSeat = s; break; }
    }
    this.dialogue.setPrompt(this.nearestSeat ? i18n.pick(this.nearestSeat.label, "Sit on courtyard stone stool") : null);
  }

  /** Starts either the roadside neighbor greeting, first homecoming reunion, or casual family chat. */
  startConversation(npc) {
    if (npc === this.baSau.npc) { this.baSau.talk(this.dialogue); return; }
    if (npc.id === "neighbor-22") {
      const p = this.playerCtrl?.vrm?.scene;
      if (p) {
        const dx = npc.group.position.x - p.position.x, dz = npc.group.position.z - p.position.z;
        p.rotation.y = Math.atan2(dx, dz);
      }
      this.playerCtrl?.animState?.triggerBow();
      npc.setTalking(true);
      this.dialogue.startDialogue(Day22HiddenTasksDialogue.getNeighborLines(this.playerName), () => {
        npc.setTalking(false); this.neighborGreeted = true; npc.setSpecialHint(false);
        this.neighborWpIdx = 0; this.neighborWait = 0.6;
        tetClockService.awardBonus("d22-neighbor", 1, "Lễ độ với láng giềng", "Polite to the neighbor");
      });
      return;
    }
    const lines = !this.hasCompletedReunion ? ReunionDialogueScript.buildFirstReunion(this.playerName) : ReunionDialogueScript.buildCasualChat(npc.name, this.playerName);
    this.dialogue.startDialogue(lines, () => {
      this.hasCompletedReunion = true;
      this.mom.walkIntoDoor(-0.35, -0.55); this.dad.walkIntoDoor(0.35, -0.55);
      this.dialogue.setPrompt(null); this.questManager?.completeQuest("reunion-parents");
    });
  }
}
