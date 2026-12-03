import * as THREE from "three";

/**
 * Diegetic 3D hand-washing activity: camera zooms to sink, player scrubs mouse to create 3D foam bubbles.
 */
export class SinkWashActivity {
  /** Initializes water/bubble state and Web Audio running-water synthesizer. */
  constructor() {
    this.isActive = false; this.progress = 0; this.fxGroup = null;
    this.bubbles = []; this.audioCtx = null; this.waterGain = null; this.waterSrc = null;
  }

  /** Starts the 3D sink scrubbing session inside the interior scene. */
  start({ interiorScene, playerCtrl, hudBanner, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.progress = 0;
    this.playerCtrl = playerCtrl; this.hud = hudBanner; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();

    const vrm = playerCtrl.vrm;
    playerCtrl.velocity.set(0, 0, 0);
    playerCtrl.posture = "busy_3d";
    vrm.scene.position.set(9.98, 0, -2.4);
    vrm.scene.rotation.set(0, Math.PI / 2, 0);
    const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    b("leftUpperArm", 0.2, -0.85, -0.75); b("rightUpperArm", 0.2, 0.85, 0.75);
    b("leftLowerArm", 0, -0.9, 0); b("rightLowerArm", 0, 0.9, 0);

    this.fxGroup = new THREE.Group();
    const stream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.024, 0.22, 8),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72 })
    );
    stream.position.set(10.72, 0.94, -2.4);
    this.fxGroup.add(stream);

    this.bubbles = [];
    const foamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, transparent: true, opacity: 0.88 });
    for (let i = 0; i < 14; i += 1) {
      const bub = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 3) * 0.01, 8, 8), foamMat);
      bub.position.set(10.58 + (Math.random() - 0.5) * 0.22, 0.9 + Math.random() * 0.08, -2.4 + (Math.random() - 0.5) * 0.3);
      bub.scale.setScalar(0.01);
      this.fxGroup.add(bub); this.bubbles.push(bub);
    }
    interiorScene.add(this.fxGroup);
    this.startWaterAudio();
    this.hud.show("💧 Di chuột qua lại để xoa xà phòng rửa sạch tay", 0);

    this.moveHandler = (e) => {
      if (!this.isActive) return;
      const delta = Math.hypot(e.movementX || 0, e.movementY || 0);
      this.progress = Math.min(100, this.progress + Math.min(4.5, delta * 0.065));
      const rub = Math.sin(performance.now() * 0.025) * 0.18;
      b("leftLowerArm", 0, -0.9 + rub, 0); b("rightLowerArm", 0, 0.9 - rub, 0);
      this.hud.show("💧 Di chuột qua lại dưới vòi nước mát...", this.progress);
      if (this.progress >= 100) this.finish(interiorScene);
    };
    window.addEventListener("mousemove", this.moveHandler);
  }

  /** Frames full-body 3/4 rear-side view so both the whole character and sink faucet/bubbles are clear. */
  update(dt, camera) {
    if (!this.isActive) return;
    camera.position.lerp(new THREE.Vector3(7.75, 2.10, -0.70), Math.min(1, dt * 4.5));
    camera.lookAt(10.15, 1.08, -2.4);
    const ratio = this.progress / 100;
    this.bubbles.forEach((bub, idx) => {
      bub.scale.setScalar(0.2 + ratio * 1.15);
      bub.position.y = 0.9 + ((performance.now() * 0.0005 + idx * 0.13) % 0.14);
    });
  }

  /** Synthesizes gentle running tap water via band-passed white noise. */
  startWaterAudio() {
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const len = this.audioCtx.sampleRate * 2;
    const buf = this.audioCtx.createBuffer(1, len, this.audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
    this.waterSrc = this.audioCtx.createBufferSource(); this.waterSrc.buffer = buf; this.waterSrc.loop = true;
    const filter = this.audioCtx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 1650;
    this.waterGain = this.audioCtx.createGain(); this.waterGain.gain.value = 0.055;
    this.waterSrc.connect(filter).connect(this.waterGain).connect(this.audioCtx.destination);
    this.waterSrc.start();
  }

  /** Cleans up 3D water/bubbles, stops audio, and returns player control. */
  finish(interiorScene) {
    this.isActive = false;
    window.removeEventListener("mousemove", this.moveHandler);
    try { this.waterSrc?.stop(); this.audioCtx?.close(); } catch (_) {}
    if (this.fxGroup) interiorScene.remove(this.fxGroup);
    this.hud.hide();
    this.playerCtrl.standUp(9.65, -2.4);
    this.onComplete?.();
  }
}
