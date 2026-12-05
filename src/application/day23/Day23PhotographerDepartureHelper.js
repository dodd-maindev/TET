import { NpcObstacleAvoidanceHelper } from "../npc/NpcObstacleAvoidanceHelper.js";

const DEPART_WPS = [[2.2, -16.2], [0.4, -20.5], [0.0, -30.0], [0.0, -45.0], [0.0, -60.0], [0.0, -70.0]];

/**
 * Animates Bac Pho Nhay packing his tripod & easel after the Day 23 Cay Neu portrait
 * and walking slowly home along the central village road out the village gate.
 */
export class Day23PhotographerDepartureHelper {
  /** Begins the post-portrait packing and homeward walk sequence for Bac Pho Nhay. */
  static start(svc) {
    svc.departing = true;
    svc.stationLocked = true;
    svc.departState = { phase: "pack", t: 0, wpIdx: 0 };
    svc.npc.setSpecialHint(false);
    svc.npc.setTalking(false);
    svc.npc.state = "busy";
    svc.npc.currentChoreAnim = "idle";
  }

  /** Steps packing of tripod/easel (0-2.9s), goodbye wave, and village-gate walk-out. */
  static update(svc, dt, playerPose = null, collisionSystem = null) {
    const st = svc.departState, npc = svc.npc, { tripod, easel } = svc.gear || {};
    if (!st || st.phase === "gone" || !npc?.group) return;

    if (st.phase === "pack") {
      st.t += dt;
      const t = st.t;
      if (t < 1.25) {
        this.stepToTarget(npc, 2.25, -14.7, 1.5, dt);
        this.foldProp(npc, tripod, (t - 0.55) / 0.70, t < 0.75);
        if (t >= 1.20 && tripod) { tripod.visible = false; npc.setChoreProp?.("tool"); }
      } else if (t < 2.50) {
        if (tripod) tripod.visible = false;
        this.stepToTarget(npc, 3.15, -14.55, 1.5, dt);
        this.foldProp(npc, easel, (t - 1.85) / 0.65, t < 2.0);
        if (t >= 2.45 && easel) easel.visible = false;
      } else if (t < 2.95) {
        if (easel) easel.visible = false;
        npc.turnToward(0, 1, dt * 8);
        npc.elapsed += dt; npc.animateLimbs(false);
        if (npc.limbs?.rightArm) npc.limbs.rightArm.rotation.set(-2.25 + Math.sin(t * 10) * 0.28, 0, -0.35);
      } else {
        st.phase = "walk"; st.wpIdx = 0;
        if (tripod) tripod.visible = false;
        if (easel) easel.visible = false;
      }
      return;
    }

    if (st.phase === "walk") {
      const [tx, tz] = DEPART_WPS[Math.min(st.wpIdx, DEPART_WPS.length - 1)];
      const res = NpcObstacleAvoidanceHelper.moveWithAvoidance(npc.group.position, tx, tz, 1.70, dt, playerPose ? [playerPose] : []);
      if (!res.arrived) {
        collisionSystem?.resolvePosition(npc.group.position, 0.34);
        npc.group.position.y = Math.max(0.06, collisionSystem?.getGroundHeight(npc.group.position.x, npc.group.position.z) ?? 0.06);
        npc.turnToward(res.steerX, res.steerZ, dt * 7);
        npc.elapsed += dt; npc.animateLimbs(true);
        if (npc.limbs?.prop) npc.limbs.prop.visible = true;
      } else if (st.wpIdx < DEPART_WPS.length - 1) {
        st.wpIdx += 1;
      } else {
        st.phase = "gone";
        npc.setChoreProp?.("none");
        npc.group.visible = false;
        if (tripod) tripod.visible = false;
        if (easel) easel.visible = false;
      }
    }
  }

  /** Moves NPC smoothly toward a nearby gear piece while animating limbs. */
  static stepToTarget(npc, tx, tz, speed, dt) {
    const dx = tx - npc.group.position.x, dz = tz - npc.group.position.z, dist = Math.hypot(dx, dz);
    if (dist > 0.14) {
      const step = Math.min(dist, speed * dt);
      npc.group.position.x += (dx / dist) * step;
      npc.group.position.z += (dz / dist) * step;
      npc.turnToward(dx, dz, dt * 8);
      npc.elapsed += dt; npc.animateLimbs(true);
    } else {
      npc.turnToward(0.3, 0.1, dt * 6);
      npc.elapsed += dt; npc.animateLimbs(false);
    }
  }

  /** Animates packing/folding arms and shrinks a gear prop cleanly before hiding it. */
  static foldProp(npc, prop, progress, walking) {
    if (!walking && npc.limbs?.leftArm && npc.limbs?.rightArm) {
      npc.limbs.rightArm.rotation.set(-0.95 - Math.sin(npc.elapsed * 7) * 0.22, 0, 0.25);
      npc.limbs.leftArm.rotation.set(-0.95 + Math.sin(npc.elapsed * 7) * 0.22, 0, -0.25);
    }
    if (prop) {
      const u = Math.max(0, Math.min(1, progress));
      prop.scale.setScalar(1 - u * 0.82);
    }
  }
}
