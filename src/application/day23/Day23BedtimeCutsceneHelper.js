import * as THREE from "three";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
const turnYaw = (vrm, ty, dt, rate = 7) => { const d = Math.atan2(Math.sin(ty - vrm.scene.rotation.y), Math.cos(ty - vrm.scene.rotation.y)); vrm.scene.rotation.y += d * Math.min(1, dt * rate); };
const getPlacedSubtitle = (n) => n === 1
  ? i18n.pick("Khung ảnh kỷ niệm ngày 23 đặt ngay ngắn bên cạnh ảnh gia đình — ấm áp cả căn phòng.", "Today's keepsake frame rests neatly beside the family portrait.")
  : n === 2 ? i18n.pick("Ba khung ảnh kỷ niệm ấm áp ngay đầu giường — thêm hai khoảnh khắc đáng nhớ ngày 23.", "Three warm frames beside the bed — two more cherished moments from today.")
    : i18n.pick("Bốn khung ảnh kỷ niệm ấm áp ngay đầu giường — một ngày 23 trọn vẹn bên gia đình.", "Four cherished portraits resting neatly beside the bed — a complete 23rd day with family.");

/**
 * Drives the angled 3/4 side-profile Day 23 bedtime cabinet portrait placement
 * animation and serene tucked-in sleep crane-out.
 */
