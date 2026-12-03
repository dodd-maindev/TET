import * as THREE from "three";

/**
 * Diegetic 3D hand-washing activity: walks calmly to sink, stands upright, and scrubs under running tap.
 */
export class SinkWashActivity {
  /** Initializes water/bubble state, walk-up phase, and Web Audio running-water synthesizer. */
  constructor() {
    this.isActive = false; this.phase = "approach"; this.progress = 0;
    this.fxGroup = null; this.bubbles = []; this.audioCtx = null; this.waterGain = null; this.waterSrc = null;
  }

  /** Starts the 3D sink session by walking calmly to the faucet so running pose always resets to standing. */
  start({ interiorScene, playerCtrl, hudBanner, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.phase = "approach"; this.progress = 0;
    this.scene = interiorScene; this.playerCtrl = playerCtrl; this.hud = hudBanner; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();

    playerCtrl.velocity.set(0, 0, 0);
    playerCtrl.posture = "busy_3d";
    playerCtrl.animState?.playClip("Walk", false, 0.9);
    this.hud.show("💧 Đang bước lại gần bồn rửa tay…", 0);

    this.moveHandler = (e) => {
      if (!this.isActive || this.phase !== "wash") return;
      const delta = Math.hypot(e.movementX || 0, e.movementY || 0);
      this.progress = Math.min(100, this.progress + Math.min(4.5, delta * 0.065));
      const rub = Math.sin(performance.now() * 0.025) * 0.18;
      const b = (n, x, y, z) => this.playerCtrl.vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
      b("leftLowerArm", 0, -0.9 + rub, 0); b("rightLowerArm", 0, 0.9 - rub, 0);
      this.hud.show("💧 Di chuột qua lại dưới vòi nước mát...", this.progress);
      if (this.progress >= 100) this.finish(interiorScene);
    };
    window.addEventListener("mousemove", this.moveHandler);
  }

  /** Transitions cleanly to upright Idle standing pose and activates faucet water stream & foam bubbles. */
  beginScrubbing() {
    this.phase = "wash";
    const vrm = this.playerCtrl.vrm, anim = this.playerCtrl.animState;
    vrm.scene.position.set(9.98, 0, -2.4); vrm.scene.rotation.set(0, Math.PI / 2, 0);
    if (anim) { anim.playClip("Idle", false, 1.0); anim.mixer.update(0.25); }
    const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    b("leftUpperArm", 0.2, -0.85, -0.75); b("rightUpperArm", 0.2, 0.85, 0.75);
    b("leftLowerArm", 0, -0.9, 0); b("rightLowerArm", 0, 0.9, 0);

    this.fxGroup = new THREE.Group();
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.22, 8), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72 }));
    stream.position.set(10.72, 0.94, -2.4); this.fxGroup.add(stream);
    this.bubbles = [];
    const foamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, transparent: true, opacity: 0.88 });
    for (let i = 0; i < 14; i += 1) {
      const bub = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 3) * 0.01, 8, 8), foamMat);
      bub.position.set(10.58 + (Math.random() - 0.5) * 0.22, 0.9 + Math.random() * 0.08, -2.4 + (Math.random() - 0.5) * 0.3);
      bub.scale.setScalar(0.01); this.fxGroup.add(bub); this.bubbles.push(bub);
    }
    this.scene.add(this.fxGroup);
    this.startWaterAudio();
    this.hud.show("💧 Di chuột qua lại để xoa xà phòng rửa sạch tay", 0);
  }

  /** Walks player smoothly to the sink first, then frames full-body 3/4 rear-side scrubbing view. */
  update(dt, camera) {
    if (!this.isActive) return;
    camera.position.lerp(new THREE.Vector3(7.75, 2.10, -0.70), Math.min(1, dt * 4.5));
    camera.lookAt(10.15, 1.08, -2.4);
    if (this.phase === "approach") {
      const pos = this.playerCtrl.vrm.scene.position, dx = 9.98 - pos.x, dz = -2.4 - pos.z, dist = Math.hypot(dx, dz);
      if (dist > 0.06) {
        const step = Math.min(dist, 2.0 * dt); pos.x += (dx / dist) * step; pos.z += (dz / dist) * step; pos.y = 0;
        this.playerCtrl.turnToward(new THREE.Vector3(dx, 0, dz), 12, dt);
        this.playerCtrl.animState?.update(dt, 1.9, false); return;
      }
      const diff = Math.atan2(Math.sin(Math.PI / 2 - this.playerCtrl.vrm.scene.rotation.y), Math.cos(Math.PI / 2 - this.playerCtrl.vrm.scene.rotation.y));
      if (Math.abs(diff) > 0.08) { this.playerCtrl.vrm.scene.rotation.y += diff * Math.min(1, dt * 14); this.playerCtrl.animState?.update(dt, 0, false); return; }
      this.beginScrubbing(); return;
    }
    const ratio = this.progress / 100;
    this.bubbles.forEach((bub, idx) => {
      bub.scale.setScalar(0.2 + ratio * 1.15);
      bub.position.y = 0.9 + ((performance.now() * 0.0005 + idx * 0.13) % 0.14);
    });
  }

  /** Synthesizes gentle running tap water via band-passed white noise. */
  startWaterAudio() {
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const len = this.audioCtx.sampleRate * 2, buf = this.audioCtx.createBuffer(1, len, this.audioCtx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
    this.waterSrc = this.audioCtx.createBufferSource(); this.waterSrc.buffer = buf; this.waterSrc.loop = true;
    const filter = this.audioCtx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 1650;
    this.waterGain = this.audioCtx.createGain(); this.waterGain.gain.value = 0.055;
    this.waterSrc.connect(filter).connect(this.waterGain).connect(this.audioCtx.destination); this.waterSrc.start();
  }

  /** Cleans up 3D water/bubbles, stops audio, and returns player control. */
  finish(interiorScene) {
    this.isActive = false; window.removeEventListener("mousemove", this.moveHandler);
    try { this.waterSrc?.stop(); this.audioCtx?.close(); } catch (_) {}
    if (this.fxGroup) interiorScene.remove(this.fxGroup);
    this.hud.hide(); this.playerCtrl.standUp(9.65, -2.4); this.onComplete?.();
  }
}
