import { FamilyRoutineSchedule } from "../../domain/FamilyRoutineSchedule.js";

/**
 * Rotates indoor family NPCs through 24 authentic Vietnamese Tet household routines with obstacle-free routing.
 */
export class FamilyRoutineController {
  /** Initializes per-NPC routine indices and staggered transition timers. */
  constructor() { this.states = new Map(); this.isEnabled = false; }

  /** Activates autonomous rotating Tet routines and dispatches every NPC to their exact initial chore. */
  enable(npcs) {
    this.isEnabled = true;
    npcs.forEach((npc, idx) => {
      this.states.set(npc.id, { index: 0, timer: 16 + idx * 4.5 });
      const task = FamilyRoutineSchedule.getRoutinesForRole(npc.role)[0];
      if (!task) return;
      const via = FamilyRoutineController.buildSafePath(npc.group.position.x, npc.group.position.z, task);
      npc.assignTask(task.x, task.z, task.yaw, Boolean(task.seat), via, task.seatH || 0.46, task);
    });
  }

  /** Computes an obstacle-free waypoint path between any two kitchen/living-room spots. */
  static buildSafePath(fromX, fromZ, task) {
    const via = [];
    const fromKitchen = fromX > 4.2, toKitchen = task.room === "kitchen";
    if (fromKitchen && fromZ > 0.35) via.push([5.45, 0.0]);
    if (fromKitchen && !toKitchen) via.push([4.20, -1.55], [2.55, -2.15]);
    else if (!fromKitchen && toKitchen) {
      if (fromZ > 0.35) via.push([2.55, 1.15], [4.20, 0.65], [5.45, -1.55]);
      else via.push([2.55, -2.15], [4.20, -1.55], [5.45, -1.55]);
    } else if (!fromKitchen && !toKitchen) {
      const sideX = fromX >= 0 ? 2.55 : -2.55;
      if (fromZ > 0.35 && task.z <= 0.35) via.push([sideX, 1.05], [sideX, -2.15], [task.x >= 0 ? 1.12 : -1.12, -2.15]);
      else if (fromZ <= 0.35 && task.z > 0.35) via.push([sideX, -2.15], [sideX, 1.05]);
      else if (fromZ > -1.75 && task.z < -1.75) via.push([fromX >= 0 ? 1.12 : -1.12, -2.15]);
      else if (fromZ < -1.75 && task.z > -1.75) via.push([task.x >= 0 ? 1.12 : -1.12, -2.15]);
      else if (Math.abs(fromX - task.x) > 1.4) via.push([fromX >= 0 ? 1.12 : -1.12, -2.15], [task.x >= 0 ? 1.12 : -1.12, -2.15]);
    }
    if (task.approach) via.push(task.approach);
    return via;
  }

  /** Advances staggered timers and sends idle/busy family members to their next Tet chore. */
  update(dt, npcs, isPaused) {
    if (!this.isEnabled || isPaused) return;
    for (const npc of npcs) {
      if (npc.state === "walking_task" || npc.isTalkingFlag) continue;
      const st = this.states.get(npc.id);
      if (!st) continue;
      st.timer -= dt;
      if (st.timer > 0) continue;
      const list = FamilyRoutineSchedule.getRoutinesForRole(npc.role);
      if (!list.length) continue;
      st.index = (st.index + 1) % list.length;
      st.timer = 15 + Math.random() * 8;
      const task = list[st.index];
      const via = FamilyRoutineController.buildSafePath(npc.group.position.x, npc.group.position.z, task);
      npc.assignTask(task.x, task.z, task.yaw, Boolean(task.seat), via, task.seatH || 0.46, task);
    }
  }
}
