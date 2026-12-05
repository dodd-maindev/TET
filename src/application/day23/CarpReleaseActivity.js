import * as THREE from "three";
import { CarpFishFactory } from "../../infrastructure/CarpFishFactory.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Interactive 3D Carp Release at the River Dock: player walks to pier edge, holds solid brass
 * basin in BOTH hands, tilts smoothly so 3 carp leap & wag tails, then tucks bag into basket.
 */
export class CarpReleaseActivity {
  /** Initializes tilt state, carp leap arcs, water ripples, and basket prop references. */
  constructor() { this.isActive = false; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2(); this.camGoal = new THREE.Vector3(44.25, 1.62, 50.85); }

  /** Walks player smoothly to the River Dock pier edge and spawns basin & rattan basket. */
  start({ villageScene, camera, playerCtrl, riverCarp, hudBanner, onComplete }) {
    if (this.isActive) return;
    Object.assign(this, { isActive: true, phase: "approach", tilt: 0, releasedCount: 0, isHolding: false, lastY: 0, lastT: 0, tuckT: -1, leaping: [], ripples: [], scene: villageScene, camera, playerCtrl, riverCarp, hud: hudBanner, onComplete });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.cameraLockedByActivity = true; playerCtrl.animState?.playClip("Walk", false, 0.9);
    this.buildProps(); this.hud.show(i18n.pick("🐟 Đang bước ra mép cầu gỗ Bến Sông…", "🐟 Walking to the River Dock pier edge…"), 0);
    this.downFn = (e) => { this.isHolding = true; this.lastY = e.clientY; this.lastT = performance.now(); this.handleEcoClick(e); };
    this.moveFn = (e) => this.handleTiltDrag(e); this.upFn = () => { this.isHolding = false; };
    window.addEventListener("pointerdown", this.downFn); window.addEventListener("pointermove", this.moveFn); window.addEventListener("pointerup", this.upFn);
  }
  /** Builds the water-filled copper basin with 3 carp plus woven bamboo market basket. */
  buildProps() {
    const copper = new THREE.MeshStandardMaterial({ color: 0xd97706, side: THREE.DoubleSide }), waterM = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 });
    this.propGroup = new THREE.Group(); this.basin = new THREE.Group(); this.basin.position.set(44.08, 0.98, 53.60); this.basin.visible = false;
    this.basin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.12, 16, 1, true), copper));
    const bot = new THREE.Mesh(new THREE.CircleGeometry(0.18, 14), copper); bot.rotation.x = -Math.PI / 2; bot.position.y = -0.055;
    const wat = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), waterM); wat.rotation.x = -Math.PI / 2; wat.position.y = 0.03; this.basin.add(bot, wat);
    this.basinFish = [0, 1, 2].map((i) => { const f = CarpFishFactory.createCarp("orange", 0.22); f.position.set((i - 1) * 0.08, 0.02, 0); this.basin.add(f); return f; });
    this.ecoBag = new THREE.Group(); this.ecoBag.position.set(43.80, 0.62, 52.85); this.ecoBag.visible = false;
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.22, 12), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 }));
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82 })); bag.position.set(0.26, 0.02, 0.08);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 18), new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = -0.04;
    this.ecoBag.add(basket, bag, ring); this.propGroup.add(this.basin, this.ecoBag); this.scene.add(this.propGroup);
  }
  /** Tilts the basin gently in both hands and checks for overly jerky dragging speed. */
  handleTiltDrag(e) {
    if (!this.isActive || this.phase !== "tilt" || !this.isHolding) return;
    const now = performance.now(), dtMs = Math.max(8, now - this.lastT), dy = e.clientY - this.lastY;
    this.lastY = e.clientY; this.lastT = now; if (dy <= 0) return;
    if ((dy / dtMs) * 1000 > 1100) { this.hud.show(i18n.pick("⚠️ Nghiêng chậu chậm rãi thôi kẻo cá giật mình!", "⚠️ Tilt gently so the carp aren't startled!"), (this.releasedCount / 3) * 85); return; }
    this.tilt = Math.min(0.92, this.tilt + dy * 0.0038); this.basin.rotation.z = -this.tilt;
    while (this.releasedCount < 3 && this.tilt >= [0.28, 0.55, 0.82][this.releasedCount]) this.launchCarp(this.releasedCount++);
  }
  /** Launches one red carp along an arching tail-wagging dive into the river. */
  launchCarp(idx) {
    if (this.basinFish[idx]) this.basinFish[idx].visible = false;
    tetSfx.play("carp_splash"); const f = CarpFishFactory.createCarp("orange", 0.34), tz = 53.7 + idx * 0.55; this.propGroup.add(f); this.leaping.push({ fish: f, t: 0, targetZ: tz });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.18, 20), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(45.5, 0.14, tz); this.propGroup.add(ring); this.ripples.push({ mesh: ring, t: 0 });
    this.hud.show(this.releasedCount < 3 ? i18n.pick(`🐟 Chú cá thứ ${this.releasedCount} đã xuống sông! Tiếp tục nghiêng (${this.releasedCount}/3)`, `🐟 Carp #${this.releasedCount} swam free! Keep tilting (${this.releasedCount}/3)`) : i18n.pick("♻️ Cá đã bơi về trời! Click túi & làn tre trên cầu gỗ để cất gọn", "♻️ Carp released! Click bag & rattan basket to pack it home"), (this.releasedCount / 3) * 85);
    if (this.releasedCount >= 3) { this.phase = "eco"; this.ecoBag.visible = true; }
  }
  /** Bends player forward cleanly to pack plastic bag into woven bamboo basket. */
  handleEcoClick(e) {
    if (!this.isActive || this.phase !== "eco" || this.tuckT >= 0) return;
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    if (this.raycaster.intersectObject(this.ecoBag, true).length === 0) return;
    day23State.bagPackedHome = true; this.tuckT = 0; this.ecoBag.visible = false; tetSfx.play("market_pick");
    tetClockService.awardBonus("d23-eco-bag", 1, "Thả cá văn minh, không xả túi nilon", "Eco-friendly carp release");
    this.hud.show(i18n.pick("✨ Đã cất gọn túi vào làn mang về, giữ sông quê xanh sạch!", "✨ Packed bag into basket — river kept spotless!"), 100);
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
      this.basin.visible = true; this.phase = "tilt"; this.hud.show(i18n.pick("🐟 Nhấn GIỮ và kéo xuống từ từ để nghiêng chậu thả 3 cá chép đỏ (0/3)", "🐟 HOLD & drag down slowly to tilt basin & release 3 red carp (0/3)"), 0);
    }
    const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    if (this.tuckT >= 0) { this.tuckT += dt; b("spine", 0.42 * Math.sin(Math.min(1, this.tuckT / 0.7) * Math.PI), 0, 0); if (this.tuckT >= 0.75) this.finish(); }
    else { b("spine", 0.18 + this.tilt * 0.18, 0, 0); b("chest", 0.12, 0, 0); b("head", 0.22, 0, 0); b("leftUpperArm", 0.24, -0.82, -0.78); b("rightUpperArm", 0.24, 0.82, 0.78); b("leftLowerArm", 0, -0.85 - this.tilt * 0.35, 0); b("rightLowerArm", 0, 0.85 + this.tilt * 0.35, 0); }
    vrm.update(dt);
    this.basinFish.forEach((f, i) => { if (f.userData.tailPivot) f.userData.tailPivot.rotation.y = Math.sin(now * 2 + i) * 0.32; });
    for (const lp of this.leaping) { lp.t = Math.min(1, lp.t + dt * 1.45); lp.fish.position.set(44.08 + lp.t * 1.45, 0.98 - lp.t * 0.82 + Math.sin(lp.t * Math.PI) * 0.50, 53.60 + (lp.targetZ - 53.60) * lp.t); lp.fish.rotation.set((lp.t - 0.45) * 1.35, 1.15, 0); if (lp.fish.userData.tailPivot) lp.fish.userData.tailPivot.rotation.y = Math.sin(now * 3) * 0.45; if (lp.t >= 1) lp.fish.visible = false; }
    for (const r of this.ripples) { r.t = Math.min(1, r.t + dt * 0.7); r.mesh.scale.setScalar(1 + r.t * 5.2); r.mesh.material.opacity = 0.85 * (1 - r.t); }
    (this.riverCarp || []).forEach((c, i) => { c.visible = i < this.releasedCount; });
  }

  /** Completes Carp Release quest, checks Noon checkpoint, and shifts phase to afternoon. */
  finish() {
    if (!this.isActive) return; this.isActive = false;
    window.removeEventListener("pointerdown", this.downFn); window.removeEventListener("pointermove", this.moveFn); window.removeEventListener("pointerup", this.upFn);
    this.scene.remove(this.propGroup); if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    day23State.carpReleased = true; day23State.phase = "afternoon"; tetClockService.completeCheckpoint("d23-carp-ontime", 1, "Kịp giờ Ngọ tiễn Ông Táo", "Released carp before noon"); tetClockService.advanceTo(14 * 60 + 15);
    this.hud.hide(); this.playerCtrl.standUp(); this.playerCtrl.cameraLockedByActivity = false; this.playerCtrl.cameraRig.allowPointerLock = true; this.playerCtrl.cameraRig.requestLock(); this.onComplete?.();
  }
}
