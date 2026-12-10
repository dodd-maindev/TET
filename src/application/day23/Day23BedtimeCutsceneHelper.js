import * as THREE from "three";
import { VrmRitualPoseLibrary } from "../../infrastructure/day23/VrmRitualPoseLibrary.js";
import { Day23BedtimePhotoBeatHelper } from "./Day23BedtimePhotoBeatHelper.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
const _camGoal = new THREE.Vector3(), _lookGoal = new THREE.Vector3();

/**
 * Drives the Day 23 bedtime cutscene: sit calmly on bed edge, view each keepsake frame via
 * Day23BedtimePhotoBeatHelper, click off the bedside lamp, and tuck serenely into sleep.
 */
export class Day23BedtimeCutsceneHelper {
  /** Switches off the bedside lamp smoothly and warms moonlight on the bed. */
  static switchOffLamp(act) {
    act.lampOff = true; tetSfx.play("lamp_click");
    if (act.roomRefs?.bedroomLight) act.roomRefs.bedroomLight.intensity = 3.2;
    if (act.roomRefs?.moonLight) act.roomRefs.moonLight.intensity = 9.8;
    if (act.roomRefs?.lampShade?.material) act.roomRefs.lampShade.material.emissiveIntensity = 0.18;
  }

  /** Updates seated settle, photo keepsakes, lamp switch, and crane-out sleep sequence. */
  static update(act, dt, camera) {
    const vrm = act.playerCtrl.vrm, frames = act.activeFrames || [], count = frames.length;
    const sitTime = act.playerCtrl.animState?.actions?.get("Sit")?.time || 0;
    if ((act.playerCtrl.posture === "sit" ? sitTime < 2.25 : act.t < 4.2) && !act.photosStarted) {
      camera.position.lerp(_camGoal.set(-4.65, 2.02, -1.85), Math.min(1, dt * 3.0));
      camera.lookAt(_lookGoal.set(-5.68, 0.90, -3.72));
      vrm?.update?.(dt); return;
    }
    act.photosStarted = true; act.photoT = (act.photoT || 0) + dt;
    const pt = act.photoT, perPhoto = 5.4, photosEnd = count * perPhoto;
    if (pt < photosEnd) {
      const idx = Math.min(count - 1, Math.floor(pt / perPhoto));
      Day23BedtimePhotoBeatHelper.animate(act, vrm, frames[idx], idx, pt - idx * perPhoto, dt);
      camera.position.lerp(_camGoal.set(-4.65, 2.02, -1.85), Math.min(1, dt * 2.6));
      camera.lookAt(_lookGoal.set(-5.62, 0.88, -3.76)); return;
    }
    const post = pt - photosEnd;
    if (post < 4.0) {
      if (post < 2.6) {
        VrmRitualPoseLibrary.applySeatedBedtimePose(vrm, "SEATED_LAP", "SEATED_LAP", 1, { headPitch: 0.14, headYaw: 0.34 });
        act.hud.setSubtitle(i18n.pick("Những khung ảnh xếp ngay ngắn bên ánh đèn ngủ ấm áp… một ngày 23 thật trọn vẹn.", "The framed keepsakes sit neatly beside the warm bedside lamp… a truly full 23rd day."));
      } else {
        const lu = Math.sin(smooth((post - 2.6) / 1.4) * Math.PI);
        VrmRitualPoseLibrary.applySeatedBedtimePose(vrm, "SEATED_LAP", "LAMP_REACH", lu, { torsoYaw: 0.32 * lu, headPitch: 0.10, headYaw: 0.42 * lu });
        if (post >= 3.25 && !act.lampOff) this.switchOffLamp(act);
      }
      camera.position.lerp(_camGoal.set(-4.82, 1.48, -2.55), Math.min(1, dt * 2.2));
      camera.lookAt(_lookGoal.set(-5.36, 0.78, -4.14));
    } else {
      const sleepT = post - 4.0;
      act.hud.setFade(sleepT >= 0.25 && sleepT <= 2.25 ? Math.sin(smooth((sleepT - 0.25) / 2.0) * Math.PI) : 0);
      if (!act.didLie) VrmRitualPoseLibrary.applySeatedBedtimePose(vrm, "SEATED_LAP", "SEATED_LAP", 1, { headPitch: 0.16 });
      if (sleepT >= 1.25 && !act.didLie) {
        act.didLie = true; tetSfx.play("bed_rustle"); act.playerCtrl.setPosture("lie", [-7.1, 0.70, -2.46], 0);
        if (act.roomRefs?.quilt) { act.roomRefs.quilt.position.set(-7.1, 0.66, -2.96); act.roomRefs.quilt.scale.set(1.04, 2.28, 1.04); }
        act.hud.setSubtitle(i18n.pick("Khép mắt lại với nụ cười hạnh phúc, hẹn nắng sớm 24 tảo mộ & gói bánh chưng…", "Drifting to sleep with a grateful smile, dreaming of tomorrow's Banh Chung…"));
      }
      if (act.didLie) { vrm?.expressionManager?.setValue("blink", Math.min(0.86, ((sleepT - 1.25) / 1.35) * 0.86)); vrm?.expressionManager?.setValue("happy", 0.45); }
      const crane = smooth((sleepT - 1.3) / 4.4);
      camera.position.lerp(_camGoal.set(-4.85 + crane * 0.30, 1.85 + crane * 0.37, -1.75 + crane * 0.45), Math.min(1, dt * 2.0));
      camera.lookAt(_lookGoal.set(-6.9, 0.80, -3.70));
      if (sleepT >= 5.7) { act.finishSleep(); return; }
    }
    vrm?.update?.(dt);
  }
}
