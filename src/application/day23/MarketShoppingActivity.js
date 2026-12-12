import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { MarketTextureFactory } from "../../infrastructure/day23/MarketTextureFactory.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const STALL_CFG = {
  carp: { flag: "hasCarp", price: 40000, pl: [-59.55, 0.08, 3.65, 2.45], cam: [-57.45, 2.18, 4.65], look: [-58.5, 1.02, 2.30], prompt: ["🐟 Chọn đúng chậu 3 chú cá chép đỏ khỏe (40.000đ)!", "🐟 Pick the basin with 3 lively red carp (40k VND)!"], wrong: ["⚠️ Chú ý chọn đúng chậu có ĐỦ 3 chú cá chép đỏ khỏe mạnh nhé!", "⚠️ Pick the basin with ALL 3 vibrant red carp!"], ok: ["💵 Gửi Cô Tư 40.000đ — Cô lựa cho 3 con cá chép đỏ khỏe đặt vào làn!", "💵 Paid 40k VND — Aunt Tu packs 3 lively red carp in your basket!"] },
  crowns: { flag: "hasCrowns", price: 50000, pl: [-54.75, 0.08, 12.55, 0.68], cam: [-52.55, 2.18, 11.55], look: [-53.7, 1.04, 13.90], prompt: ["👑 Chọn bộ Mũ Áo Hia Táo Quân: 2 Ông cánh chuồn + 1 Bà (50.000đ)!", "👑 Pick 3 sets: 2 winged Lords + 1 wingless Lady (50k VND)!"], wrong: ["⚠️ Sai bộ rồi! Táo Quân gồm 2 Ông (cánh chuồn) và 1 Bà (không cánh).", "⚠️ Wrong set! 2 winged Lord crowns + 1 wingless Lady crown."], ok: ["💵 Gửi Bác Năm 50.000đ — Bác gói gọn bộ Mũ Áo Hia bỏ vào làn!", "💵 Paid 50k VND — Uncle Nam places the 3-set robes & crowns in your basket!"] },
  flowers: { flag: "hasFlowers", price: 60000, pl: [-54.15, 0.08, 3.65, 2.45], cam: [-52.05, 2.18, 4.65], look: [-53.1, 1.02, 2.30], prompt: ["🌼 Chọn mẹt hoa cúc đại đóa vàng tươi nhất (60.000đ)!", "🌼 Pick the freshest golden chrysanthemums (60k VND)!"], wrong: ["⚠️ Mẹt hoa đó hơi héo rồi, chọn mẹt hoa cúc vàng tươi rực rỡ nhất nhé!", "⚠️ Pick the freshest lush golden chrysanthemums!"], ok: ["💵 Gửi Chị Hoa 60.000đ — Chị bó gọn hoa cúc đại đóa đặt vào làn!", "💵 Paid 60k VND — Ms. Hoa packs fresh golden chrysanthemums!"] },
};

/**
 * Interactive 3D Market stall inspection: visible player beside stall, pointing toward hovered
 * item, and 1.1s 3D offering parcel glide right into the player's cradled market basket.
 */
export class MarketShoppingActivity {
  /** Initializes raycaster, hover state, and parcel hand-off animation state. */
  constructor() { this.isActive = false; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2(); this.camGoal = new THREE.Vector3(); this.lookGoal = new THREE.Vector3(); }

