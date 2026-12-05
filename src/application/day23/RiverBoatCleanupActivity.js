import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { WaterCollisionHelper } from "../WaterCollisionHelper.js";
import { RiverBoatHullBuilder } from "../../infrastructure/zones/RiverBoatHullBuilder.js";
import { RiverBoatScoopHelper } from "./RiverBoatScoopHelper.js";
import { RiverBoatBoardingHelper } from "./RiverBoatBoardingHelper.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const DOCK_X = 43.2, DOCK_Z = 59.6, DOCK_YAW = 0.65;

/**
 * Interactive 3D Sampan Boat Rowing & River Cleanup activity: open sampan from pier right bay.
 */
export class RiverBoatCleanupActivity {
  /** Initializes boat steering state, docking marker, bamboo net, and phase state. */
  constructor() { this.isActive = false; this.phase = "idle"; this.speed = 0; this.keys = new Set(); this.oarT = 0; this.dockRing = null; this.scoopNet = null; this.scoop = null; this.nearCount = 0; }

  /** Boards the open wooden sampan boat, locks competing camera rigs, and binds controls. */
  start({ scene, boat, litter, playerCtrl, boatmanNpc = null, hudBanner }) {
    if (this.isActive || !boat) return;
    Object.assign(this, { isActive: true, scene, boat, litter: litter || [], playerCtrl, boatmanNpc, hud: hudBanner, speed: 0, oarT: 0, scoop: null, nearCount: 0, _camInit: false, _lastHudKey: "" });
    this.poly = scene.userData?.riverWildlife?.riverPoly || null; boat.userData.isControlled = true; this.keys.clear();
    if (!this.dockRing) { this.dockRing = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.65, 28), new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })); this.dockRing.rotation.x = -Math.PI / 2; this.dockRing.position.set(DOCK_X, 0.24, DOCK_Z); scene.add(this.dockRing); }
    if (!this.splashRing) { this.splashRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, 22), new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })); this.splashRing.rotation.x = -Math.PI / 2; scene.add(this.splashRing); }
    if (!this.scoopNet) { this.scoopNet = RiverBoatHullBuilder.createBambooScoopNet(); scene.add(this.scoopNet); }
    this.dockRing.visible = false; this.scoopNet.visible = false; this.splashRing.visible = false;
    const rig = playerCtrl.cameraRig; if (document.pointerLockElement) document.exitPointerLock?.();
    if (rig) { rig.allowPointerLock = false; rig.pendingAutoLock = false; rig.isHoldingOverview = false; rig.overviewBlend = 0; rig.setMode("third", playerCtrl.vrm?.scene); }
    if (rig?.environment?.controls) rig.environment.controls.enabled = false;
    if (rig?.environment?.cameraTransition) { rig.environment.cameraTransition.desiredCameraPosition = null; rig.environment.cameraTransition.desiredTarget = null; }
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.cameraLockedByActivity = true;
    RiverBoatBoardingHelper.startBoarding(this);
    this.onKeyDown = (e) => { const k = e.key.toLowerCase(); if (e.repeat) return; if (k === "e") { e.preventDefault(); e.stopPropagation(); this.tryDisembark(); } else if (k === "escape") this.finishExit(true); else this.keys.add(k); };
    this.onKeyUp = (e) => this.keys.delete(e.key.toLowerCase()); this.onPointerDown = (e) => RiverBoatScoopHelper.tryStartScoop(this, e, this.camera);
    window.addEventListener("keydown", this.onKeyDown); window.addEventListener("keyup", this.onKeyUp); window.addEventListener("pointerdown", this.onPointerDown);
  }
  /** Returns true when the sampan is within disembark range of the right bay or wooden pier. */
  isNearPier() { return Math.hypot(this.boat.position.x - DOCK_X, this.boat.position.z - DOCK_Z) <= 11.5 || Math.hypot(this.boat.position.x - 42.5, this.boat.position.z - 53.0) <= 10.5; }
  /** Attempts smooth boat docking & walk-off disembarking when [E] is pressed. */
  tryDisembark() {
    if (this.phase !== "rowing") return;
    const done = this.litter.filter((l) => l.userData.cleaned).length, total = this.litter.length || 6;
    if (done >= total && !this.isNearPier()) { this.hud?.show(i18n.pick("🚣 Thuyền còn xa cầu gỗ! Chèo về sát cầu gỗ Bến Sông rồi nhấn [E] lên bờ nhé!", "🚣 Still far from the pier! Row back near the wooden pier, then press [E]!"), 100); return; }
    RiverBoatBoardingHelper.startDisembarking(this, DOCK_X, DOCK_Z, DOCK_YAW);
  }
  /** Updates HUD banner only when cleaned count, near-trash count, or dock state changes. */
  refreshHud() {
    if (this.phase !== "rowing") return;
    const done = this.litter.filter((l) => l.userData.cleaned).length, total = this.litter.length || 6, nearDock = this.isNearPier();
    const key = `${done}:${this.nearCount}:${nearDock ? 1 : 0}`; if (key === this._lastHudKey) return; this._lastHudKey = key;
    if (done >= total) { this.hud?.show(nearDock ? i18n.pick("⚓ Đã cập sát cầu gỗ Bến Sông! Nhấn [E] lên bờ rồi báo Bác Lái Đò hoàn thành nhiệm vụ.", "⚓ Near the wooden pier! Press [E] to disembark and report to the Boatman.") : i18n.pick("✨ Đã vớt đủ 6/6 rác! Hãy tự chèo thuyền (WASD) về sát cầu gỗ Bến Sông rồi nhấn [E] lên bờ nhé!", "✨ Collected 6/6 litter! Row back to the pier with W/A/S/D, then press [E] to disembark!"), 100); return; }
    const cue = this.nearCount > 0 ? i18n.pick(`🖱️ Tới gần rác rồi! Click chuột vào rác trên nước để vung vợt vớt (${done}/${total}) · [E]: Về bến`, `🖱️ Litter within reach! Click floating litter to scoop (${done}/${total})`) : i18n.pick(`🚣 Bác Lái Đò đứng lái sau · Đã vớt ${done}/${total} rác — Lái W/A/S/D tới gần rác rồi click chuột vớt · [E]: Về bến`, `🚣 Boatman rowing astern · Litter ${done}/${total} — Steer W/A/S/D near trash & click to scoop · [E]: Dock`);
    this.hud?.show(cue, Math.round((done / total) * 100));
  }
  /** Plays a light Web Audio splash ping when scooping litter into the boat basket. */
  playSplash() { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(), o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(520, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(190, ctx.currentTime + 0.14); g.gain.setValueAtTime(0.12, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16); o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.17); } catch (_) {} }
  /** Returns true when (x, z) is safely inside navigable river channel and clear of pier legs. */
  canFloatAt(x, z) { return Boolean(this.poly && WaterCollisionHelper.pointInPolygon(x, z, this.poly) && WaterCollisionHelper.closestPolygonPoint(x, z, this.poly).dist >= 2.1 && Math.hypot(x - 42.5, z - 53.0) >= 3.6); }

  /** Drives boarding, sliding stern rowing, upright bow Sitting.fbx + net scoop, and steady chase cam. */
  update(dt, camera) {
    if (!this.isActive || !this.boat) return;
    this.camera = camera;
    if (this.phase === "boarding") { RiverBoatBoardingHelper.updateBoarding(this, dt, camera); return; }
    if (this.phase === "disembarking") { RiverBoatBoardingHelper.updateDisembarking(this, dt, camera); return; }
    const fwd = (this.keys.has("w") || this.keys.has("arrowup") ? 1 : 0) - (this.keys.has("s") || this.keys.has("arrowdown") ? 1 : 0);
    const turn = (this.keys.has("a") || this.keys.has("arrowleft") ? 1 : 0) - (this.keys.has("d") || this.keys.has("arrowright") ? 1 : 0);
    this.speed += (fwd * 7.2 - this.speed) * Math.min(1, dt * 3.4); this.boat.rotation.y += turn * (1.25 - Math.min(0.35, Math.abs(this.speed) * 0.04)) * dt;
    const vx = Math.sin(this.boat.rotation.y) * this.speed * dt, vz = Math.cos(this.boat.rotation.y) * this.speed * dt;
    if (this.canFloatAt(this.boat.position.x + vx, this.boat.position.z + vz)) { this.boat.position.x += vx; this.boat.position.z += vz; }
    else if (this.canFloatAt(this.boat.position.x + vx, this.boat.position.z)) { this.boat.position.x += vx; this.speed *= 0.65; }
    else if (this.canFloatAt(this.boat.position.x, this.boat.position.z + vz)) { this.boat.position.z += vz; this.speed *= 0.65; } else this.speed = 0;
    this.oarT += dt * (1.5 + Math.abs(this.speed) * 0.72);
    this.boat.position.y = 0.34 + Math.sin(this.oarT * 1.1) * 0.022; this.boat.rotation.z = turn * 0.035 + Math.sin(this.oarT * 0.9) * 0.018;
    if (this.boat.userData.shadowMesh) { this.boat.userData.shadowMesh.position.set(this.boat.position.x, 0.062, this.boat.position.z); this.boat.userData.shadowMesh.rotation.y = this.boat.rotation.y; }
    this.boat.userData.activeWake = Math.abs(this.speed) > 0.4 ? { x: this.boat.position.x, z: this.boat.position.z, yaw: this.boat.rotation.y, curvature: turn * 0.35 } : null;
    RiverBoatScoopHelper.seatBoatmanAndPlayer(this, dt, this.speed); RiverBoatScoopHelper.updateScoop(this, dt); this.playerCtrl.vrm?.update(0);
    const sy = Math.sin(this.boat.rotation.y), cy = Math.cos(this.boat.rotation.y), bowX = this.boat.position.x + sy * 1.4, bowZ = this.boat.position.z + cy * 1.4;
    this.nearCount = this.litter.filter((l) => !l.userData.cleaned && Math.hypot(l.position.x - bowX, l.position.z - bowZ) <= 6.5).length;
    if (this.dockRing?.visible) this.dockRing.scale.setScalar(1 + Math.sin(performance.now() * 0.006) * 0.08);
    this.refreshHud();
    RiverBoatScoopHelper.dampBoatCam(this, camera, this.boat.position.x - sy * 6.8 + cy * 1.6, 3.65, this.boat.position.z - cy * 6.8 - sy * 1.6, this.boat.position.x + sy * 1.2, 0.95, this.boat.position.z + cy * 1.2, dt, 5.0);
  }
  /** Completes disembarking onto the pier deck and restores smooth third-person controls. */
  finishExit(force = false) {
    if (!this.isActive) return;
    this.isActive = false; this.phase = "idle"; this.keys.clear(); this.scoop = null; this._lastHudKey = "";
    if (this.dockRing) this.dockRing.visible = false; if (this.scoopNet) this.scoopNet.visible = false; if (this.splashRing) this.splashRing.visible = false;
    window.removeEventListener("keydown", this.onKeyDown); window.removeEventListener("keyup", this.onKeyUp); window.removeEventListener("pointerdown", this.onPointerDown);
    this.boat.userData.isControlled = false; this.boat.userData.activeWake = null; this.boat.position.set(DOCK_X, 0.34, DOCK_Z); this.boat.rotation.set(0, DOCK_YAW, 0);
    if (this.boat.userData.shadowMesh) { this.boat.userData.shadowMesh.position.set(DOCK_X, 0.062, DOCK_Z); this.boat.userData.shadowMesh.rotation.y = DOCK_YAW; }
    RiverBoatScoopHelper.restoreBoatman(this); if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    this.hud?.hide(); this.playerCtrl.standUp(42.4, 53.2); if (this.playerCtrl.vrm) { this.playerCtrl.vrm.scene.position.y = 0.56; this.playerCtrl.vrm.scene.rotation.set(0, -2.5, 0); }
    const rig = this.playerCtrl.cameraRig; if (rig) { rig.yaw = 0.65; rig.pitch = -0.18; rig.allowPointerLock = true; rig.setMode("third", this.playerCtrl.vrm?.scene); }
    this.playerCtrl.cameraLockedByActivity = false;
    if (!force && day23State.litterCleaned >= (this.litter.length || 6)) { this.hud?.show(i18n.pick("🚣 Đã cập bến lên bờ! Lại gần Bác Lái Đò nhấn [F] báo tin đã vớt sạch rác trên sông nhé.", "🚣 Back on the pier! Talk [F] to the Boatman to finish cleaning the river."), 100); setTimeout(() => this.hud?.hide(), 3200); }
  }
}
