import * as THREE from "three";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { ActivityReservationHelper } from "../physics/ActivityReservationHelper.js";
const WARDROBE_CAM = new THREE.Vector3(-7.75, 1.88, 3.35), WARDROBE_DIR = new THREE.Vector3();

/**
 * Interactive 3D wardrobe storage activity: walk to wardrobe, open both doors, store folded clothes & close.
 */
export class WardrobeStorageActivity {
  /** Initializes wardrobe interaction state and folded clothes prop handle. */
  constructor() {
    this.isActive = false; this.phase = "approach"; this.elapsed = 0; this.clothesMesh = null;
  }

  /** Builds a neat 3D folded stack of Tet clothes to place inside the wardrobe shelf. */
  createFoldedClothes() {
    const g = new THREE.Group();
    const topCloth = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.34), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.75 }));
    topCloth.position.y = 0.06; g.add(topCloth);
    const botCloth = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.36), new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.78 }));
    g.add(botCloth);
    return g;
  }

  /** Starts the wardrobe activity: walks up calmly, opens hinged doors, stores clothes & closes doors. */
  start({ interiorScene, playerCtrl, roomRefs, hudBanner, subtitleSetter, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.phase = "approach"; this.elapsed = 0;
    this.scene = interiorScene; this.playerCtrl = playerCtrl; this.doors = roomRefs?.wardrobeDoors;
    this.hud = hudBanner; this.setSub = subtitleSetter; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d";
    ActivityReservationHelper.begin(playerCtrl, "wardrobe_main", -9.48, 1.8, 0.85); playerCtrl.animState?.playClip("Walk", false, 0.9);
    this.hud.show("👔 Đang bước lại mở tủ quần áo…", 0);
  }

  /** Plays gentle wooden hinge / door latch sound via TetSoundEffectService. */
  playDoorWoodClick() { tetSfx.play("wardrobe_open"); }

  /** Advances walk-up, hinged door opening, placing folded clothes inside, and closing doors. */
  update(dt, camera) {
    if (!this.isActive) return;
    const vrm = this.playerCtrl.vrm, pos = vrm.scene.position;
    camera.position.lerp(WARDROBE_CAM, Math.min(1, dt * 3.5));
    camera.lookAt(-10.1, 1.28, 1.8);

    if (this.phase === "approach") {
      const dx = -9.48 - pos.x, dz = 1.8 - pos.z, dist = Math.hypot(dx, dz);
      if (dist > 0.06) {
        const step = Math.min(dist, 1.9 * dt); pos.x += (dx / dist) * step; pos.z += (dz / dist) * step; pos.y = 0;
        this.playerCtrl.turnToward(WARDROBE_DIR.set(dx, 0, dz), 12, dt); this.playerCtrl.animState?.update(dt, 1.8, false); return;
      }
      const diff = Math.atan2(Math.sin(-Math.PI / 2 - vrm.scene.rotation.y), Math.cos(-Math.PI / 2 - vrm.scene.rotation.y));
      if (Math.abs(diff) > 0.07) { vrm.scene.rotation.y += diff * Math.min(1, dt * 12); this.playerCtrl.animState?.update(dt, 0, false); return; }
      vrm.scene.rotation.set(0, -Math.PI / 2, 0); this.playerCtrl.animState?.playClip("Idle", false, 1.0); this.playerCtrl.animState?.mixer.update(0.2);
      if (this.clothesMesh) { this.scene?.remove(this.clothesMesh); this.clothesMesh.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
      this.clothesMesh = this.createFoldedClothes(); this.clothesMesh.visible = false; this.scene.add(this.clothesMesh);
      this.playDoorWoodClick(320); this.phase = "animate"; this.elapsed = 0; return;
    }

    this.elapsed += dt;
    const t = this.elapsed, b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    if (t < 1.6) {
      // Open both hinged wardrobe doors smoothly outward
      const p = Math.min(1, t / 1.4);
      if (this.doors) { this.doors.leftDoor.rotation.y = p * 1.38; this.doors.rightDoor.rotation.y = -p * 1.38; }
      b("leftUpperArm", 0.2, -0.95 * p, -0.75); b("rightUpperArm", 0.2, 0.95 * p, 0.75);
      b("leftLowerArm", 0, -0.6 * p, 0); b("rightLowerArm", 0, 0.6 * p, 0);
      this.hud.show("🚪 Mở cánh tủ gỗ…", (t / 5.2) * 100);
      this.setSub("Mở cánh tủ gỗ quen thuộc trong phòng…");
    } else if (t < 3.6) {
      // Place neatly folded Tet clothes onto the inner wardrobe shelf
      const p = Math.min(1, (t - 1.6) / 1.5);
      this.clothesMesh.visible = true;
      this.clothesMesh.position.set(-9.82 - p * 0.72, 1.05 + Math.sin(p * Math.PI) * 0.08, 1.8);
      b("leftUpperArm", 0.15, -1.05, -0.82); b("rightUpperArm", 0.15, 1.05, 0.82);
      b("leftLowerArm", 0, -0.55 + p * 0.3, 0); b("rightLowerArm", 0, 0.55 - p * 0.3, 0);
      this.hud.show("👔 Xếp gọn quần áo Tết vào tủ…", (t / 5.2) * 100);
      this.setSub("Cất gọn quần áo mới mang về vào ngăn tủ cho ngay ngắn.");
    } else if (t < 5.2) {
      // Close both hinged wardrobe doors back flush
      const p = Math.min(1, (t - 3.6) / 1.3);
      if (this.doors) { this.doors.leftDoor.rotation.y = (1 - p) * 1.38; this.doors.rightDoor.rotation.y = -(1 - p) * 1.38; }
      b("leftUpperArm", 0.2, -0.95 * (1 - p), -0.75 - p * 0.45); b("rightUpperArm", 0.2, 0.95 * (1 - p), 0.75 + p * 0.45);
      this.hud.show("🚪 Đóng gọn cánh tủ…", (t / 5.2) * 100);
    } else {
      this.playDoorWoodClick(210); this.finish(); return;
    }
    vrm.update(dt);
  }

  /** Closes doors cleanly, leaves clothes stored inside, and returns control to the player. */
  finish() {
    this.isActive = false; ActivityReservationHelper.end(this.playerCtrl);
    if (this.doors) { this.doors.leftDoor.rotation.y = 0; this.doors.rightDoor.rotation.y = 0; }
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    this.setSub(""); this.hud.hide(); this.playerCtrl.standUp(-9.35, 1.8); this.onComplete?.();
  }
}
