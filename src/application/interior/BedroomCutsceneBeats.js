import * as THREE from "three";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

/**
 * Evaluates 5 continuous, zero-teleport cinematic beats (~72s): Wardrobe -> Desk -> Walk Window -> Photo -> Sleep.
 */
export class BedroomCutsceneBeats {
  /** Beat 1 (0 - 14.0s): Walk to wardrobe pulling suitcase clear behind right hand, open doors, store & close. */
  static beatWardrobeStore(t, dt, ctx, camera) {
    const { vrm, playerCtrl, suitcase, roomRefs, ambience, flags, setSub } = ctx, doors = roomRefs?.wardrobeDoors;
    if (t < 6.0) {
      const p = Math.min(1, t / 5.4), px = -4.6 - p * 4.75, pz = 0.2 + p * 1.88, yaw = Math.atan2(-4.75, 1.88);
      vrm.scene.position.set(px, 0, pz); vrm.scene.rotation.set(0, yaw, 0);
      playerCtrl.animState?.update(dt, p < 0.98 ? 1.65 : 0, false);
      // Trail suitcase cleanly outside & behind right leg (0% leg clipping)
      const fwdX = Math.sin(yaw), fwdZ = Math.cos(yaw), rX = -Math.cos(yaw), rZ = Math.sin(yaw);
      suitcase.position.set(px - fwdX * 0.42 + rX * 0.48, 0, pz - fwdZ * 0.42 + rZ * 0.48);
      if (p < 0.96) tetSfx.play("suitcase_roll", 0.65, 340);
      suitcase.rotation.set(0.32, yaw, 0);
    } else {
      // Stand slightly left of wardrobe center (z = 2.08) so suitcase passes cleanly on the right side (z = 1.48 -> 1.60)
      vrm.scene.position.set(-9.35, 0, 2.08); vrm.scene.rotation.set(0, -Math.PI / 2, 0);
      const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
      if (t < 8.2) {
        const op = smooth((t - 6.0) / 1.8);
        if (!flags.wardOpen) { flags.wardOpen = true; ambience.playDeskTap(); playerCtrl.animState?.playClip("Idle", false, 1.0); }
        playerCtrl.animState?.mixer.update(dt);
        if (doors) { doors.leftDoor.rotation.y = op * 1.38; doors.rightDoor.rotation.y = -op * 1.38; }
        suitcase.position.set(-9.20, 0, 1.48); suitcase.rotation.set(0.12 * (1 - op), -Math.PI / 2, 0);
        b("leftUpperArm", 0.18 * op, -0.92 * op, -1.15 + 0.40 * op); b("rightUpperArm", 0.18 * op, 0.92 * op, 1.15 - 0.40 * op);
      } else if (t < 11.4) {
        const sp = smooth((t - 8.2) / 2.6);
        // Carry suitcase straight along the open right lane (z = 1.48 -> 1.62, >= 0.46m clear of body at z = 2.08)
        suitcase.position.set(-9.20 - sp * 1.32, 0.04 + Math.sin(sp * Math.PI) * 0.22, 1.48 + sp * 0.14);
        suitcase.rotation.set(0, -Math.PI / 2, 0);
        b("leftUpperArm", 0.1, -0.45, -1.05); b("rightUpperArm", 0.16, 1.05, 0.72);
      } else {
        const cp = smooth((t - 11.4) / 2.0);
        if (doors) { doors.leftDoor.rotation.y = (1 - cp) * 1.38; doors.rightDoor.rotation.y = -(1 - cp) * 1.38; }
        if (cp >= 0.95 && !flags.wardClose) { flags.wardClose = true; ambience.playDeskTap(); }
        b("leftUpperArm", 0.16 * (1 - cp), -0.96 * (1 - cp), -0.78 - cp * 0.42); b("rightUpperArm", 0.16 * (1 - cp), 0.96 * (1 - cp), 0.78 + cp * 0.42);
      }
    }
    const camP = smooth(t / 14.0); camera.position.set(-6.2 - camP * 1.5, 2.0 - camP * 0.12, 3.6 - camP * 0.4); camera.lookAt(-9.6, 1.22, 1.8);
    setSub(t < 7.0 ? i18n.pick("Sau bữa cơm đoàn viên, cậu mang vali về phòng mở tủ gỗ cất gọn hành lý…", "After the reunion dinner, you bring your suitcase to the bedroom and open the wooden wardrobe…") : i18n.pick("Cất gọn hành lý vào tủ, cả một năm bôn ba dường như cũng vừa khép lại.", "Putting the suitcase away feels like closing the chapter on a long, busy year."));
  }

