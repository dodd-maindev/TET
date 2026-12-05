import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { OngDoRiddleCatalog } from "../../domain/day23/OngDoRiddleCatalog.js";
import { CalligraphyPlaqueFactory } from "../../infrastructure/day23/CalligraphyPlaqueFactory.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Conducts Ong Do's 3-riddle Vietnamese Tet quiz, embodied red Hoanh Phi calligraphy
 * brushing cutscene, and gifting of the finished plaque to hang in the player's home.
 */
export class OngDoCalligraphyActivity {
  /** Initializes active state, stepped stroke milestones, and camera vectors. */
  constructor() { this.isActive = false; this.t = 0; this.stepIdx = 0; this.plaque = null; this.camGoal = new THREE.Vector3(49.35, 1.98, 2.28); }

  /** Starts the 3-riddle Tet dialogue challenge before unlocking the red Hoanh Phi. */
  startQuiz({ scene, camera, playerCtrl, ongDoNpc, dialogue, hudBanner }) {
    if (this.isActive || !ongDoNpc) return;
    Object.assign(this, { scene, camera, playerCtrl, ongDoNpc, dialogue, hud: hudBanner, chosenWord: null });
    const name = playerCtrl?.playerName || "con", riddles = OngDoRiddleCatalog.getRiddles(name);
    playerCtrl?.animState?.triggerBow(); ongDoNpc.setTalking(true);
    const askRiddle = (idx) => {
      if (idx >= riddles.length) {
        dialogue.startDialogue(OngDoRiddleCatalog.getWordChoiceLine(name, (w) => { this.chosenWord = w; }), () => {
          if (this.chosenWord) this.beginBrushing(this.chosenWord); else ongDoNpc.setTalking(false);
        });
        return;
      }
      const r = riddles[idx];
      let passed = false;
      dialogue.startDialogue([{
        speaker: "Ông Đồ", text: r.text, enText: r.enText,
        choices: r.options.map((opt) => ({
          label: opt.vi, enLabel: opt.en, replySpeaker: "Ông Đồ",
          replyText: opt.ok ? `Chuẩn xác! (${idx + 1}/3)` : r.hintVi,
          enReplyText: opt.ok ? `Spot on! (${idx + 1}/3)` : r.hintEn,
          onSelect: () => { passed = opt.ok; tetSfx.play(opt.ok ? "ui_choice" : "ui_click"); },
        })),
      }], () => askRiddle(passed ? idx + 1 : idx));
    };
    askRiddle(0);
  }

  /** Transitions to a close-up of Ong Do brushing golden letters onto the crimson Hoanh Phi. */
  beginBrushing(word) {
    this.isActive = true; this.t = 0; this.stepIdx = 0; this.word = word;
    this.ongDoNpc.setTalking(false); this.ongDoNpc.state = "busy"; this.ongDoNpc.currentChoreAnim = "write";
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = false;
    this.playerCtrl.velocity.set(0, 0, 0); this.playerCtrl.posture = "busy_3d"; this.playerCtrl.cameraLockedByActivity = true;
    this.plaque = CalligraphyPlaqueFactory.createDeskPlaque(word, 0.04);
    this.plaque.position.set(50.14, 0.725, 1.02); this.plaque.rotation.x = -Math.PI / 2;
    this.scene.add(this.plaque);
    this.hud?.show(i18n.pick(`🖌️ Ông Đồ đang chấm son thảo chữ ${word} lên Hoành Phi đỏ…`, `🖌️ Calligrapher brushing '${word}' onto your crimson plaque…`), 10);
  }

  /** Animates brush strokes across the Hoanh Phi plaque with synthesized brush SFX. */
  update(dt, camera) {
    if (!this.isActive) return;
    this.t += dt; this.ongDoNpc.elapsed += dt; this.ongDoNpc.animateLimbs(false);
    const arm = this.ongDoNpc.limbs?.rightArm;
    if (arm) arm.rotation.set(-0.92 + Math.sin(this.t * 5.2) * 0.14, Math.cos(this.t * 3.8) * 0.24, 0.12);
    const stage = Math.min(4, Math.floor(this.t / 0.85));
    if (stage > this.stepIdx && this.plaque?.userData?.faceMat) {
      this.stepIdx = stage; tetSfx.play("brush_stroke");
      this.plaque.userData.faceMat.map = CalligraphyPlaqueFactory.createPlaqueTexture(this.word, stage / 4);
      this.plaque.userData.faceMat.needsUpdate = true;
    }
    this.hud?.show(i18n.pick(`🖌️ Đang viết Hoành Phi "${this.word}" tặng mang về treo nhà…`, `🖌️ Brushing "${this.word}" Hoanh Phi plaque for your home…`), Math.min(98, (this.t / 4.2) * 100));
    camera.position.lerp(this.camGoal, Math.min(1, dt * 4)); camera.lookAt(50.15, 0.78, 0.90);
    if (this.t >= 4.2) this.finish();
  }

  /** Gifts the finished red Hoanh Phi to hang in the Living Room and awards quest bonus. */
  finish() {
    this.isActive = false;
    if (this.plaque) { this.scene.remove(this.plaque); this.plaque = null; }
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    this.hud?.hide(); day23State.calligraphyWord = this.word;
    this.ongDoNpc.setSpecialHint(false); this.ongDoNpc.setTalking(true);
    tetSfx.play("quest_done");
    tetClockService.awardBonus("d23-calligraphy", 1, "Giải đố xin Hoành Phi Ông Đồ", "Earned Ong Do's Red Hoanh Phi");
    this.dialogue.startDialogue([{
      speaker: "Ông Đồ",
      text: `Xong rồi! Tấm Hoành Phi đỏ chữ "${this.word}" nét son rực rỡ đây — cháu mang về treo trang trọng ở gian giữa phòng khách đón Tết nhé!`,
      enText: `Finished! Here is your crimson-and-gold "${this.word}" Hoanh Phi plaque—carry it home to hang proudly in your living room!`,
    }], () => {
      this.ongDoNpc.setTalking(false); this.playerCtrl.standUp();
      this.playerCtrl.cameraLockedByActivity = false;
      this.playerCtrl.cameraRig.allowPointerLock = true; this.playerCtrl.cameraRig.requestLock();
    });
  }
}
