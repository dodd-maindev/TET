import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const smooth = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };

/**
 * Embodied Day 23 courtyard ritual: walk on foot to the joss-paper brazier, place the
 * Kitchen Gods Mu Ao Hia bundle inside, light warm flickering fire & embers, then send carp off.
 */
export class JossPaperBurnActivity {
  /** Initializes brazier ritual timers and clear 3/4 camera viewpoints. */
  constructor() {
    this.isActive = false; this.phase = "idle"; this.t = 0; this.wps = []; this.wpIdx = 0;
    this.camGoal = new THREE.Vector3(1.95, 1.85, -7.25); this.lookGoal = new THREE.Vector3(3.65, 0.65, -5.25);
  }

  /** Walks player smoothly on foot to stand facing the joss brazier before burning robes. */
  start({ camera, playerCtrl, jossBurner, hudBanner, onComplete }) {
    if (this.isActive || !jossBurner || !playerCtrl?.vrm) return;
    const p = playerCtrl.vrm.scene.position;
    this.wps = p.z > -5.35 && Math.abs(p.x - 3.65) < 0.75 ? [[2.65, -5.25], [3.65, -6.12]] : [[3.65, -6.12]];
    Object.assign(this, { isActive: true, phase: "walk", t: 0, wpIdx: 0, litPlayed: false, camera, playerCtrl, burner: jossBurner, hud: hudBanner, onComplete });
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.velocity?.set?.(0, 0, 0); playerCtrl.posture = "busy_3d"; playerCtrl.cameraLockedByActivity = true;
    this.burner.guideRing.visible = false;
    this.hud?.show(i18n.pick("🔥 Đang mang bộ Mũ Áo Hia ra chậu hóa vàng ngoài sân…", "🔥 Carrying the ceremonial paper robes to the courtyard brazier…"), 10);
  }

  /** Drives on-foot walk, placing paper robes, animated flickering flame & ash embers, and cleanup. */
  update(dt, camera) {
    if (!this.isActive) return;
    const vrm = this.playerCtrl.vrm, pos = vrm.scene.position;
    camera.position.lerp(this.camGoal, Math.min(1, dt * 3.5)); camera.lookAt(this.lookGoal);
    if (this.phase === "walk") {
      const [tx, tz] = this.wps[this.wpIdx], dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz);
      if (d > 0.10) {
        const s = Math.min(d, 2.0 * dt); pos.x += (dx / d) * s; pos.z += (dz / d) * s;
        this.playerCtrl.turnToward(new THREE.Vector3(dx, 0, dz), 9, dt); this.playerCtrl.animState?.update(dt, 1.4, false);
        vrm.update(dt); return;
      }
      if (this.wpIdx < this.wps.length - 1) { this.wpIdx += 1; vrm.update(dt); return; }
      pos.set(3.65, 0.10, -6.12); vrm.scene.rotation.set(0, 0, 0);
      this.playerCtrl.animState?.playClip("Idle", false, 1.0); this.phase = "place"; this.t = 0; vrm.update(dt); return;
    }
    this.t += dt;
    const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    if (this.phase === "place") {
      const w = Math.sin(Math.min(1, this.t / 1.4) * Math.PI);
      b("spine", 0.34 * w, 0, 0); b("leftUpperArm", 0.2, -0.88 * w, -0.95); b("rightUpperArm", 0.2, 0.88 * w, 0.95);
      if (this.t >= 0.7) this.burner.paperPile.visible = true;
      this.hud?.show(i18n.pick("🙏 Đặt bộ Mũ Áo Hia vào chậu hóa vàng…", "🙏 Placing the paper robes into the brazier…"), 25 + Math.min(20, (this.t / 1.4) * 20));
      if (this.t >= 1.4) { this.phase = "burn"; this.t = 0; }
    } else if (this.phase === "burn") {
      if (!this.litPlayed) { this.litPlayed = true; tetSfx.play("incense_light"); this.burner.flamesGroup.visible = true; }
      const u = Math.min(1, this.t / 4.4), pulse = Math.sin(u * Math.PI), flick = 0.86 + Math.sin(this.t * 19) * 0.16;
      b("spine", 0.12 * (1 - u), 0, 0); b("leftUpperArm", 0.15, -0.35 * (1 - u), -1.1); b("rightUpperArm", 0.15, 0.35 * (1 - u), 1.1);
      this.burner.flamesGroup.scale.set(0.75 + 0.55 * pulse, (0.6 + 0.85 * pulse) * flick, 0.75 + 0.55 * pulse);
      this.burner.flamesGroup.rotation.y += dt * 3.2;
      this.burner.paperPile.scale.setScalar(Math.max(0.18, 1 - u * 0.82));
      this.burner.fireLight.intensity = 3.8 * pulse * flick;
      this.burner.embers.forEach((em, idx) => {
        const et = (this.t * 0.9 + idx * 0.14) % 1;
        em.visible = u < 0.92; em.position.set(Math.cos(idx * 1.4 + this.t * 2) * (0.08 + et * 0.14), 0.16 + et * 0.85, Math.sin(idx * 1.4 + this.t * 2) * (0.08 + et * 0.14));
        em.material.opacity = (1 - et) * 0.85 * pulse; em.rotation.z += dt * 2.5;
      });
      this.hud?.show(i18n.pick("🔥 Hóa vàng tiễn Ông Công Ông Táo lên chầu Trời…", "🔥 Burning paper offerings for the Kitchen Gods' ascent…"), 45 + u * 55);
      if (this.t >= 4.4) this.finish();
    }
    vrm.update(dt);
  }

  /** Cleans up flames, resets light intensity to 0, unlocks controls & enables Carp Release. */
  finish() {
    if (!this.isActive) return; this.isActive = false; this.phase = "idle";
    this.burner.flamesGroup.visible = false; this.burner.paperPile.visible = false; this.burner.paperPile.scale.setScalar(1);
    this.burner.embers.forEach((em) => { em.visible = false; }); this.burner.fireLight.intensity = 0;
    day23State.jossPaperBurned = true; day23State.emit(); tetClockService.advanceTo(10 * 60 + 55);
    this.playerCtrl.standUp(); this.playerCtrl.cameraLockedByActivity = false;
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    this.hud?.show(i18n.pick("✨ Hóa vàng xong rồi! Vào Ban Thờ bưng chậu cá chép đỏ mang ra Bến Sông thả nhé.", "✨ Offerings burned! Fetch the brass carp basin from the Altar to release at the River Dock."), 100);
    setTimeout(() => { if (!this.isActive) this.hud?.hide(); }, 3400);
    this.onComplete?.();
  }
}
