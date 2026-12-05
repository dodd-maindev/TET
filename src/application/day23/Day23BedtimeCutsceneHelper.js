import * as THREE from "three";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
const LAP_POS = new THREE.Vector3(-6.05, 0.72, -3.25), HAND_POS = new THREE.Vector3(-5.80, 0.98, -3.34);

const KIND_SUB = {
  mom: ["Tấm ảnh đi Chợ Tết cùng Mẹ sáng nay… nụ cười Mẹ lúc nào cũng dịu hiền ấm áp.", "That Tet Market photo with Mom this morning… her gentle smile always warms my heart."],
  dad: ["Bức ảnh hai bố con bên Ao Cá chiều 23… cả năm bận rộn, chỉ mong phút giây yên bình này.", "Our photo together by the Carp Pond… all year long, nothing beats a peaceful moment with Dad."],
  family: ["Khung ảnh đại gia đình bên Cây Nêu chiều 23… nhìn Ông Bà, Bố Mẹ đủ đầy mà thấy Tết trọn vẹn lạ.", "Everyone gathered beside the Cay Neu at sunset… seeing Grandparents and Parents whole makes Tet complete."],
};

/**
 * Drives the Day 23 seated keepsake ritual (right-side top-down angle): sit on bed edge,
 * inspect Mom / Dad / Family keepsakes one by one, place each neatly onto the cabinet, and sleep.
 */
export class Day23BedtimeCutsceneHelper {
  /** Updates seated posture, sequential photo contemplation/placement, lamp dim & tucked sleep. */
  static update(act, dt, camera) {
    const t = act.t, vrm = act.playerCtrl.vrm, frames = act.activeFrames || [], count = frames.length;
    const b = (n, x, y, z) => vrm?.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    const seatedReady = act.playerCtrl.posture === "sit" ? (act.sitElapsed = (act.sitElapsed || 0) + dt) >= 0.85 : t >= 4.2;
    if (!seatedReady && !act.photosStarted) {
      camera.position.lerp(new THREE.Vector3(-4.65, 2.02, -1.85), Math.min(1, dt * 3.0));
      camera.lookAt(-5.68, 0.88, -3.60);
      vrm?.update?.(dt);
      return;
    }
    act.photosStarted = true; act.photoT = (act.photoT || 0) + dt;
    const pt = act.photoT, perPhoto = 4.3, photosEnd = count * perPhoto;

    if (pt < photosEnd) {
      const idx = Math.min(count - 1, Math.floor(pt / perPhoto)), lt = pt - idx * perPhoto;
      const f = frames[idx], rest = new THREE.Vector3(...f.userData.slotPos);
      f.visible = true;
      if (lt < 2.35) {
        if (!act.rustledFlags.has(idx)) { act.rustledFlags.add(idx); tetSfx.play("photo_rustle"); }
        const lift = smooth(lt / 0.75);
        f.position.lerpVectors(LAP_POS, HAND_POS, lift); f.rotation.set(0.18 * lift, 1.05 * lift, 0);
        b("head", 0.24 * lift, 0.14 * lift, 0); b("spine", 0.20, 0, 0);
        b("rightUpperArm", 0.12 * lift, 0.85 * lift, 0.90 * lift); b("leftUpperArm", 0.12 * lift, -0.85 * lift, -0.90 * lift);
        b("rightLowerArm", 0, 0.95 * lift, 0); b("leftLowerArm", 0, -0.95 * lift, 0);
        vrm?.expressionManager?.setValue("happy", 0.78);
        const s = KIND_SUB[f.userData.kind] || KIND_SUB.family;
        act.hud.setSubtitle(i18n.pick(s[0], s[1]));
      } else {
        const place = smooth((lt - 2.35) / 1.75), reach = Math.sin(place * Math.PI);
        f.position.lerpVectors(HAND_POS, rest, place); f.position.y += reach * 0.08;
        f.rotation.set(0.18 * (1 - place) - 0.14 * place, 1.05 * (1 - place) + f.userData.slotRotY * place, 0);
        b("head", 0.16, 0.35 * reach, 0); b("spine", 0.20 + 0.14 * reach, 0.26 * reach, 0);
        b("rightUpperArm", 0.10, 0.95 + 0.25 * reach, 0.80); b("leftUpperArm", 0.10, -0.95 - 0.25 * reach, -0.80);
        if (lt >= 3.95 && !act.placedFlags.has(idx)) { act.placedFlags.add(idx); tetSfx.play("frame_place"); }
      }
      camera.position.lerp(new THREE.Vector3(-4.65, 2.02, -1.85), Math.min(1, dt * 2.6));
      camera.lookAt(-5.62, 0.86, -3.65);
      vrm?.update?.(dt);
      return;
    }

    const post = pt - photosEnd;
    if (post < 1.8) {
      b("head", 0.12, 0.22, 0); b("spine", 0.20, 0, 0); b("rightUpperArm", 0, 0, 0); b("leftUpperArm", 0, 0, 0);
      b("rightLowerArm", 0, 0, 0); b("leftLowerArm", 0, 0, 0);
      camera.position.lerp(new THREE.Vector3(-4.82, 1.48, -2.55), Math.min(1, dt * 2.2));
      camera.lookAt(-5.32, 0.78, -4.14);
      act.hud.setSubtitle(i18n.pick("Những khung ảnh xếp ngay ngắn bên ánh đèn ngủ ấm áp… một ngày 23 thật trọn vẹn.", "The framed keepsakes sit neatly beside the warm bedside lamp… a truly full 23rd day."));
    } else {
      if (!act.lampOff) {
        act.lampOff = true; tetSfx.play("lamp_click");
        if (act.roomRefs?.bedroomLight) act.roomRefs.bedroomLight.intensity = 3.5;
        if (act.roomRefs?.moonLight) act.roomRefs.moonLight.intensity = 9.5;
        if (act.roomRefs?.lampShade?.material) act.roomRefs.lampShade.material.emissiveIntensity = 0.20;
      }
      const sleepT = post - 1.8, dip = sleepT >= 0.4 && sleepT <= 2.4 ? Math.sin(((sleepT - 0.4) / 2.0) * Math.PI) : 0;
      act.hud.setFade(dip);
      if (sleepT >= 1.35 && !act.didLie) {
        act.didLie = true; tetSfx.play("bed_rustle");
        act.playerCtrl.setPosture("lie", [-7.1, 0.70, -2.46], 0);
        if (act.roomRefs?.quilt) { act.roomRefs.quilt.position.set(-7.1, 0.66, -2.96); act.roomRefs.quilt.scale.set(1.04, 2.28, 1.04); }
        act.hud.setSubtitle(i18n.pick("Khép mắt lại với nụ cười hạnh phúc, hẹn nắng sớm 24 tảo mộ & gói bánh chưng…", "Drifting to sleep with a grateful smile, dreaming of tomorrow's Banh Chung…"));
      }
      if (act.didLie) { vrm?.expressionManager?.setValue("blink", Math.min(0.86, ((sleepT - 1.35) / 1.4) * 0.86)); vrm?.expressionManager?.setValue("happy", 0.45); }
      const crane = smooth((sleepT - 1.4) / 4.2);
      camera.position.lerp(new THREE.Vector3(-4.85 + crane * 0.30, 1.85 + crane * 0.37, -1.75 + crane * 0.45), Math.min(1, dt * 2.0));
      camera.lookAt(-6.9, 0.80, -3.70);
      if (sleepT >= 5.6) { act.finishSleep(); return; }
    }
    vrm?.update?.(dt);
  }
}
