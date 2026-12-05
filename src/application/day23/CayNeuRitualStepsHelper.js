import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (c * 6 - 15) + 10); };

/**
 * Handles Earth-Deity pre-hoist prayer, tying 3 bamboo base guy ropes, and sprinkling
 * the protective white lime circle & bow-arrow around the newly erected Tet Cay Neu.
 */
export class CayNeuRitualStepsHelper {
  /** Updates the 2.8s calm Earth-Deity prayer beat in front of the offering stand (zero T-pose). */
  static updatePray(act, dt, camera) {
    act.prayT += dt;
    const vrm = act.playerCtrl.vrm, b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    const bow = Math.sin(Math.min(1, act.prayT / 2.8) * Math.PI);
    b("spine", 0.18 * bow, 0, 0); b("head", 0.14 * bow, 0, 0);
    if (bow > 0.05) {
      b("leftUpperArm", 0.2, -0.95 * bow, -1.1 + 0.32 * bow); b("rightUpperArm", 0.2, 0.95 * bow, 1.1 - 0.32 * bow);
      b("leftLowerArm", 0, -1.25 * bow, 0); b("rightLowerArm", 0, 1.25 * bow, 0);
    }
    act.boNpc?.limbs?.leftArm?.rotation.set(-0.95 * bow, 0, 0.2); act.boNpc?.limbs?.rightArm?.rotation.set(-0.95 * bow, 0, -0.2);
    camera.position.lerp(new THREE.Vector3(2.95, 1.72, -14.25), Math.min(1, dt * 3.4));
    camera.lookAt(2.95, 0.72, -10.85);
    act.hud.show(i18n.pick("🙏 Hai bố con thắp hương khấn Thổ Công, đất đai cầu bình an trước khi dựng Cây Nêu…", "🙏 Praying to the Earth Deity for household peace before raising the Cay Neu…"), Math.min(20, (act.prayT / 2.8) * 20));
    vrm.update(dt);
    if (act.prayT < 2.8) return;
    act.boNpc?.limbs?.leftArm?.rotation.set(0, 0, 0); act.boNpc?.limbs?.rightArm?.rotation.set(0, 0, 0);
    vrm.scene.position.set(3.45, 0.05, -11.35); vrm.scene.rotation.set(0, 1.15, 0);
    if (act.boNpc?.group) { act.boNpc.group.position.set(7.25, 0.05, -10.45); act.boNpc.group.rotation.y = -1.45; }
    act.neuStage = "decorate";
    act.cayNeu.trayOrnaments.forEach((o) => { o.pickup.visible = !o.attached; });
    act.hud.show(i18n.pick("🏮 Click 4 món trên chiếu (khánh, cờ ngũ hành, phướn, đèn) để treo lên Nêu (0/4)", "🏮 Click 4 mat ornaments to hang on the Cay Neu (0/4)"), 20);
  }

  /** Handles pointer clicks during stake-tying (3/3 guy ropes) and white-lime sprinkling. */
  static handleClick(act, raycaster) {
    const neu = act.cayNeu;
    if (act.neuStage === "tie_ropes") {
      for (const s of neu.guyStakes || []) {
        if (s.tied || raycaster.intersectObject(s.hitTarget, true).length === 0) continue;
        s.tied = true; s.rope.visible = true; s.hitRing.visible = false; act.reachT = 0; tetSfx.play("rope_tie");
        const tiedCnt = neu.guyStakes.filter((x) => x.tied).length;
        if (tiedCnt < 3) { act.hud.show(i18n.pick(`🪢 Đã giằng chắc ${tiedCnt}/3 dây cột cọc tre… Click tiếp cọc còn lại!`, `🪢 Secured ${tiedCnt}/3 guy ropes to bamboo stakes…`), 55 + tiedCnt * 10); return true; }
        act.neuStage = "lime";
        if (neu.limeGroup && neu.limeMat) { neu.limeGroup.visible = true; neu.limeMat.opacity = 0; }
        if (neu.limeRingGuide) neu.limeRingGuide.visible = true;
        act.hud.show(i18n.pick("🤍 Đã giằng vững 3 dây! Click vào vòng sáng quanh gốc tre để rắc vòng vôi trắng cầu bình an!", "🤍 All 3 ropes secured! Click the ring around the base to sprinkle protective white lime!"), 88);
        return true;
      }
      return false;
    }
    if (act.neuStage === "lime" && act.limeT < 0) {
      const hitLime = (neu.limeHitTarget && raycaster.intersectObject(neu.limeHitTarget, true).length > 0) || (neu.baseMound && raycaster.intersectObject(neu.baseMound, true).length > 0);
      if (!hitLime) return false;
      act.limeT = 0; tetSfx.play("lime_sprinkle"); return true;
    }
    return false;
  }

  /** Animates camera focus, guide ring pulse, and 2.0s white-lime ring & bow-arrow sprinkling. */
  static updateStage(act, dt, camera) {
    const neu = act.cayNeu, vrm = act.playerCtrl.vrm, b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.12;
    if (act.neuStage === "tie_ropes") {
      camera.position.lerp(new THREE.Vector3(5.95, 2.15, -12.65), Math.min(1, dt * 3.5)); camera.lookAt(4.2, 0.78, -9.8);
      (neu.guyStakes || []).forEach((s) => { if (!s.tied && s.hitRing) s.hitRing.scale.setScalar(pulse); });
    } else if (act.neuStage === "lime") {
      camera.position.lerp(new THREE.Vector3(5.55, 2.55, -12.45), Math.min(1, dt * 3.5)); camera.lookAt(4.2, 0.18, -10.2);
      if (neu.limeRingGuide && act.limeT < 0) neu.limeRingGuide.scale.setScalar(1 + Math.sin(performance.now() * 0.006) * 0.04);
      if (act.limeT >= 0) {
        act.limeT = Math.min(2.0, act.limeT + dt);
        const u = smooth(act.limeT / 2.0), sway = Math.sin(act.limeT * 6.5) * 0.35;
        b("spine", 0.26, sway * 0.25, 0); b("rightUpperArm", 0.25, 0.95 + sway, 0.65); b("leftUpperArm", 0.15, -0.45, -1.05);
        if (neu.limeMat) neu.limeMat.opacity = 0.92 * u;
        if (neu.limeRingGuide) neu.limeRingGuide.visible = false;
        tetSfx.play("lime_sprinkle", 0.65, 340);
        act.hud.show(i18n.pick("🤍 Đang rắc vòng vôi trắng & mũi tên hướng cổng bảo vệ sân nhà…", "🤍 Sprinkling protective white lime ring & arrow toward the gate…"), 88 + u * 12);
        if (act.limeT >= 2.0) {
          if (neu.earthAltarGroup) neu.earthAltarGroup.visible = false;
          day23State.cayNeuErected = true; day23State.phase = "sunset"; tetClockService.advanceTo(18 * 60 + 15);
          act.onErected?.(); act.finish();
        }
      }
    }
    if (act.reachT >= 0) { act.reachT += dt; const w = Math.sin(Math.min(1, act.reachT / 0.5) * Math.PI); b("spine", 0.22 * w, 0, 0); b("leftUpperArm", 0.2, -0.8 * w, -1.0 + 0.4 * w); b("rightUpperArm", 0.2, 0.8 * w, 1.0 - 0.4 * w); if (act.reachT >= 0.5) act.reachT = -1; }
    vrm.update(dt);
  }
}
