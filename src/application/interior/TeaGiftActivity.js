import { SOFA_HEIGHT, TABLE_HEIGHT } from "../../domain/TeaRoom.js";
import * as THREE from "three";
import { TeaGiftPropsFactory } from "../../infrastructure/interior/TeaGiftPropsFactory.js";
import { TeaPouringController } from "./TeaPouringController.js";
import { Day22TeaGiftDialogue } from "../../domain/day22/Day22TeaGiftDialogue.js";
import { tetClockService } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

/**
 * Interactive 3D Tet tea & gift ceremony: delegates teapot drag-pouring to TeaPouringController,
 * then lets the player present two specific Tet gift boxes to Grandpa & Grandma.
 */
export class TeaGiftActivity {
  /** Initializes 3D raycaster, pouring controller, and scratch vectors. */
  constructor() {
    this.isActive = false; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.pourCtrl = new TeaPouringController(); this.camPos = new THREE.Vector3(); this.giftPos = new THREE.Vector3();
  }

  /** Starts the interactive tea & two-gift ceremony at the living-room tea table. */
  start({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, hudBanner, onComplete }) {
    if (this.isActive) return;
    this.presenting=false; this.isActive = true; this.isReady = false; this.hasFinishedTea = false;
    this.givenGrandpa = false; this.givenGrandma = false; this.hoveredKey = null;
    this.pourCtrl.reset();
    this.camera = camera; this.playerCtrl = playerCtrl; this.dialogue = dialogue; this.hud = hudBanner; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;

    const rightBusy = indoorNpcs.some((n) => Math.hypot(n.group.position.x - 1.56, n.group.position.z - 0.02) < 0.78);
    playerCtrl.setPosture("sit", rightBusy ? [-1.56, 0, 0.02, SOFA_HEIGHT] : [1.56, 0, 0.02, SOFA_HEIGHT], rightBusy ? Math.PI / 2 : -Math.PI / 2, rightBusy ? [-2.02, -1.34, -1.53, 0.33] : [1.34, 2.02, -1.53, 0.33]);
    const isAtTeaSofa = (n) => {
      const p = n.isSeated ? n.group.position : n.pendingSeat ?? (n.seatOnArrive && n.taskPath.at(-1));
      return p && Math.abs(p.x) > 1.0 && Math.abs(p.x) < 2.2 && p.z > -1.75 && p.z < (n.isSeated ? .45 : -.8);
    };
    if (indoorNpcs[1] && !isAtTeaSofa(indoorNpcs[1])) indoorNpcs[1].assignTask(1.52, -1.18, -Math.PI / 2, true, [[1.12, -2.15], [1.12, -1.18]], SOFA_HEIGHT, { label: "đang uống trà cùng cả nhà", anim: "idle", prop: "none" });
    if (indoorNpcs[2] && !isAtTeaSofa(indoorNpcs[2])) indoorNpcs[2].assignTask(-1.52, -1.18, Math.PI / 2, true, [[-1.12, -2.15], [-1.12, -1.18]], SOFA_HEIGHT, { label: "đang uống trà cùng cả nhà", anim: "idle", prop: "none" });

    this.props = TeaGiftPropsFactory.build(interiorScene);
    this.hud.show(i18n.pick("🍵 Đang ngồi xuống bàn trà cùng Ông Bà…", "🍵 Sitting at the tea table with Grandpa & Grandma…"), 5);
    this.downFn = (e) => this.handlePointerDown(e); this.moveFn = (e) => this.handlePointerMove(e); this.upFn = () => this.handlePointerUp();
    window.addEventListener("pointerdown", this.downFn); window.addEventListener("pointermove", this.moveFn); window.addEventListener("pointerup", this.upFn); window.addEventListener("pointercancel", this.upFn);
  }

  /** Raycasts mouse pointer against active interactive 3D items (closest hit wins). */
  pickItem(e) {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const list = !this.hasFinishedTea ? [["teapot", this.props.teapot]] : [...(!this.givenGrandpa ? [["grandpa", this.props.grandpaGift]] : []), ...(!this.givenGrandma ? [["grandma", this.props.grandmaGift]] : [])];
    let bestKey = null, bestDist = Infinity;
    for (const [k, obj] of list) {
      const hits = this.raycaster.intersectObject(obj, true).filter((h) => !h.object.isSprite);
      if (hits.length > 0 && hits[0].distance < bestDist) { bestDist = hits[0].distance; bestKey = k; }
    }
    return bestKey;
  }

