import * as THREE from "three";
import { NameplateSpriteFactory } from "../../infrastructure/NameplateSpriteFactory.js";
import { Day22TeaGiftDialogue } from "../../domain/Day22TeaGiftDialogue.js";

/**
 * Interactive 3D Tet tea & gift ceremony: click the 3D teapot to pour, then click either specific gift box to present it to Grandpa or Grandma.
 */
export class TeaGiftActivity {
  /** Initializes 3D raycasting and individual gift-delivery flags. */
  constructor() {
    this.isActive = false; this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
  }

  /** Starts the interactive 3D tea & two-gift ceremony at the living-room tea table. */
  start({ interiorScene, camera, playerCtrl, indoorNpcs, dialogue, hudBanner, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.isReady = false; this.hasPouredTea = false; this.pourTimer = 0;
    this.givenGrandpa = false; this.givenGrandma = false; this.hoveredKey = null;
    this.camera = camera; this.playerCtrl = playerCtrl; this.dialogue = dialogue; this.hud = hudBanner; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;

    playerCtrl.setPosture("sit", [1.56, 0, 0.02], -Math.PI / 2, [1.34, 2.02, -1.53, 0.33]);
    indoorNpcs[1]?.assignTask(1.52, -1.18, -Math.PI / 2, true, [[1.12, -2.15], [1.12, -1.18]], 0.56, { label: "đang uống trà cùng cả nhà", anim: "idle", prop: "none" });
    indoorNpcs[2]?.assignTask(-1.52, -0.68, Math.PI / 2, true, [[-1.12, -2.15], [-1.12, -0.68]], 0.56, { label: "đang uống trà cùng cả nhà", anim: "idle", prop: "none" });

    this.buildTableProps(interiorScene);
    this.hud.show("🍵 Đang ngồi xuống bàn trà cùng Ông Bà…", 8);
    this.clickFn = (e) => this.handlePointerClick(e); this.moveFn = (e) => this.handlePointerMove(e);
    window.addEventListener("mousedown", this.clickFn); window.addEventListener("mousemove", this.moveFn);
  }

  /** Builds the Bat Trang tea set, two distinct gift boxes, and floating 3D labels above each item. */
  buildTableProps(scene) {
    const g = new THREE.Group();
    const porcelain = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 }), blueRim = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3 });
    const teaMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.15 }), goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6, roughness: 0.25 });
    this.teapot = new THREE.Group(); this.teapot.position.set(0.0, 0.70, -0.68);
    this.teapot.add(new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), porcelain));
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.03, 10), blueRim); lid.position.y = 0.09; this.teapot.add(lid);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.10, 8), porcelain); spout.rotation.z = 0.9; spout.position.set(-0.095, 0.03, 0); this.teapot.add(spout);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 6, 10, Math.PI), porcelain); handle.rotation.z = -Math.PI / 2; handle.position.set(0.085, 0.01, 0); this.teapot.add(handle);
    this.teaTag = NameplateSpriteFactory.create("🍵 Rót trà"); this.teaTag.scale.set(0.46, 0.115, 1); this.teaTag.position.set(0, 0.24, 0); this.teapot.add(this.teaTag);
    g.add(this.teapot);
    for (const [cx, cz] of [[-0.24, -0.82], [-0.24, -0.52], [0.24, -0.82], [0.24, -0.52]]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.048, 10), porcelain); cup.position.set(cx, 0.644, cz); g.add(cup);
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.008, 10), teaMat); liq.position.set(cx, 0.666, cz); g.add(liq);
    }
    this.grandpaGift = this.createGiftBox(0x6b2f1a, goldMat, "🎁 Quà Ông"); this.grandpaGift.position.set(0.50, 0.70, -0.10); g.add(this.grandpaGift);
    this.grandmaGift = this.createGiftBox(0xb91c1c, goldMat, "🎀 Quà Bà"); this.grandmaGift.position.set(0.14, 0.70, -0.10); g.add(this.grandmaGift);
    this.grandpaGift.userData.tag.visible = false; this.grandmaGift.userData.tag.visible = false;
    scene.add(g);
  }

  /** Creates a decorative Vietnamese Tet gift box with crossed golden ribbon, bow, and floating label. */
  createGiftBox(bodyHex, ribbonMat, label) {
    const box = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.4 });
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.21), mat));
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.17, 0.038), ribbonMat));
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.17, 0.22), ribbonMat));
    const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.032, 0.01, 20, 6), ribbonMat); bow.position.y = 0.095; box.add(bow);
    const tag = NameplateSpriteFactory.create(label); tag.scale.set(0.46, 0.115, 1); tag.position.set(0, 0.22, 0); box.add(tag);
    box.userData.tag = tag; return box;
  }

  /** Raycasts mouse pointer against the 3D teapot and both individual gift boxes, returning the exact hit key. */
  pickItem(e) {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const targets = [];
    if (!this.hasPouredTea) targets.push(["teapot", this.teapot]);
    else {
      if (!this.givenGrandpa) targets.push(["grandpa", this.grandpaGift]);
      if (!this.givenGrandma) targets.push(["grandma", this.grandmaGift]);
    }
    for (const [key, obj] of targets) if (this.raycaster.intersectObject(obj, true).length > 0) return key;
    return null;
  }

  /** Highlights whichever 3D item (teapot, Grandpa's box, or Grandma's box) the cursor hovers over. */
  handlePointerMove(e) { if (this.isActive && this.isReady && !this.dialogue?.isOpen) this.hoveredKey = this.pickItem(e); }

  /** Triggers pouring tea or delivers the EXACT clicked gift box to Grandpa or Grandma in any order. */
  handlePointerClick(e) {
    if (!this.isActive || !this.isReady || this.dialogue?.isOpen) return;
    const hit = this.pickItem(e), name = this.playerCtrl.playerName || "con";
    if (hit === "teapot" && !this.hasPouredTea) {
      this.hasPouredTea = true; this.pourTimer = 0.01; this.teaTag.visible = false;
      this.hud.show("🍵 Đang rót trà sen nóng mời Ông Bà…", 35);
      setTimeout(() => this.dialogue.startDialogue(Day22TeaGiftDialogue.getTeaIntroLines(name), () => {
        this.grandpaGift.userData.tag.visible = true; this.grandmaGift.userData.tag.visible = true;
        this.hud.show("🎁 Click chọn đúng từng hộp quà trên bàn để biếu Ông và Bà (0/2)", 45);
      }), 950);
    } else if (hit === "grandpa" && !this.givenGrandpa) {
      this.givenGrandpa = true; this.grandpaGift.userData.tag.visible = false;
      this.hud.show("🎁 Đang biếu hộp trà Shan Tuyết & áo ấm cho Ông…", this.givenGrandma ? 95 : 70);
      setTimeout(() => this.dialogue.startDialogue(Day22TeaGiftDialogue.getGrandpaGiftLines(name), () => this.afterGiftDialogue()), 650);
    } else if (hit === "grandma" && !this.givenGrandma) {
      this.givenGrandma = true; this.grandmaGift.userData.tag.visible = false;
      this.hud.show("🎀 Đang biếu hộp khăn lụa đào & mứt sen cho Bà…", this.givenGrandpa ? 95 : 70);
      setTimeout(() => this.dialogue.startDialogue(Day22TeaGiftDialogue.getGrandmaGiftLines(name), () => this.afterGiftDialogue()), 650);
    }
  }

  /** Prompts for the remaining gift box or plays Grandpa's final incense reminder once BOTH gifts are given. */
  afterGiftDialogue() {
    if (this.givenGrandpa && this.givenGrandma) {
      this.dialogue.startDialogue(Day22TeaGiftDialogue.getClosingIncenseReminder(this.playerCtrl.playerName), () => this.finish());
      return;
    }
    const rem = !this.givenGrandpa ? "🎁 Click vào Hộp Quà Ông (hộp gỗ) để biếu Ông (1/2)" : "🎀 Click vào Hộp Quà Bà (hộp đỏ) để biếu Bà (1/2)";
    this.hud.show(rem, 75);
  }

  /** Animates hover scale, teapot pour, exact gift-box glide, and cozy living-room camera. */
  update(dt, camera) {
    if (!this.isActive) return;
    if (!this.isReady && this.playerCtrl.posture === "sit") { this.isReady = true; this.hud.show("🍵 Click trực tiếp vào Ấm Trà trên bàn để rót trà mời Ông Bà!", 15); }
    if (this.pourTimer > 0 && this.pourTimer < 1.05) {
      this.pourTimer += dt; const p = Math.min(1, this.pourTimer / 1.0);
      this.teapot.position.y = 0.70 + Math.sin(p * Math.PI) * 0.15; this.teapot.rotation.z = Math.sin(p * Math.PI) * 0.52;
    }
    this.teapot.scale.setScalar(this.hoveredKey === "teapot" ? 1.12 : 1.0);
    this.grandpaGift.scale.setScalar(this.hoveredKey === "grandpa" ? 1.10 : 1.0);
    this.grandmaGift.scale.setScalar(this.hoveredKey === "grandma" ? 1.10 : 1.0);
    if (this.givenGrandpa) this.grandpaGift.position.lerp(new THREE.Vector3(-0.56, 0.70, -0.34), Math.min(1, dt * 3.4));
    if (this.givenGrandma) this.grandmaGift.position.lerp(new THREE.Vector3(0.56, 0.70, -0.34), Math.min(1, dt * 3.4));
    camera.position.lerp(new THREE.Vector3(0.10, 2.08, 2.25), Math.min(1, dt * 3.5)); camera.lookAt(0.0, 0.88, -0.72);
  }

  /** Cleans up listeners, leaves tea set & both delivered gifts on table, stands up, and completes quest. */
  finish() {
    if (!this.isActive) return;
    this.isActive = false; window.removeEventListener("mousedown", this.clickFn); window.removeEventListener("mousemove", this.moveFn);
    if (this.playerCtrl?.nameplate) this.playerCtrl.nameplate.visible = true;
    this.hud.hide(); this.playerCtrl.standUp(); this.onComplete?.();
  }
}
