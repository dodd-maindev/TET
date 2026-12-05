import { FamilyRoutineController } from "../interior/FamilyRoutineController.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Commands indoor family members (Mom, Grandma, Grandpa) to stand up from chairs
 * and walk on foot to the front exit door when invited outside to the Cay Neu.
 */
export class Day23IndoorFamilyExitHelper {
  /** Stands up seated family members and routes them obstacle-free to the front door. */
  static startWalkOut(indoorNpcs = [], hud = null) {
    const targets = indoorNpcs.filter((n) => n?.group?.visible && n.role !== "dad");
    targets.forEach((npc, idx) => {
      npc.lockRoutine = true;
      npc._exitingForCayNeu = true;
      const sx = [-0.55, 0, 0.55][idx % 3];
      const via = FamilyRoutineController.buildSafePath(npc.group.position.x, npc.group.position.z, { room: "living", x: sx, z: 4.1 });
      via.push([sx, 4.1]);
      npc.assignTask(0, 5.25, 0, false, via, 0.46, { label: "đang đi bộ ra cửa", anim: "idle", prop: "none" });
    });
    hud?.show?.(i18n.pick("🚶 Ông, Bà và Mẹ đang đứng dậy đi bộ ra cửa! Bạn ra cửa nhấn [E] bước ra sân cùng cả nhà nhé!", "🚶 Grandpa, Grandma & Mom are walking to the door! Step outside [E] to join them!"), 100);
    setTimeout(() => hud?.hide?.(), 3800);
  }

  /** Hides exiting family NPCs cleanly once they step across the indoor front threshold. */
  static update(indoorNpcs = []) {
    for (const npc of indoorNpcs) {
      if (!npc?._exitingForCayNeu || !npc.group?.visible) continue;
      if (npc.state !== "walking_task" && npc.group.position.z >= 4.75) {
        npc._exitingForCayNeu = false;
        npc.group.visible = false;
      }
    }
  }
}
