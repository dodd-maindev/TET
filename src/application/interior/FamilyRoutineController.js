import { seatFree } from "../../domain/TeaRoom.js";
import { FamilyRoutineSchedule } from "../../domain/FamilyRoutineSchedule.js";
import { day23State } from "../../domain/day23/Day23StateService.js";

/**
 * Rotates indoor family NPCs through 24 authentic Vietnamese Tet household routines with obstacle-free routing.
 */
export class FamilyRoutineController {
  /** Initializes per-NPC routine indices and staggered transition timers. */
  constructor() { this.states = new Map(); this.isEnabled = false; }

  /** Returns eligible rotating tasks, keeping Mom clear of the gas stove until Day 23 stove scrubbing completes. */
  static getEligibleTasks(role) {
    const all = FamilyRoutineSchedule.getRoutinesForRole(role);
    if (role !== "mom" || !day23State.isDay23 || day23State.stoveCleaned) return all;
    return all.filter((t) => !(t.z < -4.0 && t.x < 8.4));
  }

  /** Activates autonomous rotating Tet routines and dispatches eligible NPCs to their initial chore. */
  enable(npcs) {
    this.states.clear(); this.isEnabled = true;
    npcs.forEach((npc, idx) => {
      this.states.set(npc.id, { index: 0, timer: 12 + idx * 3.5 });
      if (!npc.group?.visible || npc.lockRoutine) return;
      const task = FamilyRoutineController.getEligibleTasks(npc.role)[0];
      if (!task || (task.seat && !seatFree(task.x, task.z, npcs, npc))) return;
      if (npc.currentChoreAnim === task.anim && npc.isSeated === Boolean(task.seat) &&
          Math.hypot(task.x - npc.group.position.x, task.z - npc.group.position.z) < 0.01) return;
      const via = FamilyRoutineController.buildSafePath(npc.group.position.x, npc.group.position.z, task);
      npc.assignTask(task.x, task.z, task.yaw, Boolean(task.seat), via, task.seatH || 0.46, task);
    });
  }

  /** Ensures autonomous routines are active and registers any newly unlocked family members. */
  ensureActive(npcs, preserveWalking = false) {
    if (!this.isEnabled && !preserveWalking) { this.enable(npcs); return; }
    this.isEnabled = true;
    npcs.forEach((npc, idx) => {
      if (!this.states.has(npc.id)) this.states.set(npc.id, { index: 0, timer: preserveWalking ? 5 + idx * 3.5 : 10 + idx * 3 });
    });
  }

  /** Computes an obstacle-free waypoint path between any two kitchen/living-room spots. */
  static buildSafePath(fromX, fromZ, task) {
    const via = [];
    const fromKitchen = fromX > 4.2, toKitchen = task.room === "kitchen";
    if (fromX > 8.6 && fromZ > 0.5) via.push([9.65, 0.0]);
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

  static available(task, npcs, npc, playerSeat, physicsWorld = null) {
    if (physicsWorld?.slots?.isNearReservedSpot(task.x, task.z, npc?.entity?.id || npc?.id, 0.20)) return false;
    if (task.seat) return seatFree(task.x, task.z, npcs, npc, playerSeat);
    return !npcs.some(n => n !== npc && n.group?.visible &&
      [n.group.position, n.state === "walking_task" ? n.taskPath.at(-1) : null]
        .some(p => p && Math.hypot(p.x-task.x, p.z-task.z) < 0.55));
  }

  /** Advances staggered timers and sends idle/busy family members to their next Tet chore. */
  update(dt, npcs, isPaused, playerSeat = null, physicsWorld = null) {
    if (!this.isEnabled || isPaused) return;
    for (const npc of npcs) {
      if (!npc.group?.visible || npc.lockRoutine || npc.state === "walking_task" || npc.isTalkingFlag) continue;
      const st = this.states.get(npc.id);
      if (!st) continue;
      const nearStove = npc.role === "mom" && day23State.isDay23 && !day23State.stoveCleaned && npc.group.position.z < -4.0 && npc.group.position.x < 8.4;
      st.timer -= dt;
      if (!nearStove && st.timer > 0) continue;
      const list = FamilyRoutineController.getEligibleTasks(npc.role);
      if (!list.length) continue;
      st.index = nearStove ? 0 : (st.index + 1) % list.length;
      st.timer = 15 + Math.random() * 8;
      // Keep table-specific tasks aligned to their props. If occupied,
      // continue to the next routine rather than stacking two people.
      let task = list[st.index];
      for (let i = 0; i < list.length && !FamilyRoutineController.available(task, npcs, npc, playerSeat, physicsWorld); i++) {
        st.index = (st.index + 1) % list.length;
        task = list[st.index];
      }
      if (!FamilyRoutineController.available(task, npcs, npc, playerSeat, physicsWorld)) continue;
      const via = FamilyRoutineController.buildSafePath(npc.group.position.x, npc.group.position.z, task);
      npc.assignTask(task.x, task.z, task.yaw, Boolean(task.seat), via, task.seatH || 0.46, task);
    }
  }
}
