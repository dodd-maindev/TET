import * as THREE from "three";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const PALM_POS = new THREE.Vector3();
const FINGERS = ["Index", "Middle", "Ring", "Little"];

/**
 * Diegetic 3D ancestral altar incense ritual: closed-fist palm grip, full 3 bows, high-arc plant into censer.
 */
export class AltarIncenseActivity {
  /** Initializes incense ritual state and 3D prop references. */
  constructor() {
    this.isActive = false; this.phase = "approach"; this.elapsed = 0;
    this.incenseBundle = null; this.smokePuffs = [];
  }

  /** Creates 3 incense sticks converging at the grip and fanning outward in a subtle cone at the top. */
  createIncenseBundle() {
    const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0xdc2626 }), bodyM = new THREE.MeshStandardMaterial({ color: 0x78350f }), tipM = new THREE.MeshBasicMaterial({ color: 0xff5722 }), smkM = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.36, depthWrite: false });
    this.smokePuffs = [];
    for (const [rx, rz] of [[0.06, -0.14], [-0.07, 0], [0.06, 0.14]]) {
      const st = new THREE.Group(); st.rotation.set(rx, 0, rz);
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.09, 6), red); f.position.y = 0.045; st.add(f);
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.22, 6), bodyM); bd.position.y = 0.19; st.add(bd);
      const tp = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 6), tipM); tp.position.y = 0.305; st.add(tp); g.add(st);
    }
    for (let i = 0; i < 6; i += 1) { const pf = new THREE.Mesh(new THREE.SphereGeometry(0.016 + (i % 2) * 0.008, 6, 6), smkM); pf.userData = { phase: i * 0.18 }; g.add(pf); this.smokePuffs.push(pf); }
    return g;
  }

  /** Curls all fingers cleanly into a closed grip so the hand holds the incense naturally. */
  applyHandGrip(b, r, l) {
    for (const f of FINGERS) { b(`right${f}Proximal`, 0, 0, 1.25 * r); b(`right${f}Intermediate`, 0, 0, 1.15 * r); b(`left${f}Proximal`, 0, 0, -1.1 * l); b(`left${f}Intermediate`, 0, 0, -1.0 * l); }
    b("rightThumbProximal", 0, -0.55 * r, 0.45 * r);
  }

  /** Starts the altar incense ritual: walks smoothly to altar, grips smoking incense & bows 3 full times. */
  start({ interiorScene, playerCtrl, hudBanner, subtitleSetter, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.phase = "approach"; this.elapsed = 0;
    this.scene = interiorScene; this.playerCtrl = playerCtrl; this.hud = hudBanner; this.setSub = subtitleSetter; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.animState?.playClip("Walk", false, 0.9);
    this.hud.show(i18n.pick("🙏 Đang tiến lại trước bàn thờ gia tiên…", "🙏 Approaching the ancestral altar…"), 0);
  }

  /** Updates walk-up, 3 full rhythmic bows (0->1->0 x3), and high-arc planting above the censer rim. */
  update(dt, camera) {
    if (!this.isActive) return;
    const vrm = this.playerCtrl.vrm, pos = vrm.scene.position;
    camera.position.lerp(new THREE.Vector3(-1.72, 1.84, -2.42), Math.min(1, dt * 3.2));
    camera.lookAt(0, 1.38, -4.55);

    if (this.phase === "approach") {
      const dx = 0 - pos.x, dz = -3.65 - pos.z, dist = Math.hypot(dx, dz);
      if (dist > 0.06) { const step = Math.min(dist, 1.85 * dt); pos.x += (dx / dist) * step; pos.z += (dz / dist) * step; pos.y = 0; this.playerCtrl.turnToward(new THREE.Vector3(dx, 0, dz), 12, dt); this.playerCtrl.animState?.update(dt, 1.75, false); return; }
      const diff = Math.atan2(Math.sin(Math.PI - vrm.scene.rotation.y), Math.cos(Math.PI - vrm.scene.rotation.y));
      if (Math.abs(diff) > 0.07) { vrm.scene.rotation.y += diff * Math.min(1, dt * 12); this.playerCtrl.animState?.update(dt, 0, false); return; }
      vrm.scene.rotation.set(0, Math.PI, 0); this.playerCtrl.animState?.playClip("Idle", false, 1.0); this.playerCtrl.animState?.mixer.update(0.2);
      this.incenseBundle = this.createIncenseBundle(); this.scene.add(this.incenseBundle); this.phase = "ritual"; this.elapsed = 0; return;
    }

    this.elapsed += dt;
    const t = this.elapsed, b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    let planted = false;
    if (t < 5.4) {
      // Exact 3 complete bows (0 -> 1 -> 0 three full cycles over 5.4s) with closed-palm incense grip
      const bow = 0.5 - 0.5 * Math.cos((t / 5.4) * Math.PI * 6);
      b("spine", 0.24 * bow, 0, 0); b("chest", 0.16 * bow, 0, 0); b("head", 0.22 * bow, 0, 0);
      b("leftUpperArm", 0.2, -1.1, -0.75); b("rightUpperArm", 0.2, 1.1, 0.75);
      b("leftLowerArm", 0, -1.35, 0); b("rightLowerArm", 0, 1.35, 0);
      b("rightHand", 0, 0, 0.25); this.applyHandGrip(b, 1, 1);
      this.incenseBundle.rotation.set(-0.14 - 0.28 * bow, 0, 0);
      const bowNum = Math.min(3, Math.floor((t / 5.4) * 3) + 1);
      this.hud.show(i18n.pick(`🙏 Thành kính vái gia tiên (${bowNum}/3 vái)…`, `🙏 Bowing respectfully to ancestors (${bowNum}/3)…`), (t / 8.0) * 100);
      this.setSub(i18n.pick("Cậu chắp tay thành kính vái ba vái, báo cáo ông bà tổ tiên con đã về ăn Tết…", "Bowing three times with clasped hands, letting the ancestors know you are home for Tet…"));
    } else if (t < 8.0) {
      // Lift hand ABOVE censer rim (y ~ 1.65 > 1.52), lower straight down to plant, then withdraw cleanly
      const reach = Math.min(1, (t - 5.4) / 1.35), withdraw = Math.max(0, (t - 6.95) / 1.0);
      const ext = reach * (1 - withdraw), arcLift = Math.sin(reach * Math.PI) * 0.22;
      pos.z = -3.65 - reach * 0.48;
      b("spine", 0.10 * ext, 0, 0); b("chest", 0.06 * ext, 0, 0); b("head", 0.10 * ext, 0, 0);
      b("leftUpperArm", 0, -0.25, -1.25); b("leftLowerArm", 0, -0.25, 0);
      b("rightUpperArm", -0.42 * ext - arcLift, 1.1 + 0.36 * ext, 0.75 - 0.92 * ext);
      b("rightLowerArm", 0, 1.35 * (1 - ext * 0.88), 0);
      planted = t >= 6.8; this.applyHandGrip(b, planted ? 0.15 : 1, 0);
      this.incenseBundle.rotation.set(-0.1 * (1 - reach), 0, 0);
      this.hud.show(i18n.pick("🕯️ Cắm 3 nén hương lên lư đồng bàn thờ…", "🕯️ Placing 3 incense sticks into the bronze censer…"), (t / 8.0) * 100);
      this.setSub(i18n.pick("Khói trầm lan nhẹ ấm áp khắp gian nhà đón năm mới bình an.", "Warm incense smoke drifts softly through the home, welcoming a peaceful New Year."));
    } else { this.finish(); return; }

    vrm.update(dt); vrm.scene.updateMatrixWorld(true);
    if (planted) { this.incenseBundle.position.set(0, 1.50, -4.85); this.incenseBundle.rotation.set(0, 0, 0); }
    else { (vrm.humanoid?.getRawBoneNode("rightMiddleProximal") || vrm.humanoid?.getRawBoneNode("rightHand"))?.getWorldPosition(PALM_POS); this.incenseBundle.position.set(PALM_POS.x, PALM_POS.y - 0.035, PALM_POS.z); }
    for (const pf of this.smokePuffs) { const c = (t * 0.65 + pf.userData.phase) % 1; pf.position.set(Math.sin(t * 2.4 + pf.userData.phase * 6) * 0.025, 0.32 + c * 0.32, Math.cos(t * 1.9 + pf.userData.phase * 5) * 0.015); pf.scale.setScalar(0.6 + c * 1.15); }
  }

  /** Leaves the 3 lit incense sticks planted in the burner, opens fingers, and completes the quest. */
  finish() {
    this.isActive = false; this.applyHandGrip((n, x, y, z) => this.playerCtrl.vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z), 0, 0);
    if (this.incenseBundle) { this.incenseBundle.position.set(0, 1.50, -4.85); this.incenseBundle.rotation.set(0, 0, 0); }
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    this.setSub(""); this.hud.hide(); this.playerCtrl.standUp(0, -3.65); this.onComplete?.();
  }
}