  /** Grabs the teapot or clicks a specific Tet gift box to present it. */
  handlePointerDown(e) {
    if (!this.isActive || !this.isReady || this.presenting || this.dialogue?.isOpen) return;
    const hit = this.pickItem(e), name = this.playerCtrl.playerName || "con";
    if (hit === "teapot" && !this.hasFinishedTea) { this.pourCtrl.grab(this.props); return; }
    if (hit === "grandpa" && !this.givenGrandpa) this.presentGift("grandpa", Day22TeaGiftDialogue.getGrandpaGiftLines(name), i18n.pick("🎁 Đang biếu hộp trà Shan Tuyết & áo ấm cho Ông…", "🎁 Presenting Shan Tuyet tea & warm sweater to Grandpa…"));
    else if (hit === "grandma" && !this.givenGrandma) this.presentGift("grandma", Day22TeaGiftDialogue.getGrandmaGiftLines(name), i18n.pick("🎀 Đang biếu hộp khăn lụa đào & mứt sen cho Bà…", "🎀 Presenting silk scarf & lotus jam to Grandma…"));
  }

  /** Presents one gift box and plays its corresponding dialogue before advancing. */
  presentGift(who, lines, bannerText) {
    this.presenting=true; tetSfx.play("gift_slide");
    if (who === "grandpa") { this.givenGrandpa = true; this.props.grandpaGift.userData.tag.visible = false; }
    else { this.givenGrandma = true; this.props.grandmaGift.userData.tag.visible = false; }
    this.hud.show(bannerText, this.givenGrandpa && this.givenGrandma ? 95 : 70);
    setTimeout(() => this.dialogue.startDialogue(lines, () => this.afterGiftDialogue()), 650);
  }

  /** Moves the held teapot or updates hover highlights on gift boxes. */
  handlePointerMove(e) {
    if (!this.isActive || !this.isReady || this.dialogue?.isOpen) return;
    if (this.pourCtrl.isDragging) {
      this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      this.raycaster.setFromCamera(this.mouse, this.camera); this.pourCtrl.drag(this.raycaster); return;
    }
    this.hoveredKey = this.pickItem(e);
  }

  /** Releases the teapot and advances to gift presentation once all 4 cups are full and pot is on coaster. */
  handlePointerUp() {
    const res = this.pourCtrl.release(this.props);
    if (!res) return;
    if (res.allFull && res.nearCoaster) {
      this.hasFinishedTea = true; this.presenting=true; this.props.coaster.visible = false;
      const msg = res.missCount < 3
        ? i18n.pick(`🍵 Đã đặt ấm trà ngay ngắn (Hụt ${res.missCount}/2) — mời Ông Bà thưởng trà!`, `🍵 Teapot neatly placed (${res.missCount}/2 misses) — enjoy tea with Grandparents!`)
        : i18n.pick(`🍵 Đã rót xong nhưng hụt ${res.missCount} lần (≥3 lần — chưa nhận điểm khéo tay)`, `🍵 Finished pouring with ${res.missCount} misses (≥3 — no skillful bonus)`);
      this.hud.show(msg, 45);
      setTimeout(() => this.dialogue.startDialogue(Day22TeaGiftDialogue.getTeaIntroLines(this.playerCtrl.playerName), () => {
        this.presenting=false;
        this.props.grandpaGift.userData.tag.visible = true; this.props.grandmaGift.userData.tag.visible = true;
        this.hud.show(i18n.pick("🎁 Click chọn đúng từng hộp quà trên bàn để biếu Ông và Bà (0/2)", "🎁 Click each gift box on the table to present to Grandpa & Grandma (0/2)"), 50);
      }), 450);
    } else if (res.justMissed === "coaster") {
      this.hud.show(i18n.pick(`⚠️ Đặt hụt đế ấm! (Lỗi: ${res.missCount}/2) — Kéo ấm về đúng vòng vàng giữa khay rồi thả`, `⚠️ Missed the coaster! (Misses: ${res.missCount}/2) — Drop teapot on the gold center ring`), 40);
    } else if (res.justMissed === "pour") {
      this.hud.show(i18n.pick(`⚠️ Rót hụt ra ngoài chén! (Lỗi: ${res.missCount}/2) — Di vòi ấm sát vào chén trống (${res.filledCount}/4)`, `⚠️ Poured off-cup! (Misses: ${res.missCount}/2) — Hover spout closely over empty cups (${res.filledCount}/4)`), 10 + res.filledCount * 7);
    } else {
      this.hud.show(res.allFull ? i18n.pick("✨ Đã rót đầy 4 chén! Giữ ấm trà đặt về vòng vàng giữa khay rồi thả chuột", "✨ All 4 cups full! Drag the teapot back to the gold center coaster") : i18n.pick(`🍵 Giữ chuột vào Ấm Trà và di lại gần từng chén trống (${res.filledCount}/4)`, `🍵 Hold & drag the teapot over empty cups (${res.filledCount}/4)`), res.allFull ? 40 : 10 + res.filledCount * 7);
    }
  }

