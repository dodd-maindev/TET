import * as THREE from "three";
import { TeaGiftPropsFactory } from "../../infrastructure/interior/TeaGiftPropsFactory.js";
import { Day22TeaGiftDialogue } from "../../domain/day22/Day22TeaGiftDialogue.js";

/**
 * Interactive 3D Tet tea & gift ceremony: hold & drag the teapot over each cup to pour tea,
 * return the teapot to its center coaster, then click each specific gift box for Grandpa & Grandma.
 */
export class TeaGiftActivity {
  /** Initializes 3D raycaster, tabletop drag plane, and ceremony state. */
  constructor() {
    this.isActive = false; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.86);
  }

  /** Starts the interactive drag-to-pour tea & two-gift ceremony at the living-room tea table. */
  start({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, hudBanner, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.isReady = false; this.hasFinishedTea = false; this.isDraggingPot = false;
    this.givenGrandpa = false; this.givenGrandma = false; this.hoveredKey = null;
    this.dragTarget = new THREE.Vector3(0.0, 0.70, -0.68);
    this.camera = camera; this.playerCtrl = playerCtrl; this.dialogue = dialogue; this.hud = hudBanner; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;

    const rightBusy = indoorNpcs.some((n) => Math.hypot(n.group.position.x - 1.56, n.group.position.z - 0.02) < 0.78);
    if (rightBusy) playerCtrl.setPosture("sit", [-1.56, 0, 0.02], Math.PI / 2, [-2.02, -1.34, -1.53, 0.33]);
    else playerCtrl.setPosture("sit", [1.56, 0, 0.02], -Math.PI / 2, [1.34, 2.02, -1.53, 0.33]);
    indoorNpcs[1]?.assignTask(1.52, -1.18, -Math.PI / 2, true, [[1.12, -2.15], [1.12, -1.18]], 0.56, { label: "đang uống trà cùng cả nhà", anim: "idle", prop: "none" });
    indoorNpcs[2]?.assignTask(-1.52, -1.18, Math.PI / 2, true, [[-1.12, -2.15], [-1.12, -1.18]], 0.56, { label: "đang uống trà cùng cả nhà", anim: "idle", prop: "none" });

    this.props = TeaGiftPropsFactory.build(interiorScene);
    this.hud.show("🍵 Đang ngồi xuống bàn trà cùng Ông Bà…", 5);
    this.downFn = (e) => this.handlePointerDown(e); this.moveFn = (e) => this.handlePointerMove(e); this.upFn = () => this.handlePointerUp();
    window.addEventListener("mousedown", this.downFn); window.addEventListener("mousemove", this.moveFn); window.addEventListener("mouseup", this.upFn);
  }

  /** Raycasts mouse pointer against active interactive 3D items (teapot or gift boxes). */
  pickItem(e) {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const list = !this.hasFinishedTea ? [["teapot", this.props.teapot]] : [
      ...(!this.givenGrandpa ? [["grandpa", this.props.grandpaGift]] : []),
      ...(!this.givenGrandma ? [["grandma", this.props.grandmaGift]] : []),
    ];
    for (const [k, obj] of list) if (this.raycaster.intersectObject(obj, true).length > 0) return k;
    return null;
  }

  /** Grabs the 3D teapot for drag-pouring or clicks a specific Tet gift box to present it. */
  handlePointerDown(e) {
    if (!this.isActive || !this.isReady || this.dialogue?.isOpen) return;
    const hit = this.pickItem(e), name = this.playerCtrl.playerName || "con";
    if (hit === "teapot" && !this.hasFinishedTea) {
      this.isDraggingPot = true; this.props.teaTag.visible = false;
      this.props.cups.forEach((c) => { if (c.fill < 1) c.ring.visible = true; });
      return;
    }
    if (hit === "grandpa" && !this.givenGrandpa) {
      this.givenGrandpa = true; this.props.grandpaGift.userData.tag.visible = false;
      this.hud.show("🎁 Đang biếu hộp trà Shan Tuyết & áo ấm cho Ông…", this.givenGrandma ? 95 : 70);
      setTimeout(() => this.dialogue.startDialogue(Day22TeaGiftDialogue.getGrandpaGiftLines(name), () => this.afterGiftDialogue()), 650);
    } else if (hit === "grandma" && !this.givenGrandma) {
      this.givenGrandma = true; this.props.grandmaGift.userData.tag.visible = false;
      this.hud.show("🎀 Đang biếu hộp khăn lụa đào & mứt sen cho Bà…", this.givenGrandpa ? 95 : 70);
      setTimeout(() => this.dialogue.startDialogue(Day22TeaGiftDialogue.getGrandmaGiftLines(name), () => this.afterGiftDialogue()), 650);
    }
  }

  /** Moves the held 3D teapot across the tabletop plane or updates hover highlights. */
  handlePointerMove(e) {
    if (!this.isActive || !this.isReady || this.dialogue?.isOpen) return;
    if (this.isDraggingPot) {
      this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const pt = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.dragPlane, pt)) {
        this.dragTarget.set(Math.max(-0.55, Math.min(0.55, pt.x)), 0.86, Math.max(-1.05, Math.min(-0.28, pt.z)));
      }
      return;
    }
    this.hoveredKey = this.pickItem(e);
  }

  /** Releases the teapot; completes tea pouring ONLY when all 4 cups are full AND pot is returned to center coaster. */
  handlePointerUp() {
    if (!this.isDraggingPot) return;
    this.isDraggingPot = false; this.props.pourStream.visible = false;
    const allFull = this.props.cups.every((c) => c.fill >= 1);
    const nearCoaster = Math.hypot(this.props.teapot.position.x, this.props.teapot.position.z + 0.68) < 0.26;
    if (allFull && nearCoaster) {
      this.hasFinishedTea = true; this.props.coaster.visible = false;
      this.hud.show("🍵 Đã đặt ấm trà ngay ngắn — cùng mời Ông Bà thưởng trà!", 45);
      setTimeout(() => this.dialogue.startDialogue(Day22TeaGiftDialogue.getTeaIntroLines(this.playerCtrl.playerName), () => {
        this.props.grandpaGift.userData.tag.visible = true; this.props.grandmaGift.userData.tag.visible = true;
        this.hud.show("🎁 Click chọn đúng từng hộp quà trên bàn để biếu Ông và Bà (0/2)", 50);
      }), 450);
    } else if (allFull) {
      this.hud.show("✨ Đã rót đầy 4 chén! Giữ ấm trà đặt về vòng vàng giữa bàn rồi thả chuột", 40);
    } else {
      const done = this.props.cups.filter((c) => c.fill >= 1).length;
      this.hud.show(`🍵 Giữ chuột vào Ấm Trà và di qua các chén còn trống (${done}/4)`, 10 + done * 7);
    }
  }

  /** Prompts for the remaining gift box or plays Grandpa's final incense reminder once BOTH gifts are given. */
  afterGiftDialogue() {
    if (this.givenGrandpa && this.givenGrandma) {
      this.dialogue.startDialogue(Day22TeaGiftDialogue.getClosingIncenseReminder(this.playerCtrl.playerName), () => this.finish()); return;
    }
    this.hud.show(!this.givenGrandpa ? "🎁 Click vào Hộp Quà Ông (hộp gỗ) để biếu Ông (1/2)" : "🎀 Click vào Hộp Quà Bà (hộp đỏ) để biếu Bà (1/2)", 75);
  }

  /** Updates drag movement, spout-over-cup pouring stream, rising tea liquid, gift glide, and camera. */
  update(dt, camera) {
    if (!this.isActive) return;
    const p = this.props;
    if (!this.isReady && this.playerCtrl.posture === "sit") { this.isReady = true; this.hud.show("🍵 Nhấn GIỮ chuột vào Ấm Trà rồi di qua từng chén để rót (0/4)", 10); }
    let pouring = false;
    if (this.isDraggingPot) {
      p.teapot.position.lerp(this.dragTarget, Math.min(1, dt * 16));
      const spoutX = p.teapot.position.x - 0.11, spoutZ = p.teapot.position.z;
      const cup = p.cups.find((c) => c.fill < 1 && Math.hypot(spoutX - c.x, spoutZ - c.z) < 0.21);
      if (cup) {
        pouring = true; cup.fill = Math.min(1, cup.fill + dt * 1.15);
        cup.liq.visible = true; cup.liq.scale.y = Math.max(0.05, cup.fill); cup.liq.position.y = 0.624 + cup.fill * 0.022;
        if (cup.fill >= 1) {
          cup.ring.visible = false;
          const cnt = p.cups.filter((c) => c.fill >= 1).length;
          this.hud.show(cnt >= 4 ? "✨ Đã rót đầy 4 chén! Kéo ấm đặt về vòng vàng giữa bàn rồi thả chuột" : `🍵 Đang rót trà nóng… (${cnt}/4 chén)`, 10 + cnt * 8);
        }
      }
      const allFull = p.cups.every((c) => c.fill >= 1);
      p.coasterMat.opacity = allFull ? 0.65 + Math.sin(performance.now() * 0.008) * 0.3 : 0.22;
    } else {
      const restY = this.hasFinishedTea ? 0.70 : 0.70;
      p.teapot.position.lerp(new THREE.Vector3(this.hasFinishedTea ? 0.0 : p.teapot.position.x, restY, this.hasFinishedTea ? -0.68 : p.teapot.position.z), Math.min(1, dt * 10));
    }
    p.pourStream.visible = pouring;
    p.teapot.rotation.z += ((pouring ? 0.56 : 0) - p.teapot.rotation.z) * Math.min(1, dt * 12);
    p.grandpaGift.scale.setScalar(this.hoveredKey === "grandpa" ? 1.10 : 1.0);
    p.grandmaGift.scale.setScalar(this.hoveredKey === "grandma" ? 1.10 : 1.0);
    if (this.givenGrandpa) p.grandpaGift.position.lerp(new THREE.Vector3(-0.56, 0.70, -0.34), Math.min(1, dt * 3.4));
    if (this.givenGrandma) p.grandmaGift.position.lerp(new THREE.Vector3(0.56, 0.70, -0.34), Math.min(1, dt * 3.4));
    camera.position.lerp(new THREE.Vector3(0.10, 2.08, 2.25), Math.min(1, dt * 3.5)); camera.lookAt(0.0, 0.88, -0.72);
  }

  /** Cleans up pointer listeners, stands up smoothly, and completes the quest. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; window.removeEventListener("mousedown", this.downFn); window.removeEventListener("mousemove", this.moveFn); window.removeEventListener("mouseup", this.upFn);
    if (this.playerCtrl?.nameplate) this.playerCtrl.nameplate.visible = true;
    this.hud.hide(); this.playerCtrl.standUp(); this.onComplete?.();
  }
}
