import * as THREE from "three";
import { WiredEarphonePropFactory } from "../../infrastructure/intro/WiredEarphonePropFactory.js";

/**
 * Self-playing 3D Cinematic Ending Cutscene for Day 22: unpack suitcase, gaze at family photo, tuck in & sleep.
 */
export class Day22BedroomCutscene {
  /** Initializes cutscene timeline state. */
  constructor() {
    this.isActive = false; this.elapsed = 0; this.lampClicked = false; this.finished = false;
  }

  /** Starts the self-playing 24-second 3D bedroom ending film with letterbox bars & subtitles. */
  start({ interiorScene, playerCtrl, roomRefs, setCinematicMode, setSubtitle, setFade, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.elapsed = 0; this.lampClicked = false; this.finished = false;
    this.scene = interiorScene; this.playerCtrl = playerCtrl; this.roomRefs = roomRefs;
    this.setCinematic = setCinematicMode; this.setSub = setSubtitle; this.setFade = setFade; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();

    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d";
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    this.suitcase = WiredEarphonePropFactory.createSuitcase(); this.suitcase.position.set(-5.6, 0, -1.6); interiorScene.add(this.suitcase);
    if (this.roomRefs?.moonLight) this.roomRefs.moonLight.intensity = 0;
    this.setCinematic(true);
  }

  /** Plays a crisp mechanical bedside lamp switch click via Web Audio API. */
  playSwitchClick() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)(), osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "triangle"; osc.frequency.setValueAtTime(920, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.18, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.055);
    } catch (_) {}
  }

  /** Advances the 24s 3D bedroom film: walk & unpack -> clear photo close-up -> sit & tuck under blanket. */
  update(dt, camera) {
    if (!this.isActive) return;
    this.elapsed += dt;
    const t = this.elapsed, vrm = this.playerCtrl.vrm;

    // Beat 1 (0 - 6.2s): Walk into bedroom with red suitcase & set belongings down
    if (t < 6.2) {
      const p = Math.min(1, t / 4.2);
      vrm.scene.position.set(-4.8 - p * 1.25, 0, -1.2 - p * 2.0);
      vrm.scene.rotation.set(0, Math.PI * 0.86, 0);
      this.suitcase.position.set(-5.2 - p * 0.45, 0, -1.4 - p * 1.4);
      this.suitcase.rotation.set(t > 4.2 ? Math.min(0.65, (t - 4.2) * 0.5) : 0, 0.4, 0);
      this.playerCtrl.animState?.update(dt, p < 0.98 ? 1.8 : 0, false);
      camera.position.lerp(new THREE.Vector3(-4.5, 2.05, -0.6), Math.min(1, dt * 2.5));
      camera.lookAt(-6.0, 1.22, -3.4);
      this.setSub("Sau bữa cơm, cậu lên phòng mở vali đặt đồ xuống sau chuyến đi dài…");
      return;
    }

    // Beat 2 (6.2 - 14.5s): Crisp unobstructed close-up onto the Vintage Family Photo Frame on nightstand
    if (t < 14.5) {
      this.playerCtrl.animState?.update(dt, 0, false);
      vrm.scene.position.set(-6.18, 0, -3.45); vrm.scene.rotation.set(0, Math.PI * 0.92, 0);
      vrm.humanoid?.getNormalizedBoneNode("head")?.rotation.set(0.24, -0.18, 0);
      const ease = 1 - Math.pow(1 - Math.min(1, (t - 6.2) / 3.2), 3);
      camera.position.set(-5.32 - ease * 0.24, 1.48 - ease * 0.56, -2.75 - ease * 0.53);
      camera.lookAt(-5.72, 0.74, -4.12);
      this.setSub(t < 10.2 ? "Ánh mắt chợt dừng lại nơi tấm ảnh gia đình cũ đặt đầu giường…" : `"Cuối cùng cũng được về nhà..."`);
      return;
    }

    // Beat 3 (14.5 - 24.4s): Click off lamp -> sit on mattress edge -> recline under warm red Tet blanket
    if (t >= 15.8 && !this.lampClicked) {
      this.lampClicked = true; this.playSwitchClick();
      if (this.roomRefs?.bedroomLight) this.roomRefs.bedroomLight.intensity = 0.35;
      if (this.roomRefs?.mainLight) this.roomRefs.mainLight.intensity = 2.2;
      if (this.roomRefs?.lampShade?.material) this.roomRefs.lampShade.material.emissiveIntensity = 0.0;
      if (this.roomRefs?.moonLight) this.roomRefs.moonLight.intensity = 10.5;
    }
    if (t < 17.8) {
      // Sit gently on the side of the mattress before lying back
      vrm.scene.position.set(-5.66, 0, -3.35); vrm.scene.rotation.set(0, Math.PI / 2, 0);
      if (this.playerCtrl.posture !== "sit_edge") { this.playerCtrl.posture = "sit_edge"; this.playerCtrl.animState?.playSitTransition(false); }
      this.playerCtrl.animState?.mixer.update(dt);
      vrm.update(dt);
    } else {
      // Tucked warmly under the soft curved red duvet with ONLY head resting squarely on the pillow
      if (this.playerCtrl.posture !== "lie") this.playerCtrl.setPosture("lie", [-7.1, 0.72, -2.46], 0);
      if (this.roomRefs?.quilt) { this.roomRefs.quilt.position.set(-7.1, 0.66, -2.96); this.roomRefs.quilt.scale.set(1.02, 1.9, 1.02); }
      vrm.expressionManager?.setValue("blink", Math.min(0.86, ((t - 17.8) / 1.1) * 0.86));
      vrm.expressionManager?.setValue("happy", 0.14); vrm.update(dt);
    }
    camera.position.lerp(new THREE.Vector3(-5.05, 1.78, -2.15), Math.min(1, dt * 2.2)); camera.lookAt(-7.05, 0.82, -3.75);
    this.setSub(t < 17.6 ? "Cậu tắt đèn đầu giường và kéo chăn ấm ngả lưng xuống giường…" : "✨ Ngày 22 Tháng Chạp — Hoàn thành");
    if (t >= 21.2) this.setFade(Math.min(1, (t - 21.2) / 2.8));
    if (t >= 24.4 && !this.finished) { this.finished = true; this.finish(); }
  }

  /** Restores blanket, nameplate, room lights, and hands off to Morning 23 Thang Chap. */
  finish() {
    this.isActive = false;
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    if (this.roomRefs?.quilt) { this.roomRefs.quilt.position.set(-7.1, 0.65, -2.95); this.roomRefs.quilt.scale.set(1, 1, 1); }
    if (this.suitcase) this.scene.remove(this.suitcase);
    if (this.roomRefs?.moonLight) this.roomRefs.moonLight.intensity = 0;
    if (this.roomRefs?.bedroomLight) this.roomRefs.bedroomLight.intensity = 14;
    if (this.roomRefs?.mainLight) this.roomRefs.mainLight.intensity = 24;
    if (this.roomRefs?.lampShade?.material) this.roomRefs.lampShade.material.emissiveIntensity = 0.9;
    this.setSub(""); this.setFade(0); this.setCinematic(false); this.onComplete?.();
  }
}
