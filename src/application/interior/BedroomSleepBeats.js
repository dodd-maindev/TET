import * as THREE from "three";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

/**
 * Evaluates Beats 4 & 5 with zero camera snaps: smooth lerp tracking around bed to family photo & sleep.
 */
export class BedroomSleepBeats {
  /** Smoothly rotates character yaw along shortest angle so turns never snap abruptly. */
  static turnYaw(vrm, targetYaw, dt, rate = 6.5) {
    const diff = Math.atan2(Math.sin(targetYaw - vrm.scene.rotation.y), Math.cos(targetYaw - vrm.scene.rotation.y));
    vrm.scene.rotation.y += diff * Math.min(1, dt * rate);
  }

  /** Beat 4 (44.0 - 56.0s): Smooth single-take walk around foot of bed to nightstand & continuous push-in. */
  static beatFamilyPhoto(t, dt, ctx, camera) {
    const { vrm, playerCtrl, camLook, setSub } = ctx;
    if (t < 46.4) {
      const p = Math.min(1, (t - 44.0) / 2.35), px = -9.95 + p * 4.30;
      vrm.scene.position.set(px, 0, -1.2); this.turnYaw(vrm, Math.PI / 2, dt, 7.5);
      playerCtrl.animState?.update(dt, 1.65, false);
      camera.position.lerp(new THREE.Vector3(-5.10, 1.56, -2.05), Math.min(1, dt * 1.9));
      camLook.lerp(new THREE.Vector3(px + 0.6, 1.18, -2.4), Math.min(1, dt * 2.4));
      camera.lookAt(camLook);
      setSub(i18n.pick("Cậu khẽ quay bước trở lại phía đầu giường…", "Turning gently back toward the bedside…")); return;
    }
    if (t < 48.2) {
      const p = Math.min(1, (t - 46.4) / 1.75), px = -5.65 - p * 0.23, pz = -1.2 - p * 1.95;
      vrm.scene.position.set(px, 0, pz); this.turnYaw(vrm, Math.PI, dt, 7.0);
      playerCtrl.animState?.update(dt, p < 0.96 ? 1.45 : 0, false);
      camera.position.lerp(new THREE.Vector3(-4.98, 1.32, -2.85), Math.min(1, dt * 2.4));
      camLook.lerp(new THREE.Vector3(-5.78, 0.78, -4.14), Math.min(1, dt * 2.8));
      camera.lookAt(camLook);
      setSub(i18n.pick("Ánh mắt chợt dừng lại nơi tấm ảnh gia đình đặt đầu giường…", "Your eyes come to rest on the framed family photo on the nightstand…")); return;
    }
    // Continuous lerped push-in (never camera.position.set) on open right lane -> 0 snaps, 0 body clipping
    const push = smooth((t - 48.2) / 5.2);
    vrm.scene.position.set(-5.88, 0, -3.15); this.turnYaw(vrm, Math.PI * 0.92, dt, 5.0);
    playerCtrl.animState?.update(dt, 0, false);
    vrm.humanoid?.getNormalizedBoneNode("head")?.rotation.set(0.24, -0.14, 0);
    vrm.expressionManager?.setValue("happy", 0.22);
    const goalPos = new THREE.Vector3(-4.98 - push * 0.38, 1.32 - push * 0.48, -2.85 - push * 0.65);
    camera.position.lerp(goalPos, Math.min(1, dt * 3.0));
    camLook.lerp(new THREE.Vector3(-5.78, 0.74, -4.14), Math.min(1, dt * 3.5));
    camera.lookAt(camLook);
    setSub(t < 52.2 ? i18n.pick("Một năm trôi qua nhanh thật… may là mỗi độ xuân về, cả nhà vẫn luôn đủ đầy đợi con.", "A year flies by so fast… how lucky that every spring, everyone is still here waiting for me.") : i18n.pick(`"Cuối cùng cũng được về nhà rồi..."`, `"I'm finally home..."`));
  }

  /** Beat 5 (56.0 - 72.0s): Click off bedside lamp, sit on bed edge, tuck under curved duvet & crane out. */
  static beatSleepAndCrane(t, dt, ctx, camera) {
    const { vrm, playerCtrl, roomRefs, ambience, flags, camLook, setSub } = ctx;
    if (t >= 57.5 && !flags.lampClicked) {
      flags.lampClicked = true; ambience.playSwitchClick(); tetSfx.play("lamp_click");
      if (roomRefs?.bedroomLight) roomRefs.bedroomLight.intensity = 0.32; if (roomRefs?.mainLight) roomRefs.mainLight.intensity = 2.0;
      if (roomRefs?.lampShade?.material) roomRefs.lampShade.material.emissiveIntensity = 0.0; if (roomRefs?.moonLight) roomRefs.moonLight.intensity = 11.5;
    }
    if (t < 61.0) {
      vrm.scene.position.lerp(new THREE.Vector3(-5.66, 0, -3.35), Math.min(1, dt * 3.5));
      this.turnYaw(vrm, Math.PI / 2, dt, 6.0);
      if (playerCtrl.posture !== "sit_edge") { playerCtrl.posture = "sit_edge"; playerCtrl.animState?.playSitTransition(false); }
      playerCtrl.animState?.mixer.update(dt);
    } else {
      if (playerCtrl.posture !== "lie") { playerCtrl.setPosture("lie", [-7.1, 0.70, -2.46], 0); tetSfx.play("bed_rustle"); }
      if (roomRefs?.quilt) { roomRefs.quilt.position.set(-7.1, 0.66, -2.96); roomRefs.quilt.scale.set(1.04, 2.28, 1.04); }
      vrm.expressionManager?.setValue("blink", Math.min(0.86, ((t - 61.0) / 1.5) * 0.86)); vrm.expressionManager?.setValue("happy", 0.16);
    }
    const crane = smooth((t - 61.0) / 11.0);
    camera.position.lerp(new THREE.Vector3(-5.15 + crane * 0.65, 1.65 + crane * 0.72, -2.25 + crane * 1.15), Math.min(1, dt * 1.8));
    camLook.lerp(new THREE.Vector3(-7.1, 0.82, -3.65), Math.min(1, dt * 2.2));
    camera.lookAt(camLook);
    setSub(t < 61.0 ? i18n.pick("Cậu tắt đèn đầu giường, ngồi nhẹ xuống mép đệm rồi ngả lưng vào chăn ấm…", "Switching off the bedside lamp, resting softly on the edge of the bed and tucking into the warm duvet…") : i18n.pick("✨ Ngày 22 Tháng Chạp — Hoàn thành", "✨ 22nd of Lunar December — Completed"));
  }
}
