import { advanceClearing } from "./advanceClearing.js";
import * as THREE from "three";
import { Day22HiddenTasksDialogue } from "../../domain/day22/Day22HiddenTasksDialogue.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

/**
 * Interactive 3D post-dinner table-clearing mini-game: click/tap each dish & bowl on the dining
 * table to lift and glide it to the kitchen sink, leaving the 3D table spotless.
 */
export class ClearTableActivity {
  /** Initializes raycaster, hover state, and gliding dish queue. */
  constructor() {
    this.isActive = false; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.camGoal = new THREE.Vector3(7.70, 2.38, 3.85);
    this.sinkLocal = new THREE.Vector3(2.85, 0.32, -4.15);
    this.gliding = []; this.hovered = null;
  }
  /** Starts the 3D table-clearing activity for all remaining visible dishes on the dining table. */
  start({ camera, playerCtrl, momNpc, feastItems, dialogue, hudBanner, onComplete }) {
    if (this.isActive) return;
    this.surface = feastItems?.[0]?.userData.entity?.parentEntity?.meshRoot.userData.surface;
    this.items = (feastItems || []).filter((it) => it.visible && !it.userData.cleared);
    if (!this.items.length) { onComplete?.(); return; }
    this.isActive = true; this.isFinishing = false; this.total = this.items.length; this.cleared = 0;
    this.gliding = []; this.hovered = null;
    this.camera = camera; this.playerCtrl = playerCtrl; this.momNpc = momNpc;
    this.dialogue = dialogue; this.hud = hudBanner; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d";
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    this.hud.show(i18n.pick(`🍽️ Click/chạm từng bát đĩa trên bàn để phụ Mẹ dọn ra bồn rửa (0/${this.total})`, `🍽️ Click/tap each dish & bowl to help Mom clear the table (0/${this.total})`), 0);
    this.moveFn = (e) => this.handleMove(e); this.downFn = (e) => this.handleDown(e);
    window.addEventListener("pointermove", this.moveFn); window.addEventListener("pointerdown", this.downFn);
  }
  /** Raycasts pointer against remaining uncleared 3D dishes & bowls on the dining table. */
  pickDish(e) {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    let best = null, bestD = Infinity;
    for (const it of this.items) {
      if (!it.visible || it.userData.cleared) continue;
      const hits = this.raycaster.intersectObject(it, true);
      if (hits.length > 0 && hits[0].distance < bestD) { bestD = hits[0].distance; best = it; }
    }
    return best;
  }
  /** Highlights the dish currently under the cursor. */
  handleMove(e) {
    if (!this.isActive || this.isFinishing) return;
    const hit = this.pickDish(e);
    if (this.hovered && this.hovered !== hit) this.surface.slide(this.hovered,this.hovered.position,1,1);
    this.hovered = hit;
    if (this.hovered) this.surface.slide(this.hovered,this.hovered.position,1.055,1);
  }
  /** Lifts and glides the clicked dish toward the kitchen sink, completing when all dishes are cleared. */
  handleDown(e) {
    if (!this.isActive || this.isFinishing || this.gliding.length) return;
    const hit = this.pickDish(e);
    if (!hit) return;
    tetSfx.play("dish_clink");
    this.surface.slide(hit,hit.position,1,1);
    hit.userData.cleared = true;
    if (this.hovered === hit) this.hovered = null;
    this.gliding.push({ obj: hit, t: 0, start: hit.position.clone() });
    this.cleared += 1;
    if (this.cleared >= this.total) {
      this.isFinishing = true;
      this.hud.show(i18n.pick("✨ Mâm cơm đã được dọn sạch bóng cùng Mẹ!", "✨ The dinner table is spotless!"), 100);
      setTimeout(() => this.completeWithThanks(), 700);
    } else {
      this.hud.show(i18n.pick(`🍽️ Đang phụ Mẹ dọn bát đĩa ra chậu rửa… (${this.cleared}/${this.total})`, `🍽️ Clearing dishes with Mom… (${this.cleared}/${this.total})`), (this.cleared / this.total) * 100);
    }
  }
  /** Plays Mom's heartfelt thank-you dialogue, awards +1 Firework Point, and returns control. */
  completeWithThanks() {
    this.momNpc?.setSpecialHint(false);
    if (this.momNpc) this.momNpc.currentChoreLabel = "đang nghỉ tay sau khi rửa xong bát đũa";
    this.hud.hide();
    this.dialogue.startDialogue(Day22HiddenTasksDialogue.getMomClearDoneLines(this.playerCtrl.playerName), () => {
      tetClockService.awardBonus("d22-mom-dishes", 1, "Biết phụ giúp Mẹ dọn mâm", "Helped Mom clear the dinner table");
      this.finish();
    });
  }
  /** Animates gliding dishes arcing cleanly toward the sink and frames the dining table. */
  update(dt, camera) {
    if (!this.isActive) return;
    advanceClearing(this,dt);
    camera.position.lerp(this.camGoal, Math.min(1, dt * 4.2)); camera.lookAt(7.70, 0.80, 1.75);
  }
  /** Cleans up pointer listeners and restores player control. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; this.isFinishing = false;
    window.removeEventListener("pointermove", this.moveFn); window.removeEventListener("pointerdown", this.downFn);
    if (this.playerCtrl?.nameplate) this.playerCtrl.nameplate.visible = true;
    this.playerCtrl.posture = "stand"; this.onComplete?.();
  }
}
