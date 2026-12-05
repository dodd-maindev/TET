import { Day23SideQuestDialogues } from "../../domain/day23/Day23SideQuestDialogues.js";
import { NpcObstacleAvoidanceHelper } from "../npc/NpcObstacleAvoidanceHelper.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

/**
 * Manages the extensible [Q] follow-along escort flow when the player chooses a family
 * portrait with Bac Pho Nhay, inviting any visible relative to walk behind to the red carpet.
 */
export class Day23PhotoEscortController {
  /** Initializes escort state bound to family-NPC provider, player, dialogue, HUD & Mom companion. */
  constructor({ getFamilyNpcs, playerCtrl, dialogue = null, hud, momCompanion }) {
    Object.assign(this, { getFamilyNpcs, playerCtrl, dialogue, hud, momCompanion, state: "idle", targetSpot: null, escortNpc: null, isMoving: false });
  }

  /** Starts seeking mode after the player asks Bac Pho Nhay for a family portrait. */
  startSeeking(spot) {
    this.state = "seeking"; this.targetSpot = spot; this.escortNpc = null;
    this.hud?.show(i18n.pick("👨‍👩‍👧 Chạy tới gần người thân (Mẹ/Bố) và nhấn [Q] để cùng đi ra thảm đỏ chụp ảnh nhé!", "👨‍👩‍👧 Walk up to a family member and press [Q] to bring them to the carpet!"), 20);
  }
  /** Returns true when this controller is actively guiding the given NPC to the red carpet. */
  isPausedForNpc(npc) { return Boolean(npc && this.state === "escorting" && this.escortNpc === npc); }
  /** Returns the nearest visible family member eligible for [Q] accompany prompt while seeking. */
  getPromptSpot(playerPose) {
    if (this.state !== "seeking" || !playerPose) return null;
    let best = null, minD = 3.4;
    for (const npc of this.getFamilyNpcs?.() || []) {
      if (!npc?.group?.visible) continue;
      const d = Math.hypot(playerPose.x - npc.group.position.x, playerPose.z - npc.group.position.z);
      if (d < minD) { minD = d; best = npc; }
    }
    if (!best) return null;
    return { type: "escort-grab", key: "Q", npc: best, x: best.group.position.x, z: best.group.position.z, r: 3.6, label: i18n.pick(`Gọi ${best.name} đi cùng ra thảm đỏ chụp ảnh`, `Ask ${best.name} to follow you to the carpet`) };
  }
  /** Toggles [Q] following on/off; when cancelled for Mom, restores her previous market flow. */
  handleQKey(playerPose) {
    if (this.state === "escorting") {
      tetSfx.play("escort_call"); const prev = this.escortNpc;
      this.escortNpc = null; this.state = "seeking";
      if (prev === this.momCompanion?.mom) this.momCompanion.resumeMarketFlow();
      this.hud?.show(i18n.pick(`👋 Đã để ${prev?.name || "người thân"} quay lại việc riêng. Nhấn [Q] gần người thân nếu muốn rủ lại!`, `👋 ${prev?.name || "Relative"} returned. Press [Q] near a family member to call them again!`), 20);
      return true;
    }
    if (this.state !== "seeking") return false;
    const spot = this.getPromptSpot(playerPose);
    if (!spot) return false;
    tetSfx.play("escort_call");
    const beginFollow = () => {
      spot.npc.setTalking(false); this.escortNpc = spot.npc; this.state = "escorting"; this.isMoving = false;
      this.hud?.show(i18n.pick(`🚶 ${spot.npc.name} đang đi theo bạn ra thảm đỏ chụp ảnh… (Nhấn [Q] để dừng)`, `🚶 ${spot.npc.name} is following you to the red carpet… ([Q] to cancel)`), 60);
    };
    this.playerCtrl?.animState?.triggerBow();
    if (this.dialogue) { spot.npc.setTalking(true); this.dialogue.startDialogue(Day23SideQuestDialogues.getEscortInviteLines(this.playerCtrl?.playerName || "Con", spot.npc.name), beginFollow); }
    else beginFollow();
    return true;
  }
  /** Moves the relative naturally behind the player without orbiting on in-place camera/body turns. */
  update(dt, playerPose, onArriveCarpet) {
    if (this.state !== "escorting" || !playerPose) return;
    const npc = this.escortNpc, spot = this.targetSpot;
    if (!npc?.group?.visible || !spot) { this.reset(); return; }
    const dx = playerPose.x - npc.group.position.x, dz = playerPose.z - npc.group.position.z, d = Math.hypot(dx, dz);
    if (d > 1.75) this.isMoving = true; else if (d < 1.22) this.isMoving = false;
    const moving = this.isMoving;
    if (moving && d > 1e-3) {
      // Constant calm human walk speed with obstacle avoidance when trailing the player
      const spd = 2.15, goalDist = Math.max(0, d - 1.15);
      if (goalDist > 0) {
        const res = NpcObstacleAvoidanceHelper.moveWithAvoidance(npc.group.position, playerPose.x, playerPose.z, Math.min(spd, goalDist / Math.max(dt, 1e-3)), dt, (this.getFamilyNpcs?.() || []).map((n) => n?.group?.position), npc.group.position);
        this.playerCtrl?.collisionSystem?.resolvePosition(npc.group.position, 0.36);
        npc.group.position.y = Math.max(0.06, this.playerCtrl?.collisionSystem?.getGroundHeight(npc.group.position.x, npc.group.position.z) ?? 0.06);
        npc.turnToward(res.steerX, res.steerZ, dt * 6);
      } else npc.turnToward(dx, dz, dt * 6);
    } else {
      npc.turnToward(dx, dz, dt * 4);
    }
    npc.elapsed += dt; npc.animateLimbs(moving);
    if (npc === this.momCompanion?.mom) this.momCompanion.keepBasketLevel();
    const dP = Math.hypot(playerPose.x - spot.x, playerPose.z - spot.z), dN = Math.hypot(npc.group.position.x - spot.x, npc.group.position.z - spot.z);
    if (dP < 2.25 && dN < 3.4) {
      const arrived = npc;
      this.state = "idle"; this.escortNpc = null; this.targetSpot = null;
      onArriveCarpet?.(spot, arrived);
    }
  }
  /** Cancels any active escort/seeking flow and clears its HUD banner. */
  reset() {
    if (this.state !== "idle") this.hud?.hide();
    this.state = "idle"; this.escortNpc = null; this.targetSpot = null;
  }
}
