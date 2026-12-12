import * as THREE from "three";
import { CarpReleasePropBuilder } from "../../infrastructure/day23/CarpReleasePropBuilder.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { VrmRitualPoseLibrary } from "../../infrastructure/day23/VrmRitualPoseLibrary.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/** Interactive 3D Carp Release at the River Dock: walk to pier edge, tilt basin & pack eco bag. */
export class CarpReleaseActivity {
  /** Initializes tilt state, carp leap arcs, water ripples, and basket prop references. */
  constructor() { this.isActive = false; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2(); this.camGoal = new THREE.Vector3(44.25, 1.62, 50.85); }
  /** Walks player smoothly to the River Dock pier edge and spawns basin & rattan basket. */
  start({ villageScene, camera, playerCtrl, riverCarp, hudBanner, onComplete }) {
    if (this.isActive) return;
    Object.assign(this, { isActive: true, phase: "approach", tilt: 0, releasedCount: 0, isHolding: false, lastY: 0, lastT: 0, tuckT: -1, leaping: [], ripples: [], scene: villageScene, camera, playerCtrl, riverCarp, hud: hudBanner, onComplete });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    document.body?.classList?.add("is-activity-locked");
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.cameraLockedByActivity = true; playerCtrl.animState?.playClip("Walk", false, 0.9);
    Object.assign(this, CarpReleasePropBuilder.create(villageScene));
    this.hud.show(i18n.pick("🐟 Đang bước ra mép cầu gỗ Bến Sông…", "🐟 Walking to the River Dock pier edge…"), 0);
    this.downFn = (e) => { this.isHolding = true; this.lastY = e.clientY; this.lastT = performance.now(); this.handleEcoClick(e); };
    this.moveFn = (e) => this.handleTiltDrag(e); this.upFn = () => { this.isHolding = false; };
    window.addEventListener("pointerdown", this.downFn); window.addEventListener("pointermove", this.moveFn);
    window.addEventListener("pointerup", this.upFn); window.addEventListener("pointercancel", this.upFn);
  }
  /** Returns the tappable HUD action button for tilt vs eco-bag phase. */
  getTiltBtn() { return { label: i18n.pick("🐟 Nghiêng chậu", "🐟 Tilt basin"), onClick: () => this.stepTiltBy(0.32) }; }
  /** Advances basin tilt by delta (shared by drag-down and mobile tap button). */
  stepTiltBy(delta) {
    if (!this.isActive || this.phase !== "tilt") return;
    this.tilt = Math.min(0.92, this.tilt + delta); this.basin.rotation.z = -this.tilt;
    while (this.releasedCount < 3 && this.tilt >= [0.28, 0.55, 0.82][this.releasedCount]) this.launchCarp(this.releasedCount++);
  }
  /** Tilts the basin gently in both hands and checks for overly jerky dragging speed. */
  handleTiltDrag(e) {
    if (!this.isActive || this.phase !== "tilt" || !this.isHolding) return;
    const now = performance.now(), dtMs = Math.max(8, now - this.lastT), dy = e.clientY - this.lastY;
    this.lastY = e.clientY; this.lastT = now; if (dy <= 0) return;
    if ((dy / dtMs) * 1000 > 1100) { this.hud.show(i18n.pick("⚠️ Nghiêng chậu chậm rãi thôi kẻo cá giật mình!", "⚠️ Tilt gently so the carp aren't startled!"), (this.releasedCount / 3) * 85, this.getTiltBtn()); return; }
    this.stepTiltBy(dy * 0.0038);
  }
  /** Launches one red carp along an arching tail-wagging dive into the river. */
  launchCarp(idx) {
    if (this.basinFish[idx]) this.basinFish[idx].visible = false;
    tetSfx.play("carp_splash");
    const fx = CarpReleasePropBuilder.spawnLeapEffect(this.propGroup, idx);
    this.leaping.push(fx.leap); this.ripples.push(fx.ripple);
    const ecoBtn = { label: i18n.pick("🧺 Cất chậu đồng mang về", "🧺 Pack brass basin home"), onClick: () => this.packEcoBag() };
    this.hud.show(this.releasedCount < 3 ? i18n.pick(`🐟 Chú cá thứ ${this.releasedCount} đã xuống sông! Nghiêng tiếp (${this.releasedCount}/3)`, `🐟 Carp #${this.releasedCount} swam free! Keep tilting (${this.releasedCount}/3)`) : i18n.pick("🧺 Cá đã xuống sông! Chạm làn tre hoặc bấm nút cất chậu đồng mang về", "🧺 Carp released! Tap basket or press button to pack brass basin home"), (this.releasedCount / 3) * 85, this.releasedCount < 3 ? this.getTiltBtn() : ecoBtn);
    if (this.releasedCount >= 3) { this.phase = "eco"; this.ecoBag.visible = true; }
  }
  /** Packs the empty brass basin cleanly into the bamboo basket to carry back home. */
  packEcoBag() {
    if (!this.isActive || this.phase !== "eco" || this.tuckT >= 0) return;
    day23State.bagPackedHome = true; this.tuckT = 0; this.ecoBag.visible = false; this.basin.visible = false; tetSfx.play("market_pick");
    tetClockService.awardBonus("d23-eco-bag", 1, "Giữ sạch bờ sông, cất chậu đồng gọn gàng", "Kept riverbank spotless, packed brass basin");
    this.hud.show(i18n.pick("✨ Đã cất chậu đồng vào làn mang về, giữ bờ sông quê xanh sạch!", "✨ Packed the brass basin away — riverbank kept spotless!"), 100);
  }
  /** Checks 3D raycast tap against the eco basket using actual canvas viewport coordinates. */
  handleEcoClick(e) {
    if (!this.isActive || this.phase !== "eco" || this.tuckT >= 0) return;
    const r = this.playerCtrl.cameraRig?.environment?.renderer?.domElement?.getBoundingClientRect?.();
    this.mouse.set(((e.clientX - (r?.left || 0)) / (r?.width || window.innerWidth)) * 2 - 1, -((e.clientY - (r?.top || 0)) / (r?.height || window.innerHeight)) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    if (this.raycaster.intersectObject(this.ecoBag, true).length > 0) this.packEcoBag();
  }
  /** Animates pier walk-up, two-handed VRM basin tilt pose, carp leaps, and basket bend. */
  update(dt, camera) {
    if (!this.isActive) return;
    camera.position.lerp(this.camGoal, Math.min(1, dt * 4)); camera.lookAt(44.35, 0.72, 53.75);
    const vrm = this.playerCtrl.vrm, pos = vrm.scene.position, now = performance.now() * 0.008;
    if (this.phase === "approach") {
      const dx = 43.63 - pos.x, dz = 53.41 - pos.z, d = Math.hypot(dx, dz);
      if (d > 0.08) { const s = Math.min(d, 2.0 * dt); pos.x += (dx / d) * s; pos.z += (dz / d) * s; pos.y = 0.56; this.playerCtrl.turnToward(new THREE.Vector3(dx, 0, dz), 12, dt); this.playerCtrl.animState?.update(dt, 1.9, false); vrm.update(dt); return; }
      pos.set(43.63, 0.56, 53.41); vrm.scene.rotation.set(0, 1.22, 0); this.playerCtrl.animState?.playClip("Idle", false, 1.0); this.playerCtrl.animState?.mixer.update(0.2);
      this.basin.visible = true; this.phase = "tilt"; this.hud.show(i18n.pick("🐟 Kéo xuống từ từ hoặc bấm nút để nghiêng chậu thả cá (0/3)", "🐟 Drag down slowly or tap button to release 3 carp (0/3)"), 0, this.getTiltBtn());
    }
    this.basin.position.set(44.00, 1.01 - this.tilt * 0.08, 53.55);
    if (this.tuckT >= 0) { this.tuckT += dt; VrmRitualPoseLibrary.applyCarpCarry(vrm, 0.4, 0.25); vrm.humanoid?.getNormalizedBoneNode("spine")?.rotation.set(0.42 * Math.sin(Math.min(1, this.tuckT / 0.7) * Math.PI), 0, 0); if (this.tuckT >= 0.75) this.finish(); }
    else VrmRitualPoseLibrary.applyCarpReleaseTilt(vrm, this.tilt);
    vrm.update(dt);
    CarpReleasePropBuilder.updateFX(dt, now, this.basinFish, this.leaping, this.ripples);
    (this.riverCarp || []).forEach((c, i) => { c.visible = i < this.releasedCount; });
  }
  /** Completes Carp Release quest, clears locks/virtual axes, and shifts phase to afternoon. */
  finish() {
    if (!this.isActive) return; this.isActive = false;
    window.removeEventListener("pointerdown", this.downFn); window.removeEventListener("pointermove", this.moveFn);
    window.removeEventListener("pointerup", this.upFn); window.removeEventListener("pointercancel", this.upFn);
    document.body?.classList?.remove("is-activity-locked"); this.scene.remove(this.propGroup);
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    day23State.carpReleased = true; day23State.phase = "afternoon"; tetClockService.completeCheckpoint("d23-carp-ontime", 1, "Kịp giờ Ngọ tiễn Ông Táo", "Released carp before noon"); tetClockService.advanceTo(14 * 60 + 15);
    this.hud.hide(); this.playerCtrl.input?.setVirtualAxes(0, 0, false); this.playerCtrl.standUp();
    this.playerCtrl.isMovementLocked = false; this.playerCtrl.cameraLockedByActivity = false; this.playerCtrl.cameraRig.allowPointerLock = true;
    if (!("ontouchstart" in window)) this.playerCtrl.cameraRig.requestLock(); this.onComplete?.();
  }
}
