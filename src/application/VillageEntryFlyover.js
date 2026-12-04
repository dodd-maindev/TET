import * as THREE from "three";

/**
 * Sweeping 5.2s cinematic drone flyover gliding across the glowing Tet Village before settling behind the player.
 */
export class VillageEntryFlyover {
  /** Initializes the sweeping spline path, look-at curve, and cinema overlay state. */
  constructor() {
    this.isActive = false; this.elapsed = 0; this.duration = 12.5;
    this.camPos = new THREE.Vector3(); this.lookPos = new THREE.Vector3();
  }

  /** Starts the sweeping village arrival flyover ending seamlessly at the player's Third-Person camera. */
  start({ playerCtrl, presenter, onComplete }) {
    this.isActive = true; this.elapsed = 0;
    this.playerCtrl = playerCtrl; this.presenter = presenter; this.onComplete = onComplete;
    const p = playerCtrl?.vrm?.scene.position || new THREE.Vector3(-4, 0, -66);
    const rig = playerCtrl?.cameraRig;
    if (rig) { rig.yaw = Math.PI; rig.pitch = -0.14; rig.targetDistance = 5.8; rig.currentDistance = 5.8; rig.effectiveDistance = 5.8; }
    if (playerCtrl) { playerCtrl.cameraLockedByActivity = true; playerCtrl.posture = "busy_3d"; }

    const endCam = new THREE.Vector3(p.x, p.y + 1.38 + Math.sin(0.14) * 5.8, p.z - Math.cos(0.14) * 5.8);
    this.posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-32, 23, -14),
      new THREE.Vector3(-16, 12.5, -38),
      new THREE.Vector3(9, 6.2, -58),
      new THREE.Vector3(p.x + 2.4, 3.4, p.z - 6.8),
      endCam,
    ]);
    this.lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.5, -16),
      new THREE.Vector3(-2.5, 3.0, -44),
      new THREE.Vector3(p.x, 1.8, p.z + 2.0),
      new THREE.Vector3(p.x, p.y + 1.38 - Math.sin(0.14) * 5.0, p.z + Math.cos(0.14) * 5.0),
    ]);
    this.presenter?.setCinematicMode(true);
    this.presenter?.setSubtitle("Đêm 22 Tháng Chạp… làng quê sáng rực ánh đèn lồng đón bước chân người trở về.");
  }

  /** Advances the unhurried 12.5s smootherstep spline flyover and hands off seamlessly to gameplay. */
  update(dt, camera) {
    if (!this.isActive) return false;
    this.elapsed += dt;
    const raw = Math.min(1, this.elapsed / this.duration);
    // Ken Perlin smootherstep: ultra-gentle ease-in and contemplative slow settle at the end
    const s = raw * raw * raw * (raw * (raw * 6 - 15) + 10);
    if (this.elapsed > 4.2 && this.elapsed < 8.5) {
      this.presenter?.setSubtitle("Gió cuối năm mang theo mùi hương trầm ấm, sắc đào phai và hơi ấm từ mái nhà quen…");
    } else if (this.elapsed >= 8.5) {
      this.presenter?.setSubtitle("Cả nhà đang đợi bên mâm cơm nóng… Chào mừng trở về nhà ăn Tết.");
    }
    this.posCurve.getPoint(s, this.camPos);
    this.lookCurve.getPoint(s, this.lookPos);
    camera.position.copy(this.camPos);
    camera.lookAt(this.lookPos);
    if (raw >= 1) {
      this.isActive = false;
      this.presenter?.setSubtitle(""); this.presenter?.setCinematicMode(false);
      if (this.playerCtrl) { this.playerCtrl.cameraLockedByActivity = false; this.playerCtrl.posture = "stand"; }
      this.onComplete?.();
    }
    return true;
  }
}
