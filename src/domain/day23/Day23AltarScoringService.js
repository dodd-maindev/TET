import * as THREE from "three";
import { Day23AltarTrayBuilder } from "../../infrastructure/day23/Day23AltarTrayBuilder.js";
import { ALTAR_COORDS } from "../../infrastructure/interior/AncestralAltarBuilder.js";

const STAND_CLEAR_Z = -4.08;
const CARRY_WPS = [[5.65, 2.91], [5.60, 2.45], [5.45, 0.0], [4.20, -1.25], [2.45, -2.25], [ALTAR_COORDS.TRAY_POS[0], STAND_CLEAR_Z]];
const smooth = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * c * (c * (c * 6 - 15) + 10); };

/**
 * Evaluates Day 23 Kitchen Gods feast selection, strict tray-rim containment, firework bonus
 * scoring, obstacle-safe chair routing, and zero-clipping high-lift tray placement onto Ban Tho.
 */
export class Day23AltarScoringService {
  /** Computes obstacle-safe waypoints around the dining table and chair to sit at (7.70, 3.38). */
  static buildChairRoute(px = 7.7, pz = 2.9) {
    if (pz <= 3.05) return [5.95, 9.45, 0.48, 2.52];
    const sx = px >= 7.7 ? 8.38 : 7.02, route = [];
    if (px > 7.15 && px < 8.25) route.push(new THREE.Vector3(px, 0, 3.88), new THREE.Vector3(sx, 0, 3.88));
    route.push(new THREE.Vector3(sx, 0, 2.91), new THREE.Vector3(7.70, 0, 2.91));
    return route;
  }

  /** Evaluates the arranged offerings against max-4 feast rule & strict rim containment. */
  static evaluate(items = [], innerRadius = 0.425) {
    const placed = items.filter((x) => x.placed), feast = placed.filter((x) => x.category === "feast"), core = placed.filter((x) => x.category === "core");
    const overflow = placed.filter((x) => Math.hypot(x.mesh.position.x, x.mesh.position.z) + (x.footprintR || 0.1) > innerRadius + 0.002);
    const hasOverflow = overflow.length > 0, feastScore = feast.reduce((s, x) => s + (x.points || 0), 0), coreScore = core.length === 3 ? 10 : 0, totalScore = feastScore + coreScore;
    const fireworkPoints = hasOverflow ? 0 : totalScore >= 23 ? 2 : totalScore >= 15 ? 1 : 0;
    let summaryVi = `✨ Mâm lễ: Cỗ ${feast.length}/4 (${feastScore}đ) + Lễ cơ bản ${core.length}/3 (${coreScore}đ) = ${totalScore}đ`;
    let summaryEn = `✨ Altar: Feast ${feast.length}/4 (${feastScore}pt) + Core ${core.length}/3 (${coreScore}pt) = ${totalScore}pt`;
    if (hasOverflow) { summaryVi = `⚠️ Có ${overflow.length} món bị tràn mép mâm! (0 điểm pháo hoa · ${totalScore}đ lễ vật)`; summaryEn = `⚠️ ${overflow.length} dish(es) overflowed the tray rim! (0 firework pts)`; }
    else if (fireworkPoints > 0) { summaryVi += ` · +${fireworkPoints} điểm pháo hoa! 🎆`; summaryEn += ` · +${fireworkPoints} Firework pts! 🎆`; }
    return { feastCount: feast.length, coreCount: core.length, hasOverflow, overflowNames: overflow.map((x) => x.id), feastScore, coreScore, totalScore, fireworkPoints, summaryVi, summaryEn };
  }

