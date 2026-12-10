import { NpcSmartDetourStepper } from "../npc/NpcSmartDetourStepper.js";

/**
 * Walks Grandpa, Grandma, Mom, and Dad slowly on foot back through the front wooden double
 * doors after Grandpa's Cay Neu legend instead of vanishing abruptly on the stone stools.
 */
export class Day23FamilyHouseReturnHelper {
  /** Stands up all 4 seated family members and assigns table-clear waypoints to the doorway. */
  static createReturnWalkers(npcs, dad) {
    const specs = [
      { key: "grandpa", npc: npcs?.grandpa, wps: [[-2.81, -1.72], [-0.30, -1.85], [0.03, -0.35]] },
      { key: "grandma", npc: npcs?.grandma, wps: [[-4.85, -3.70], [-4.35, -5.80], [-0.35, -5.75], [-0.20, -1.85], [0.03, -0.35]] },
      { key: "mom", npc: npcs?.mom, wps: [[-3.65, -5.90], [-0.35, -5.75], [-0.20, -1.85], [0.03, -0.35]] },
      { key: "dad", npc: dad, wps: [[-0.35, -3.40], [-0.15, -1.85], [0.03, -0.35]] },
    ];
    return specs.filter((s) => s.npc).map((s, i) => {
      s.npc.standFromTable(); s.npc.setChoreProp?.("none"); s.npc.state = "idle_happy";
      s.npc.currentChoreAnim = "idle"; s.npc.group.visible = true;
      if (s.npc.nameplate) s.npc.nameplate.visible = true;
      return { ...s, idx: 0, delay: i * 0.55, entered: false };
    });
  }

  /** Steps each family member slowly to the front doors, swinging doors open on entry. */
  static updateReturnWalkers(walkers = [], dt = 0.016, collisionSystem = null, homeDoors = null) {
    let doorNeedOpen = false;
    for (const w of walkers) {
      const n = w.npc;
      if (!n || w.entered) continue;
      if (w.delay > 0) { w.delay -= dt; n.elapsed += dt; n.animateLimbs(false); continue; }
      const [tx, tz] = w.wps[Math.min(w.idx, w.wps.length - 1)];
      const dx = tx - n.group.position.x, dz = tz - n.group.position.z, dist = Math.hypot(dx, dz);
      const isFinal = w.idx >= w.wps.length - 1;
      if (Math.hypot(n.group.position.x - 0.03, n.group.position.z + 0.35) < 2.6) doorNeedOpen = true;
      if (dist > 0.22) {
        const res = NpcSmartDetourStepper.stepToward(n.group.position, tx, tz, 1.35, dt, w.idx > 0 && !isFinal ? collisionSystem : null, 0.26);
        const gy = Math.max(0.06, collisionSystem?.getGroundHeight(n.group.position.x, n.group.position.z) ?? 0.06);
        n.group.position.y += (gy - n.group.position.y) * Math.min(1, dt * 10);
        n.turnToward(res.steerX, res.steerZ, dt * 7); n.elapsed += dt; n.animateLimbs(true);
      } else if (!isFinal) {
        w.idx += 1;
      } else {
        w.entered = true; n.group.visible = false;
      }
    }
    if (homeDoors?.leftPivot && homeDoors?.rightPivot) {
      const target = doorNeedOpen ? 1.15 : 0;
      homeDoors.leftPivot.rotation.y += (target - homeDoors.leftPivot.rotation.y) * Math.min(1, dt * 5);
      homeDoors.rightPivot.rotation.y += (-target - homeDoors.rightPivot.rotation.y) * Math.min(1, dt * 5);
    }
    return walkers.every((w) => w.entered);
  }
}