export class Day23BedtimeCutsceneHelper {
  /** Updates walk-to-cabinet, gentle two-hand photo set-down, admiration close-up, and sleep. */
  static update(act, dt, camera) {
    const t = act.t, vrm = act.playerCtrl.vrm, yawAim = Math.PI + 0.36;
    const b = (n, x, y, z) => vrm?.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    if (t < 2.0) {
      const k = smooth(t / 2.0), standTarget = new THREE.Vector3(-5.02, 0, -3.38), dx = -5.02 - act.startPos.x, dz = -3.38 - act.startPos.z;
      vrm.scene.position.lerpVectors(act.startPos, standTarget, k);
      turnYaw(vrm, k < 0.72 && Math.hypot(dx, dz) > 0.2 ? Math.atan2(dx, dz) : yawAim, dt, 7.5);
      act.playerCtrl.animState?.update?.(dt, k < 0.90 && Math.hypot(dx, dz) > 0.2 ? 1.35 : 0, false);
      b("rightUpperArm", 0.05, 0.72, 0.96); b("rightLowerArm", 0, 0.92, 0);
      b("leftUpperArm", 0.05, -0.72, -0.96); b("leftLowerArm", 0, -0.92, 0);
      const ry = vrm.scene.rotation.y;
      act.newMomPhoto.position.set(vrm.scene.position.x + Math.sin(ry) * 0.36, 1.02, vrm.scene.position.z + Math.cos(ry) * 0.36);
      camera.position.lerp(new THREE.Vector3(-6.55, 1.32, -2.75), Math.min(1, dt * 2.6)); camera.lookAt(-5.25, 0.86, -4.02);
    } else if (t < 6.8) {
      const place = smooth((t - 2.1) / 2.4), reach = smooth((t - 2.0) / 0.8) * (1 - smooth((t - 4.7) / 1.0));
      vrm.scene.position.set(-5.02, 0, -3.38); turnYaw(vrm, yawAim, dt, 6);
      act.playerCtrl.animState?.update?.(dt, 0, false);
      b("spine", 0.18 * reach, 0, 0);
      b("rightUpperArm", 0.08 * reach, (0.85 + 0.20 * place) * reach, (0.88 + 0.18 * place) * reach); b("rightLowerArm", 0, (0.85 - 0.45 * place) * reach, 0);
      b("leftUpperArm", 0.08 * reach, -(0.85 + 0.20 * place) * reach, -(0.88 + 0.18 * place) * reach); b("leftLowerArm", 0, -(0.85 - 0.45 * place) * reach, 0);
      vrm?.expressionManager?.setValue("happy", 0.90);
      act.newMomPhoto.position.lerpVectors(act.handPos, act.restPos, place);
      act.newMomPhoto.position.y += Math.sin(place * Math.PI) * 0.05;
      act.newMomPhoto.rotation.set(-0.14 * place + 0.14 * (1 - place), 0.06 * place + 0.36 * (1 - place), 0);
      if (place >= 0.85) (act.newMomPhoto.userData?.extraFrames || []).forEach((f) => { f.visible = Boolean(f.userData?.hasPhoto); });
      camera.position.lerp(t < 4.7 ? new THREE.Vector3(-6.28, 1.18, -3.12) : new THREE.Vector3(-5.88, 1.04, -3.22), Math.min(1, dt * 2.5));
      camera.lookAt(t < 4.7 ? -5.18 : -5.22, t < 4.7 ? 0.78 : 0.72, t < 4.7 ? -4.08 : -4.14);
      if (t >= 4.2) act.hud.setSubtitle(getPlacedSubtitle(act.placedNewCount));
    } else if (t < 9.0) {
      const w = smooth((t - 6.8) / 2.2), dim = Math.min(1, (t - 6.8) / 1.8);
      b("spine", 0, 0, 0); b("rightUpperArm", 0, 0, 0); b("leftUpperArm", 0, 0, 0); b("rightLowerArm", 0, 0, 0); b("leftLowerArm", 0, 0, 0);
      vrm.scene.position.lerpVectors(new THREE.Vector3(-5.02, 0, -3.38), new THREE.Vector3(-5.90, 0, -3.35), w);
      turnYaw(vrm, -Math.PI / 2, dt, 6); act.playerCtrl.animState?.update?.(dt, w < 0.94 ? 1.25 : 0, false);
      if (act.roomRefs?.bedroomLight) act.roomRefs.bedroomLight.intensity = 12 - dim * 8.5;
      if (act.roomRefs?.moonLight) act.roomRefs.moonLight.intensity = dim * 9.5;
      if (act.roomRefs?.lampShade?.material) act.roomRefs.lampShade.material.emissiveIntensity = 0.95 - dim * 0.75;
      camera.position.lerp(new THREE.Vector3(-4.95, 1.58, -2.05), Math.min(1, dt * 2.2)); camera.lookAt(-6.75, 0.82, -3.65);
    } else {
      const dip = t >= 9.0 && t <= 11.0 ? Math.sin(((t - 9.0) / 2.0) * Math.PI) : 0; act.hud.setFade(dip);
      if (t >= 9.9 && !act.didLie) {
        act.didLie = true; b("spine", 0, 0, 0); b("rightUpperArm", 0, 0, 0); b("leftUpperArm", 0, 0, 0);
        act.playerCtrl.setPosture("lie", [-7.1, 0.70, -2.46], 0);
        if (act.roomRefs?.quilt) { act.roomRefs.quilt.position.set(-7.1, 0.66, -2.96); act.roomRefs.quilt.scale.set(1.04, 2.28, 1.04); }
        act.hud.setSubtitle(i18n.pick("Khép mắt lại với nụ cười hạnh phúc, hẹn nắng sớm 24 tảo mộ & gói bánh chưng…", "Drifting to sleep with a grateful smile, dreaming of tomorrow's Banh Chung…"));
      }
      if (act.didLie) { vrm?.expressionManager?.setValue("blink", Math.min(0.86, ((t - 9.9) / 1.4) * 0.86)); vrm?.expressionManager?.setValue("happy", 0.45); }
      const crane = smooth((t - 10.0) / 4.2);
      camera.position.lerp(new THREE.Vector3(-4.85 + crane * 0.30, 1.85 + crane * 0.37, -1.75 + crane * 0.45), Math.min(1, dt * 2.0));
      camera.lookAt(-6.9, 0.80, -3.70);
      if (t >= 14.2) { act.finishSleep(); return; }
    }
    vrm?.update?.(dt);
  }
}