  /** Prompts for the remaining gift box or plays Grandpa's final incense reminder once BOTH gifts are given. */
  afterGiftDialogue() {
    this.presenting=this.givenGrandpa && this.givenGrandma;
    if (this.givenGrandpa && this.givenGrandma) { this.dialogue.startDialogue(Day22TeaGiftDialogue.getClosingIncenseReminder(this.playerCtrl.playerName), () => this.finish()); return; }
    this.hud.show(!this.givenGrandpa ? i18n.pick("🎁 Click vào Hộp Quà Ông (hộp gỗ) để biếu Ông (1/2)", "🎁 Click Grandpa's Gift Box (wood) to present it (1/2)") : i18n.pick("🎀 Click vào Hộp Quà Bà (hộp đỏ) để biếu Bà (1/2)", "🎀 Click Grandma's Gift Box (crimson) to present it (1/2)"), 75);
  }

  /** Updates tea pouring, gift box glide, and close-up tabletop camera framing. */
  update(dt, camera) {
    if (!this.isActive) return;
    const p = this.props;
    if (!this.isReady && this.playerCtrl.posture === "sit") { this.isReady = true; this.hud.show(i18n.pick("🍵 Nhấn GIỮ chuột vào Ấm Trà rồi di qua từng chén để rót (0/4)", "🍵 HOLD & drag the teapot over each cup to pour hot tea (0/4)"), 10); }
    this.pourCtrl.update(dt, p, this.hasFinishedTea, this.hud);
    for (const [box,key,given,side] of [[p.grandpaGift,"grandpa",this.givenGrandpa,-1],[p.grandmaGift,"grandma",this.givenGrandma,1]]) {
      const scale = !given && this.hoveredKey===key ? 1.055 : 1;
      this.giftPos.set(side*(given ? .676 : .30),box.position.y,-.154);
      if (box.scale.x !== scale || box.position.distanceToSquared(this.giftPos) > 1e-9) {
        p.surface.slide(box,this.giftPos,scale,1-Math.exp(-dt*6));
      }
    }
    this.camPos.set(this.hasFinishedTea ? 0.08 : 0.04, this.hasFinishedTea ? 1.92 : 1.56, this.hasFinishedTea ? 1.72 : 0.88);
    camera.position.lerp(this.camPos, Math.min(1, dt * 3.5));
    camera.lookAt(0.0, this.hasFinishedTea ? 0.78 : 0.70, this.hasFinishedTea ? -0.58 : -0.67);
  }

  /** Cleans up pointer listeners, stands up smoothly, and completes the quest. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; window.removeEventListener("pointerdown", this.downFn); window.removeEventListener("pointermove", this.moveFn); window.removeEventListener("pointerup", this.upFn); window.removeEventListener("pointercancel", this.upFn);
    if (this.playerCtrl?.nameplate) this.playerCtrl.nameplate.visible = true;
    for (const cup of this.props.cups) for (const puff of cup.steams) puff.visible=false;
    this.hud.hide(); this.playerCtrl.standUp();
    if (this.pourCtrl.missCount < 3) tetClockService.awardBonus("d22-tea-gift", 1, "Hiếu thảo & khéo tay", "Thoughtful tea & gifts");
    tetClockService.advanceTo(20 * 60 + 55);
    this.onComplete?.();
  }
}