  /** Carries tray clear of Ban Tho, lifts HIGH above tabletop first, then extends & sets down gently. */
  static stepCarryTray(act, dt, camera) {
    const vrm = act.playerCtrl.vrm, pos = vrm.scene.position;
    if ((act.placeStepT ?? -1) < 0) {
      const [tx, tz] = CARRY_WPS[act.carryIdx], dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz);
      if (d > 0.14) {
        const s = Math.min(d, 2.25 * dt); pos.x += (dx / d) * s; pos.z += (dz / d) * s;
        act.playerCtrl.turnToward(new THREE.Vector3(dx, 0, dz), 9, dt); act.playerCtrl.animState?.update(dt, 1.5, false);
        Day23AltarTrayBuilder.animateVrm(vrm, "carry", 0, 0);
        if (act.altarGroup) { const y = vrm.scene.rotation.y; act.altarGroup.scale.setScalar(0.72); act.altarGroup.position.set(pos.x + Math.sin(y) * 0.37, 1.03, pos.z + Math.cos(y) * 0.37); act.altarGroup.rotation.y = y; }
        camera.position.lerp(new THREE.Vector3(pos.x - 1.6, 2.25, pos.z + 2.5), Math.min(1, dt * 3)); camera.lookAt(pos.x, 1.0, pos.z);
        vrm.update(dt); return false;
      }
      if (act.carryIdx < CARRY_WPS.length - 1) { act.carryIdx += 1; vrm.update(dt); return false; }
      act.placeStepT = 0; act.placeStartYaw = vrm.scene.rotation.y;
    }
    act.placeStepT += dt;
    const t = act.placeStepT, [ax, ay, az] = ALTAR_COORDS.TRAY_POS, bz = ALTAR_COORDS.BOW_STAND_Z, trayZClear = STAND_CLEAR_Z - 0.37;
    act.playerCtrl.animState?.playClip("Idle", false, 1.0);
    if (t < 0.35) {
      const u = smooth(t / 0.35); pos.set(ax, 0, STAND_CLEAR_Z);
      vrm.scene.rotation.y = act.placeStartYaw + Math.atan2(Math.sin(Math.PI - act.placeStartYaw), Math.cos(Math.PI - act.placeStartYaw)) * u;
      Day23AltarTrayBuilder.animateVrm(vrm, "carry", 0, 0);
      if (act.altarGroup) { act.altarGroup.position.set(ax, 1.03, trayZClear); act.altarGroup.rotation.set(0, 0, 0); }
    } else if (t < 1.05) {
      // Lift tray straight UP to y=1.44 while staying well outside Ban Tho front face (z=-4.90)
      const u = smooth((t - 0.35) / 0.70); pos.set(ax, 0, STAND_CLEAR_Z); vrm.scene.rotation.set(0, Math.PI, 0);
      Day23AltarTrayBuilder.animateVrm(vrm, "set_tray", u, 0);
      if (act.altarGroup) act.altarGroup.position.set(ax, 1.03 + (1.44 - 1.03) * u, trayZClear);
    } else if (t < 1.85) {
      // Extend high over Ban Tho lip first, then lower smoothly onto TRAY_POS in the final 40%
      const v = smooth((t - 1.05) / 0.80), down = smooth(Math.max(0, (v - 0.60) / 0.40));
      pos.set(ax, 0, STAND_CLEAR_Z + (bz - STAND_CLEAR_Z) * v); vrm.scene.rotation.set(0, Math.PI, 0);
      Day23AltarTrayBuilder.animateVrm(vrm, "set_tray", 1.0 - down * 0.25, 0);
      if (act.altarGroup) { act.altarGroup.position.set(ax, 1.44 - (1.44 - ay) * down, trayZClear + (az - trayZClear) * v); act.altarGroup.scale.setScalar(0.72 + (ALTAR_COORDS.TRAY_SCALE - 0.72) * v); }
    } else if (t < 2.45) {
      const w = smooth((t - 1.85) / 0.60); pos.set(ax * (1 - w), 0, bz); vrm.scene.rotation.set(0, Math.PI, 0);
      Day23AltarTrayBuilder.animateVrm(vrm, "set_tray", Math.max(0, 0.75 * (1 - w)), 0);
      if (act.altarGroup) { act.altarGroup.position.set(ax, ay, az); act.altarGroup.scale.setScalar(ALTAR_COORDS.TRAY_SCALE); }
    } else {
      pos.set(0.0, 0, bz); vrm.scene.rotation.set(0, Math.PI, 0);
      if (act.altarGroup) { act.altarGroup.position.set(ax, ay, az); act.altarGroup.scale.setScalar(ALTAR_COORDS.TRAY_SCALE); act.altarGroup.rotation.set(0, 0, 0); }
      Day23AltarTrayBuilder.spawnIncense(act.scene); vrm.update(dt); return true;
    }
    camera.position.lerp(new THREE.Vector3(2.45, 1.82, -3.35), Math.min(1, dt * 3.5)); camera.lookAt(0.95, 1.30, -5.05);
    vrm.update(dt); return false;
  }
}
