import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { CayNeuRitualStepsHelper } from "./CayNeuRitualStepsHelper.js";
import { CayNeuBambooChopHelper } from "./CayNeuBambooChopHelper.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Embodied Day 23 afternoon Bamboo Grove chop & Courtyard 5-stage Cay Neu ritual:
 * Earth-Deity prayer -> hang 4 ornaments -> two-person rope hoist -> tie 3 stakes -> white lime.
 */
export class CayNeuActivity {
  /** Initializes raycaster, stage camera targets, ritual timers, and wind-chime audio cooldown. */
  constructor() {
    this.mode = null; this.neuStage = "decorate"; this.chimeCooldown = 3.0;
    this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.camBamboo = new THREE.Vector3(-47.0, 2.85, 55.2); this.camNeu = new THREE.Vector3(5.35, 2.75, -15.45);
  }
  /** Locks movement, pointer lock & controls cleanly before entering a 3D Cay Neu view. */
  enterMode(mode, camera, playerCtrl, hudBanner) {
    Object.assign(this, { mode, camera, playerCtrl, hud: hudBanner, chopT: -1, prayT: 0, reachT: -1, hoisting: false, hoistT: 0, limeT: -1 });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.cameraRig) { playerCtrl.cameraRig.allowPointerLock = false; playerCtrl.cameraRig.pendingAutoLock = false; }
    if (playerCtrl.cameraRig?.environment?.controls) playerCtrl.cameraRig.environment.controls.enabled = false;
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false; playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.cameraLockedByActivity = true;
    playerCtrl.animState?.playClip?.("Idle", false, 1.0);
    this.downFn = (e) => this.handleClick(e); this.keyFn = (e) => { if (e.key === "Escape") this.finish(); };
    window.addEventListener("pointerdown", this.downFn); window.addEventListener("keydown", this.keyFn);
  }
  /** Lets player inspect 3 bamboo stalks with Dad nearby to chop the chosen prime culm. */
  startBambooSelect({ camera, playerCtrl, stalks, boNpc, dialogue, hudBanner, onComplete }) {
    if (this.mode) return;
    Object.assign(this, { stalks, boNpc, dialogue, onComplete }); this.enterMode("bamboo", camera, playerCtrl, hudBanner);
    playerCtrl.vrm.scene.position.set(-50.6, 0, 50.2); playerCtrl.vrm.scene.rotation.set(0, 2.65, 0); if (boNpc?.group) { boNpc.group.position.set(-43.6, 0.06, 49.8); boNpc.group.rotation.y = -2.65; }
    hudBanner.show(i18n.pick("🎍 Click chọn cây tre bánh tẻ thẳng đẹp và còn ngọn lá xanh!", "🎍 Click the straightest prime bamboo with a green leafy crown!"), 20);
  }
  /** Starts Earth-Deity prayer, then hanging 4 ornaments, rope hoist, stake-tying & white lime. */
  startErectCayNeu({ camera, playerCtrl, cayNeu, boNpc, hudBanner, onErected, onComplete }) {
    if (this.mode) return;
    Object.assign(this, { cayNeu, boNpc, onErected, onComplete, neuStage: "pray" }); this.enterMode("neu", camera, playerCtrl, hudBanner);
    playerCtrl.vrm.scene.position.set(2.45, 0.05, -12.15); playerCtrl.vrm.scene.rotation.set(0, 0.30, 0); if (boNpc?.group) { boNpc.group.position.set(3.25, 0.05, -12.15); boNpc.group.rotation.y = -0.30; }
    cayNeu.trayOrnaments.forEach((o) => { o.pickup.visible = false; }); (cayNeu.guyStakes || []).forEach((s) => { s.tied = false; s.rope.visible = false; s.hitRing.visible = false; });
    if (cayNeu.limeGroup) cayNeu.limeGroup.visible = false; if (cayNeu.limeRingGuide) cayNeu.limeRingGuide.visible = false; if (cayNeu.earthAltarGroup) cayNeu.earthAltarGroup.visible = true;
  }
  /** Handles raycast clicks across bamboo chop, ornament hanging, hoisting, stakes & lime ring. */
  handleClick(e) {
    if (!this.mode || this.hoisting || this.chopT >= 0 || (this.mode === "neu" && this.neuStage === "pray")) return;
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); this.raycaster.setFromCamera(this.mouse, this.camera);
    if (this.mode === "bamboo") {
      const s = this.stalks.find((st) => this.raycaster.intersectObject(st, true).length > 0); if (!s) return;
      if (!s.userData.isGood) { this.hud.show(i18n.pick("⚠️ Cây này bị cong hoặc khô ngọn rồi — chọn cây thẳng xanh giữa bụi nhé!", "⚠️ That stalk is crooked or dry — pick the straight leafy green culm!"), 20); return; }
      CayNeuBambooChopHelper.start(this, s); this.hud.show(i18n.pick("🪓 Bố đang vung rựa chặt cây tre bánh tẻ giúp bạn…", "🪓 Dad is chopping down the prime green bamboo with his machete…"), 75);
    } else if (this.neuStage === "decorate") this.handleDecorateClick(); else CayNeuRitualStepsHelper.handleClick(this, this.raycaster);
  }
  /** Attaches clicked mat ornament to the Cay Neu crown or begins two-person rope hoisting. */
  handleDecorateClick() {
    for (const o of this.cayNeu.trayOrnaments) {
      if (o.attached || this.raycaster.intersectObject(o.pickup, true).length === 0) continue;
      o.attached = true; o.pickup.visible = false; o.target.visible = true; this.reachT = 0; this.playSound([587.33, 783.99]);
      const cnt = this.cayNeu.trayOrnaments.filter((x) => x.attached).length, total = this.cayNeu.trayOrnaments.length; day23State.cayNeuDecorCount = cnt;
      this.hud.show(cnt < total ? i18n.pick(`🎋 Đã treo ${cnt}/${total} món lên ngọn Cây Nêu…`, `🎋 Attached ${cnt}/${total} ornaments…`) : i18n.pick("🎍 Đủ lễ rồi! Click vào thân tre để cùng Bố kéo dây dựng thẳng Cây Nêu!", "🎍 Ready! Click the bamboo pole to hoist Cay Neu with Dad!"), 20 + cnt * 10); return;
    }
    if (this.cayNeu.trayOrnaments.every((x) => x.attached) && this.raycaster.intersectObject(this.cayNeu.polePivot, true).length > 0) {
      this.neuStage = "hoist"; this.hoisting = true; this.hoistT = 0; this.cayNeu.hoistRope.visible = true; this.playSound([523.25, 659.25, 783.99]);
      this.playerCtrl.vrm.scene.position.set(3.35, 0.05, -10.1); this.playerCtrl.vrm.scene.rotation.set(0, 1.25, 0); if (this.boNpc?.group) { this.boNpc.group.position.set(4.95, 0.05, -10.1); this.boNpc.group.rotation.y = -1.25; }
    }
  }
  /** Animates bamboo chop, Earth-Deity prayer, ornament reach, rope hoist, stake-tying & lime. */
  update(dt, camera) {
    if (!this.mode) return;
    const vrm = this.playerCtrl.vrm, b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    this.playerCtrl.animState?.update?.(dt, 0, false);
    if (this.mode === "bamboo") { camera.position.lerp(this.camBamboo, Math.min(1, dt * 3.8)); camera.lookAt(-47.0, 2.45, 46.6); if (this.chopT >= 0) CayNeuBambooChopHelper.update(this, dt); vrm.update(dt); return; }
    if (this.neuStage === "pray") { CayNeuRitualStepsHelper.updatePray(this, dt, camera); return; }
    if (this.neuStage === "tie_ropes" || this.neuStage === "lime") { CayNeuRitualStepsHelper.updateStage(this, dt, camera); return; }
    camera.position.lerp(this.hoisting ? new THREE.Vector3(4.5, 2.85, -16.8) : this.camNeu, Math.min(1, dt * 3.5)); camera.lookAt(this.hoisting ? 4.2 : 5.35, this.hoisting ? 2.95 : 0.85, this.hoisting ? -9.8 : -10.55);
    const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.12; this.cayNeu.trayOrnaments.forEach((o) => { if (!o.attached && o.ring) o.ring.scale.setScalar(pulse); });
    if (this.reachT >= 0) { this.reachT += dt; const w = Math.sin(Math.min(1, this.reachT / 0.5) * Math.PI); b("leftUpperArm", 0.2, -0.8 * w, -1.1 + 0.4 * w); b("rightUpperArm", 0.2, 0.8 * w, 1.1 - 0.4 * w); if (this.reachT >= 0.5) this.reachT = -1; }
    if (this.hoisting) {
      this.hoistT = Math.min(1, this.hoistT + dt / 4.2); const t = this.hoistT, s = t * t * t * (t * (t * 6 - 15) + 10), pull = Math.sin(t * Math.PI * 6);
      this.cayNeu.polePivot.rotation.z = (-Math.PI / 2) * (1 - s); this.cayNeu.polePivot.position.y = 0.78 * (1 - s);
      b("spine", 0.14 - pull * 0.10, 0, 0); b("leftUpperArm", 0.25, -0.95 - pull * 0.35, -0.85); b("rightUpperArm", 0.25, 0.95 + pull * 0.35, 0.85);
      this.boNpc?.limbs?.leftArm?.rotation.set(-1.1 - pull * 0.3, 0, 0.15); this.boNpc?.limbs?.rightArm?.rotation.set(-1.1 + pull * 0.3, 0, -0.15);
      this.hud.show(i18n.pick("🎋 Hai bố con đang kéo dây dựng Cây Nêu đón xuân…", "🎋 Hoisting the Tet Cay Neu together with Dad…"), 50 + t * 15);
      if (t >= 1) { this.hoisting = false; this.cayNeu.hoistRope.visible = this.cayNeu.trestle.visible = this.cayNeu.mat.visible = this.cayNeu.matTrim.visible = false; (this.cayNeu.guyStakes || []).forEach((st) => { st.hitRing.visible = true; }); this.neuStage = "tie_ropes"; this.playSound([392, 493.88]); this.hud.show(i18n.pick("🪢 Cây Nêu đã dựng thẳng! Click lần lượt 3 cọc tre quanh gốc để buộc dây giằng giữ chân nêu (0/3)", "🪢 Pole upright! Click each of the 3 base stakes to secure guy ropes (0/3)"), 65); }
    }
    vrm.update(dt);
  }
  /** Plays soft terracotta wind-chime tinkling periodically when standing near the erected Cay Neu. */
  playAmbientChime(dt, playerPose) { if (day23State.cayNeuErected && !this.mode && playerPose && Math.hypot(playerPose.x - 4.2, playerPose.z - (-9.8)) <= 9.5) { this.chimeCooldown -= dt; if (this.chimeCooldown <= 0) { this.chimeCooldown = 7.5 + Math.random() * 4; this.playSound([659.25, 783.99], 0.022); } } }
  /** Plays gentle wood-chop thuds or a pentatonic wind-chime chord via Web Audio. */
  playSound(freqs, vol = 0.06) { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(); freqs.forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(vol, ctx.currentTime + i * 0.22); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.75); o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + i * 0.22); o.stop(ctx.currentTime + i * 0.22 + 0.8); }); } catch (_) {} }
  /** Cleans up listeners and restores Idle, pointer lock, and movement. */
  finish() { if (!this.mode) return; this.mode = null; window.removeEventListener("pointerdown", this.downFn); window.removeEventListener("keydown", this.keyFn); if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true; this.hud.hide(); this.playerCtrl.standUp(); this.playerCtrl.cameraLockedByActivity = false; this.playerCtrl.cameraRig.allowPointerLock = true; this.playerCtrl.cameraRig.requestLock(); this.onComplete?.(); }
}
