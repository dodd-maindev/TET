import * as THREE from "three";
import { i18n } from "../infrastructure/i18n/LocalizationService.js";

/**
 * Unhurried 16s grand cinematic tour weaving across every signature zone of Tet Village
 * (River Dock & Carp Pond -> Tet Market -> Character Home & Communal House -> Lantern Road & Gate -> Player Back).
 */
export class VillageEntryFlyover {
  /** Initializes the grand multi-zone village spline tour state. */
  constructor() {
    this.isActive = false; this.elapsed = 0; this.duration = 42.0;
    this.camPos = new THREE.Vector3(); this.lookPos = new THREE.Vector3(); this.smoothLook = new THREE.Vector3();
  }

  /** Starts the sweeping 16s village tour and immediately renders the opening aerial view. */
  start({ playerCtrl, camera, presenter, onComplete }) {
    this.isActive = true; this.elapsed = 0;
    this.playerCtrl = playerCtrl; this.presenter = presenter; this.onComplete = onComplete;
    const p = playerCtrl?.vrm?.scene.position || new THREE.Vector3(-4, 0, -66);
    const rig = playerCtrl?.cameraRig;
    if (rig) { rig.yaw = Math.PI; rig.pitch = -0.14; rig.targetDistance = 5.8; rig.currentDistance = 5.8; rig.effectiveDistance = 5.8; }
    if (playerCtrl) { playerCtrl.cameraLockedByActivity = true; playerCtrl.posture = "busy_3d"; }

    const endCam = new THREE.Vector3(p.x, p.y + 1.38 + Math.sin(0.14) * 5.8, p.z - Math.cos(0.14) * 5.8);
    // Grand sweeping tour: River/Carp Pond -> Tet Market -> Central Home & Communal House -> Lantern Road -> Player Back
    this.posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(34, 15.5, 58),
      new THREE.Vector3(-6, 13.5, 36),
      new THREE.Vector3(-46, 13.0, 20),
      new THREE.Vector3(-34, 12.0, -16),
      new THREE.Vector3(14, 12.5, -18),
      new THREE.Vector3(24, 11.5, -42),
      new THREE.Vector3(7, 6.8, -58),
      new THREE.Vector3(p.x + 2.2, 3.6, p.z - 6.8),
      endCam,
    ], false, "centripetal", 0.5);

    this.lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.0, 46),
      new THREE.Vector3(-42, 2.5, 10),
      new THREE.Vector3(-22, 3.0, -4),
      new THREE.Vector3(2, 2.5, -4),
      new THREE.Vector3(34, 3.0, -24),
      new THREE.Vector3(-2.5, 3.2, -46),
      new THREE.Vector3(p.x, 1.7, p.z + 2.0),
      new THREE.Vector3(p.x, p.y + 1.38 - Math.sin(0.14) * 5.0, p.z + Math.cos(0.14) * 5.0),
    ], false, "centripetal", 0.5);

    if (camera) {
      this.posCurve.getPoint(0, this.camPos); this.lookCurve.getPoint(0, this.lookPos);
      this.smoothLook.copy(this.lookPos);
      camera.position.copy(this.camPos); camera.lookAt(this.smoothLook);
    }
    this.presenter?.setCinematicMode(true);
    this.presenter?.setSubtitle(i18n.pick(
      "Đêm 22 Tháng Chạp… từ bến sông, ao cá chép đến những mái ngói quê đều ngập tràn hơi ấm đón xuân.",
      "Night of the 22nd of Lunar December… from the river dock and carp pond to familiar village roofs, spring warmth fills the air."
    ));
  }

  /** Advances the serene 42s smootherstep tour across all village landmarks with damped non-dizzy look-at. */
  update(dt, camera) {
    if (!this.isActive) return false;
    this.elapsed += dt;
    const raw = Math.min(1, this.elapsed / this.duration);
    const s = raw * raw * raw * (raw * (raw * 6 - 15) + 10);
    if (this.elapsed > 10.5 && this.elapsed < 21.5) {
      this.presenter?.setSubtitle(i18n.pick(
        "Con đường dẫn ra Chợ Tết đã giăng đầy đèn lồng đỏ, cúc mâm xôi và hương đào cuối năm…",
        "The lane toward the Tet Market glows with red lanterns, golden marigolds, and winter peach blossoms…"
      ));
    } else if (this.elapsed >= 21.5 && this.elapsed < 32.5) {
      this.presenter?.setSubtitle(i18n.pick(
        "Kia rồi — mái nhà thân thương giữa làng, nơi ánh đèn vàng và mâm cơm nóng đang chờ con trở về.",
        "There it is — our beloved family home at the heart of the village, where warm lights and dinner await."
      ));
    } else if (this.elapsed >= 32.5) {
      this.presenter?.setSubtitle(i18n.pick(
        "Cổng làng mở rộng phía trước… Chào mừng trở về nhà ăn Tết.",
        "The village gate stands open ahead… Welcome home for Tet."
      ));
    }
    this.posCurve.getPoint(s, this.camPos);
    this.lookCurve.getPoint(s, this.lookPos);
    const lookRate = raw > 0.85 ? 8.0 : 2.2;
    this.smoothLook.lerp(this.lookPos, Math.min(1, dt * lookRate));
    camera.position.copy(this.camPos);
    camera.lookAt(this.smoothLook);
    if (raw >= 1) {
      this.isActive = false;
      this.presenter?.setSubtitle(""); this.presenter?.setCinematicMode(false);
      if (this.playerCtrl) { this.playerCtrl.cameraLockedByActivity = false; this.playerCtrl.posture = "stand"; }
      this.onComplete?.();
    }
    return true;
  }
}
