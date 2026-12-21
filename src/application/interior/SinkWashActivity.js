import * as THREE from "three";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { ActivityReservationHelper } from "../physics/ActivityReservationHelper.js";

const SINK_CAM_POS = new THREE.Vector3(8.10, 2.05, -0.85);
const SINK_DIR = new THREE.Vector3();
const SINK_HIT_PT = new THREE.Vector3();
const disposeGroup = (group) => group?.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); });

/**
 * Tactile 3D raycast hand-washing mini-game: click faucet to open tap, scrub cursor strictly inside the 3D sink basin, then click faucet to close.
 */
export class SinkWashActivity {
  /** Initializes 3D raycast hit-zone, water/bubble FX, and Web Audio tap synthesizer. */
  constructor() {
    this.isActive = false; this.phase = "approach"; this.progress = 0;
    this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.sinkPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.92);
    this.fxGroup = null; this.bubbles = []; this.audioCtx = null; this.waterSrc = null;
  }

  /** Starts the 3D sink session by walking calmly to the faucet so running pose resets to standing. */
  start({ interiorScene, camera, playerCtrl, hudBanner, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.phase = "approach"; this.progress = 0; this.camera = camera;
    this.scene = interiorScene; this.playerCtrl = playerCtrl; this.hud = hudBanner; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d";
    ActivityReservationHelper.begin(playerCtrl, "sink_main", 9.95, -2.35, 0.85);
    playerCtrl.animState?.playClip("Walk", false, 0.9);
    this.hud.show(i18n.pick("💧 Đang bước lại gần bồn rửa tay…", "💧 Walking to the kitchen sink…"), 0);

    this.clickFn = (e) => { this.prevX = e.clientX; this.prevY = e.clientY; this.handlePointerClick(e); };
    this.moveFn = (e) => this.handlePointerMove(e);
    window.addEventListener("pointerdown", this.clickFn); window.addEventListener("pointermove", this.moveFn);
  }

  /** Projects mouse coordinates onto the 3D sink basin plane and returns distance to the basin center. */
  hitBasin(e) {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    if (!this.raycaster.ray.intersectPlane(this.sinkPlane, SINK_HIT_PT)) return false;
    return Math.hypot(SINK_HIT_PT.x - 10.60, SINK_HIT_PT.z + 2.35) < 0.44;
  }

  /** Opens the faucet in phase 1 and closes the faucet in phase 3 when clicking the glowing 3D ring. */
  handlePointerClick(e) {
    if (!this.isActive || !this.hitBasin(e)) return;
    if (this.phase === "tap_open") {
      this.phase = "wash"; this.stream.visible = true; this.ringMat.color.setHex(0x38bdf8);
      tetSfx.play("faucet_turn"); this.startWaterAudio();
      this.hud.show(i18n.pick("🫧 Di chuột chà sát trực tiếp vào vòng sáng trong chậu rửa!", "🫧 Scrub your cursor directly inside the glowing sink basin!"), 0);
    } else if (this.phase === "tap_close") {
      tetSfx.play("faucet_turn"); this.finish();
    }
  }

  /** Advances wash progress ONLY while scrubbing cursor directly inside the 3D sink basin hit-zone. */
  handlePointerMove(e) {
    if (!this.isActive || this.phase !== "wash") return;
    if (!this.hitBasin(e)) {
      this.ringMat.color.setHex(0xf97316);
      this.hud.show(i18n.pick("🫧 Di chuột vào đúng vòng sáng trên chậu nước để rửa tay!", "🫧 Move cursor inside the glowing ring over the basin to wash!"), this.progress);
      return;
    }
    this.ringMat.color.setHex(0x38bdf8);
    const delta = this.prevX != null ? Math.hypot(e.clientX - this.prevX, e.clientY - this.prevY) : Math.hypot(e.movementX || 0, e.movementY || 0);
    this.prevX = e.clientX; this.prevY = e.clientY;
    this.progress = Math.min(100, this.progress + Math.min(4.2, delta * 0.085));
    if (delta > 3) { tetSfx.play("soap_scrub", 0.7, 210); tetSfx.play("water_wash", 0.45, 320); }
    const rub = Math.sin(performance.now() * 0.026) * 0.20;
    const b = (n, x, y, z) => this.playerCtrl.vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    b("leftLowerArm", 0, -0.9 + rub, 0); b("rightLowerArm", 0, 0.9 - rub, 0);
    if (this.progress >= 100) {
      this.phase = "tap_close"; this.ringMat.color.setHex(0xfbbf24);
      this.hud.show(i18n.pick("✨ Tay sạch thơm rồi! Click vào vòi nước để khóa vòi", "✨ Hands are squeaky clean! Click the faucet to turn it off"), 100);
    } else {
      this.hud.show(i18n.pick("🫧 Đang xoa xà phòng rửa sạch tay dưới vòi nước...", "🫧 Scrubbing hands with soap under warm water..."), this.progress);
    }
  }

  /** Transitions to upright Idle pose and spawns the glowing 3D target ring, faucet stream & soap bubbles. */
  enterTapReady() {
    this.phase = "tap_open";
    const vrm = this.playerCtrl.vrm, anim = this.playerCtrl.animState;
    vrm.scene.position.set(9.95, 0, -2.35); vrm.scene.rotation.set(0, Math.PI / 2, 0);
    if (anim) { anim.playClip("Idle", false, 1.0); anim.mixer.update(0.25); }
    const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    b("leftUpperArm", 0.2, -0.85, -0.75); b("rightUpperArm", 0.2, 0.85, 0.75);
    b("leftLowerArm", 0, -0.9, 0); b("rightLowerArm", 0, 0.9, 0);

    this.fxGroup = new THREE.Group();
    this.ringMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
    this.targetRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 24), this.ringMat);
    this.targetRing.rotation.x = -Math.PI / 2; this.targetRing.position.set(10.60, 0.925, -2.35); this.fxGroup.add(this.targetRing);
    this.stream = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.023, 0.22, 8), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.76 }));
    this.stream.position.set(10.68, 0.95, -2.35); this.stream.visible = false; this.fxGroup.add(this.stream);
    this.bubbles = [];
    const foamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, transparent: true, opacity: 0.88 });
    for (let i = 0; i < 14; i += 1) {
      const bub = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 3) * 0.01, 8, 8), foamMat);
      bub.position.set(10.58 + (Math.random() - 0.5) * 0.24, 0.92, -2.35 + (Math.random() - 0.5) * 0.32);
      bub.scale.setScalar(0.001); this.fxGroup.add(bub); this.bubbles.push(bub);
    }
    this.scene.add(this.fxGroup);
    this.hud.show(i18n.pick("🚰 Click trực tiếp vào vòng sáng trên vòi nước để mở vòi!", "🚰 Click the glowing ring on the faucet to turn on the tap!"), 0);
  }

  /** Walks player smoothly to sink, pulses the 3D hit-zone ring, and animates rising soap bubbles. */
  update(dt, camera) {
    if (!this.isActive) return;
    camera.position.lerp(SINK_CAM_POS, Math.min(1, dt * 4.5));
    camera.lookAt(10.30, 1.02, -2.35);
    if (this.phase === "approach") {
      const pos = this.playerCtrl.vrm.scene.position, dx = 9.95 - pos.x, dz = -2.35 - pos.z, dist = Math.hypot(dx, dz);
      if (dist > 0.06) {
        const step = Math.min(dist, 2.0 * dt); pos.x += (dx / dist) * step; pos.z += (dz / dist) * step; pos.y = 0;
        this.playerCtrl.turnToward(SINK_DIR.set(dx, 0, dz), 12, dt); this.playerCtrl.animState?.update(dt, 1.9, false); return;
      }
      const diff = Math.atan2(Math.sin(Math.PI / 2 - this.playerCtrl.vrm.scene.rotation.y), Math.cos(Math.PI / 2 - this.playerCtrl.vrm.scene.rotation.y));
      if (Math.abs(diff) > 0.08) { this.playerCtrl.vrm.scene.rotation.y += diff * Math.min(1, dt * 14); this.playerCtrl.animState?.update(dt, 0, false); return; }
      this.enterTapReady(); return;
    }
    const now = performance.now() * 0.005;
    if (this.targetRing) this.targetRing.scale.setScalar(1 + Math.sin(now) * 0.09);
    const ratio = this.progress / 100;
    this.bubbles.forEach((bub, idx) => { bub.scale.setScalar(ratio > 0 ? 0.25 + ratio * 1.15 : 0.001); bub.position.y = 0.91 + ((performance.now() * 0.00055 + idx * 0.13) % 0.16); });
  }

  /** Synthesizes gentle running tap water via band-passed white noise. */
  startWaterAudio() {
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const len = this.audioCtx.sampleRate * 2, buf = this.audioCtx.createBuffer(1, len, this.audioCtx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
    this.waterSrc = this.audioCtx.createBufferSource(); this.waterSrc.buffer = buf; this.waterSrc.loop = true;
    const filter = this.audioCtx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 1650;
    const gain = this.audioCtx.createGain(); gain.gain.value = 0.055;
    this.waterSrc.connect(filter).connect(gain).connect(this.audioCtx.destination); this.waterSrc.start();
  }

  /** Cleans up 3D water/bubbles/ring, stops tap audio, and returns player control. */
  finish() {
    this.isActive = false; ActivityReservationHelper.end(this.playerCtrl); window.removeEventListener("pointerdown", this.clickFn); window.removeEventListener("pointermove", this.moveFn);
    try { this.waterSrc?.stop(); this.audioCtx?.close(); } catch (_) {}
    this.waterSrc = null; this.audioCtx = null;
    if (this.fxGroup) { this.scene.remove(this.fxGroup); disposeGroup(this.fxGroup); this.fxGroup = null; }
    this.bubbles = [];
    this.hud.hide(); this.playerCtrl.standUp(9.65, -2.35); this.onComplete?.();
  }
}