  /** Positions player visibly beside stall in 3/4 view and starts 3D item inspection. */
  start({ stallType, options, camera, playerCtrl, hudBanner, questManager, onComplete }) {
    if (this.isActive || !STALL_CFG[stallType]) return;
    Object.assign(this, { isActive: true, cfg: STALL_CFG[stallType], options, hovered: null, handoffT: -1, camera, playerCtrl, hud: hudBanner, questManager, onComplete });
    this.camGoal.set(...this.cfg.cam); this.lookGoal.set(...this.cfg.look);
    if (document.pointerLockElement) document.exitPointerLock?.();
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.cameraLockedByActivity = true;
    const [px, py, pz, pyaw] = this.cfg.pl; playerCtrl.vrm.scene.position.set(px, py, pz); playerCtrl.vrm.scene.rotation.set(0, pyaw, 0);
    playerCtrl.animState?.playClip("Idle", false, 1.0); playerCtrl.animState?.mixer.update(0.2);
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    this.parcel = stallType === "carp" ? new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, roughness: 0.2 })) : stallType === "crowns" ? new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.20), new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getBrocadeTexture("#b91c1c"), roughness: 0.45 })) : new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 1), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }));
    this.parcel.visible = false; playerCtrl.scene.add(this.parcel); this.hud.show(i18n.pick(...this.cfg.prompt), 20);
    this.moveFn = (e) => this.handleMove(e); this.downFn = (e) => this.handleDown(e);
    window.addEventListener("pointermove", this.moveFn); window.addEventListener("pointerdown", this.downFn);
  }

  /** Finds whichever 3D stall tray or basin is under the pointer. */
  pickOption(e) {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    let best = null, bestD = Infinity;
    for (const opt of this.options) { const h = this.raycaster.intersectObject(opt, true); if (h.length > 0 && h[0].distance < bestD) { bestD = h[0].distance; best = opt; } }
    return best;
  }

  /** Scales hovered option and gently gestures player's arm & head toward selection. */
  handleMove(e) {
    if (!this.isActive || this.handoffT >= 0) return;
    const hit = this.pickOption(e); if (this.hovered && this.hovered !== hit) this.hovered.scale.setScalar(1);
    this.hovered = hit;
    this.playerCtrl.vrm.humanoid?.getNormalizedBoneNode("rightUpperArm")?.rotation.set(hit ? 0.22 : 0, hit ? 0.65 : 0, hit ? 0.85 : 0);
    if (hit) hit.scale.setScalar(1.08);
  }

  /** Evaluates choice and plays 1.1s 3D parcel hand-off into player's handheld market basket. */
  handleDown(e) {
    if (!this.isActive || this.handoffT >= 0) return;
    const hit = this.pickOption(e); if (!hit) return;
    if (!hit.userData.isCorrect) { day23State.marketMistakes += 1; tetSfx.play("market_wrong"); this.hud.show(i18n.pick(...this.cfg.wrong), 15); return; }
    day23State[this.cfg.flag] = true; day23State.marketCash = Math.max(0, (day23State.marketCash || 0) - (this.cfg.price || 0)); tetSfx.play("market_pick");
    const remK = Math.round(day23State.marketCash / 1000);
    this.hud.show(`${i18n.pick(...this.cfg.ok)} (${i18n.pick(`còn ${remK}k`, `${remK}k left`)})`, 100);
    this.parcelStart = hit.getWorldPosition(new THREE.Vector3()); this.parcelStart.y += 0.14;
    const yaw = this.cfg.pl[3];
    this.parcelEnd = this.playerCtrl.vrm.scene.position.clone().add(new THREE.Vector3(Math.cos(yaw) * 0.28 + Math.sin(yaw) * 0.14, 0.78, -Math.sin(yaw) * 0.28 + Math.cos(yaw) * 0.14));
    this.parcel.visible = true; this.handoffT = 0;
    if (day23State.hasCarp && day23State.hasCrowns && day23State.hasFlowers) {
      this.questManager?.completeQuest("market-with-mom");
      tetClockService.advanceTo(9 * 60 + 15, { targetMin: 12 * 60, viLabel: "Thả cá Ông Táo", enLabel: "Release Carp" });
      if (day23State.marketMistakes === 0) tetClockService.awardBonus("d23-market-sharp", 1, "Đôi mắt tinh tường chợ Tết", "Sharp eye at Tet Market");
    }
  }

  /** Updates 3/4 stall framing, VRM arm cradling & parcel glide into the market basket. */
  update(dt, camera) {
    if (!this.isActive) return;
    camera.position.lerp(this.camGoal, Math.min(1, dt * 4.5)); camera.lookAt(this.lookGoal);
    if (this.handoffT >= 0) {
      this.handoffT = Math.min(1, this.handoffT + dt / 1.1);
      this.parcel.position.lerpVectors(this.parcelStart, this.parcelEnd, this.handoffT);
      this.parcel.position.y += Math.sin(this.handoffT * Math.PI) * 0.16;
      const b = (n, x, y, z) => this.playerCtrl.vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
      b("rightUpperArm", 0.25, 0.75, 0.92); b("rightLowerArm", 0, 0.95, 0);
      if (this.handoffT >= 1) this.finish();
    }
    this.playerCtrl.vrm.update(dt);
  }

  /** Cleans parcel mesh, restores Idle, pointer lock, and movement. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; this.options.forEach((o) => o.scale.setScalar(1));
    if (this.parcel) this.playerCtrl.scene.remove(this.parcel);
    window.removeEventListener("pointermove", this.moveFn); window.removeEventListener("pointerdown", this.downFn);
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    this.hud.hide(); this.playerCtrl.standUp(); this.playerCtrl.cameraLockedByActivity = false;
    this.playerCtrl.cameraRig.allowPointerLock = true; this.playerCtrl.cameraRig.requestLock(); this.onComplete?.();
  }
}