  /** Beat 2 (14.0 - 28.0s): Walk to desk, sit down (Sitting.fbx), put phone down, then stand up cleanly. */
  static beatSitAtDesk(t, dt, ctx, camera) {
    const { vrm, playerCtrl, deskPhone, ambience, flags, setSub } = ctx;
    if (t < 18.0) {
      const p = Math.min(1, (t - 14.0) / 3.8);
      vrm.scene.position.set(-9.45 + p * 3.05, 0, 1.8 + p * 2.22); vrm.scene.rotation.set(0, p < 0.92 ? 0.95 : 0, 0);
      playerCtrl.animState?.update(dt, p < 0.97 ? 1.55 : 0, false);
    } else if (t < 25.8) {
      vrm.scene.position.set(-6.4, 0, 4.02); vrm.scene.rotation.set(0, 0, 0);
      if (!flags.deskSit) { flags.deskSit = true; playerCtrl.animState?.playSitTransition(false); }
      playerCtrl.animState?.mixer.update(dt);
      const str = Math.min(1, Math.max(0, ((playerCtrl.animState?.actions.get("Sit")?.time || 0) - 1.8) / 0.8));
      if (str > 0) for (const [bn, rx] of [["spine", 0.22], ["chest", 0.14], ["neck", 0], ["head", 0.04]]) vrm.humanoid?.getNormalizedBoneNode(bn)?.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), str);
      if (t >= 20.6 && !flags.phoneSet) { flags.phoneSet = true; deskPhone.visible = true; ambience.playDeskTap(); }
      if (t >= 20.8) vrm.expressionManager?.setValue("happy", smooth((t - 20.8) / 2.2) * 0.2);
    } else {
      // Smoothly stand up from desk chair via reverse Sitting.fbx before walking to window
      if (!flags.deskStand) { flags.deskStand = true; playerCtrl.animState?.playSitTransition(true); }
      playerCtrl.animState?.mixer.update(dt);
    }
    const camP = smooth((t - 14.0) / 14.0); camera.position.set(-4.6 - camP * 0.5, 1.85 - camP * 0.30, 2.3 + camP * 0.75); camera.lookAt(-6.35, 1.08 - camP * 0.08, 4.15);
    setSub(t < 20.6 ? i18n.pick("Cậu ngồi xuống bàn học quen thuộc, đặt điện thoại úp mặt xuống bàn…", "Sitting at your familiar study desk, setting your phone face-down…") : i18n.pick("Tạm gác lại hết công việc và deadline… mấy ngày tới chỉ dành trọn cho nhà mình thôi.", "Leaving all work and deadlines behind… the next few days belong wholly to family."));
  }

  /** Beat 3 (28.0 - 44.0s): Walk continuously from desk to window, then gaze at right moon showing side face. */
  static beatWindowGaze(t, dt, ctx, camera) {
    const { vrm, playerCtrl, setSub } = ctx;
    if (t < 33.2) {
      const p = Math.min(1, (t - 28.0) / 5.0), px = -6.4 - p * 3.55, pz = 4.02 - p * 5.22;
      vrm.scene.position.set(px, 0, pz); vrm.scene.rotation.set(0, Math.atan2(-3.55, -5.22), 0);
      playerCtrl.animState?.update(dt, p < 0.98 ? 1.55 : 0, false);
      camera.position.lerp(new THREE.Vector3(-7.4 - p * 1.75, 1.76, 1.2 - p * 4.25), Math.min(1, dt * 3.0));
      camera.lookAt(px - 0.5, 1.48, pz - 0.2);
      setSub(i18n.pick("Cậu đứng dậy, thong thả bước ra cạnh khung cửa sổ…", "Standing up calmly, strolling over to the bedroom window…")); return;
    }
    const gaze = smooth((t - 33.2) / 3.2), dolly = smooth((t - 33.2) / 10.8);
    // Angle torso slightly & turn head right (-Y) toward right-pane moon so side-3/4 face is clearly visible
    vrm.scene.position.set(-9.95, 0, -1.2); vrm.scene.rotation.set(0, -Math.PI / 2 - 0.34, 0); playerCtrl.animState?.update(dt, 0, false);
    vrm.humanoid?.getNormalizedBoneNode("head")?.rotation.set(-0.14 * gaze, -0.52 * gaze, 0.04 * gaze); vrm.expressionManager?.setValue("happy", 0.24 * gaze);
    camera.position.lerp(new THREE.Vector3(-9.15 - dolly * 0.22, 1.56, -3.05 + dolly * 0.25), Math.min(1, dt * 3.5));
    camera.lookAt(-10.55, 1.56, -1.08);
    setSub(t < 38.0 ? i18n.pick("Ngoài hiên gió cuối năm se lạnh…", "A cool year-end breeze stirs outside the window…") : i18n.pick("Ở thành phố lâu quá, suýt quên mất cảm giác đêm quê bình yên đến nhường này.", "After so long in the city, I almost forgot how peaceful a countryside night feels."));
  }
}
