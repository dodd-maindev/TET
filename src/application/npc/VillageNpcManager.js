import { NpcCharacterAgent } from "./NpcCharacterAgent.js";
import { ReunionDialogueScript } from "../../domain/day22/ReunionDialogueScript.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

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
    this.dialogue.onSpeakerChange((speaker) => {
      for (const n of this.npcs) n.setTalking(Boolean(speaker && n.name === speaker));
    });

    window.addEventListener("keydown", (e) => {
      if (document.activeElement?.tagName === "INPUT" || this.dialogue.isOpen || this.playerCtrl?.isIndoor) return;
      if (e.key.toLowerCase() !== "f") return;
      if (this.playerCtrl && this.playerCtrl.posture !== "stand") { this.playerCtrl.standUp(); return; }
      if (this.nearestNpc) this.startConversation(this.nearestNpc);
      else if (this.nearestSeat && this.playerCtrl) this.playerCtrl.setPosture("sit", [this.nearestSeat.x, this.nearestSeat.y, this.nearestSeat.z], this.nearestSeat.yaw);
    });
  }

  /** Spawns Ba and Me in the Central Home courtyard (hidden during evening indoor phase). */
  spawnParents() {
    this.dad = new NpcCharacterAgent({ id: "dad", name: "Ba", role: "dad", homePos: [3.2, 0.1, -3.5], greetPos: [1.3, 0.1, -5.2], optionalVrmUrl: "/models/npc_dad.vrm", scene: this.scene });
    this.mom = new NpcCharacterAgent({ id: "mom", name: "Mẹ", role: "mom", homePos: [-1.4, 0.1, -2.0], greetPos: [-1.1, 0.1, -5.0], optionalVrmUrl: "/models/npc_mom.vrm", scene: this.scene });
    this.dad.group.visible = false; this.mom.group.visible = false;
    this.npcs.push(this.dad, this.mom);
  }

  /** Updates the stored player name used in personalized NPC dialogues. */
  setPlayerName(name) { this.playerName = name || "Người Con Xa Quê"; }

  /** Updates outdoor NPCs, checks outdoor stone stools, and refreshes the [F] prompt. */
  update(dt, playerPose) {
    if (!playerPose) return;
    if (this.dialogue.isOpen) { for (const n of this.npcs) if (n.group.visible) n.update(dt, playerPose); return; }
    if (this.playerCtrl && this.playerCtrl.posture !== "stand") {
      this.dialogue.setPrompt(this.playerCtrl.posture === "busy_3d" ? null : i18n.pick("Đứng dậy (Nhấn F hoặc WASD)", "Stand up (Press F or WASD)"));
      return;
    }

    let closest = null, bestDist = 4.6;
    for (const npc of this.npcs) {
      if (!npc.group.visible) continue;
      npc.update(dt, playerPose);
      const p = this.playerCtrl?.vrm?.scene.position;
      if (p && this.playerCtrl.posture === "stand") {
        const dx = p.x - npc.group.position.x, dz = p.z - npc.group.position.z, dist = Math.hypot(dx, dz);
        if (dist > 0.001 && dist < 0.62) { p.x = npc.group.position.x + (dx / dist) * 0.62; p.z = npc.group.position.z + (dz / dist) * 0.62; }
      }
      if (npc.state === "walking_indoor" || npc.state === "indoor") continue;
      const d = Math.hypot(playerPose.x - npc.group.position.x, playerPose.z - npc.group.position.z);
      if (d < bestDist) { bestDist = d; closest = npc; }
    }
    this.nearestNpc = closest;
    this.nearestSeat = null;
    if (closest) {
      this.dialogue.setPrompt(!this.hasCompletedReunion ? "Chào Ba Mẹ trở về nhà ăn Tết" : `Trò chuyện với ${closest.name}`);
      return;
    }
    for (const s of this.outdoorSeats) {
      if (Math.hypot(playerPose.x - s.x, playerPose.z - s.z) < 2.1) { this.nearestSeat = s; break; }
    }
    this.dialogue.setPrompt(this.nearestSeat ? i18n.pick(this.nearestSeat.label, "Sit on courtyard stone stool") : null);
  }

  /** Starts either the first emotional homecoming reunion or casual family chat. */
  startConversation(npc) {
    const lines = !this.hasCompletedReunion ? ReunionDialogueScript.buildFirstReunion(this.playerName) : ReunionDialogueScript.buildCasualChat(npc.name, this.playerName);
    this.dialogue.startDialogue(lines, () => {
      this.hasCompletedReunion = true;
      this.mom.walkIntoDoor(-0.35, -0.55); this.dad.walkIntoDoor(0.35, -0.55);
      this.dialogue.setPrompt(null); this.questManager?.completeQuest("reunion-parents");
    });
  }
}
