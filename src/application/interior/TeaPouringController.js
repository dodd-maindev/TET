import { returnTeapot } from "./returnTeapot.js";
import { TABLE_HEIGHT } from "../../domain/TeaRoom.js";
import * as THREE from "three";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

/**
 * Handles drag-to-pour physics for the 3D Bat Trang teapot: prevents auto-pour on grab,
 * rotates spout toward the nearest cup, fills meniscus liquid, and drives parabolic stream + steam.
 */
export class TeaPouringController {
  /** Initializes tabletop drag plane and zero-GC scratch vectors. */
  constructor() {
    this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(TABLE_HEIGHT + 0.23));
    this.dragTarget = new THREE.Vector3(0.0, TABLE_HEIGHT + 0.018, -0.67);
    this.grabOrigin = new THREE.Vector3(); this.spoutWorld = new THREE.Vector3();
    this.restPos = new THREE.Vector3(); this.tmpHit = new THREE.Vector3();
    this.reset();
  }
  /** Resets pouring state and miss counter for a fresh tea ceremony. */
  reset() { this.isDragging = false; this.hasMoved = false; this.pouredDuringDrag = false; this.pouringCup = null; this.missCount = 0; }
  /** Begins holding the teapot without auto-pouring until the user actually drags it. */
  grab(props) {
    this.isDragging = true; this.hasMoved = false; this.pouredDuringDrag = false; this.pouringCup = null; props.teaTag.visible = false;
    this.grabOrigin.copy(props.teapot.position);
    this.dragTarget.set(this.grabOrigin.x, TABLE_HEIGHT + 0.23, this.grabOrigin.z);
    props.cups.forEach((c) => { if (c.fill < 1) c.ring.visible = true; });
  }
  /** Projects pointer ray onto the tabletop drag plane and marks dragged state once moved >= 6cm. */
  drag(raycaster) {
    if (!this.isDragging || !raycaster.ray.intersectPlane(this.dragPlane, this.tmpHit)) return;
    const tx = Math.max(-0.31, Math.min(0.31, this.tmpHit.x));
    const tz = Math.max(-0.90, Math.min(-0.44, this.tmpHit.z));
    if (Math.hypot(tx - this.grabOrigin.x, tz - this.grabOrigin.z) >= 0.06) this.hasMoved = true;
    this.dragTarget.set(tx, TABLE_HEIGHT + 0.23, tz);
  }
  /** Releases the teapot, records pour/coaster misses, and returns ceremony status. */
  release(props) {
    if (!this.isDragging) return null;
    const moved = this.hasMoved, midPour = this.pouringCup && this.pouringCup.fill > 0.08 && this.pouringCup.fill < 1;
    this.isDragging = false; this.hasMoved = false; this.pouringCup = null;
    props.streamFx.updateStream(props.spoutTip, null, 0);
    const allFull = props.cups.every((c) => c.fill >= 1);
    const nearCoaster = Math.hypot(props.teapot.position.x, props.teapot.position.z + 0.67) < 0.22;
    const filledCount = props.cups.filter((c) => c.fill >= 1).length;
    let justMissed = null;
    if (moved && allFull && !nearCoaster) { this.missCount += 1; justMissed = "coaster"; }
    else if (midPour || (moved && !allFull && !this.pouredDuringDrag)) { this.missCount += 1; justMissed = "pour"; }
    if (allFull && nearCoaster) { tetSfx.play("dish_clink"); }
    return { allFull, nearCoaster, filledCount, missCount: this.missCount, justMissed };
  }
  /** Updates teapot position, yaw/tilt, cup filling, parabolic stream, ripples, and hot steam. */
  update(dt, props, hasFinishedTea, hud) {
    const now = performance.now() * 0.001;
    let activeCup = null, targetYaw = 0;
    if (this.isDragging) {
      const p = props.teapot.position;
      // Lift vertically before moving over any porcelain.
      if (p.y < TABLE_HEIGHT + .18) p.y += (this.dragTarget.y-p.y)*Math.min(1,dt*15);
      else p.lerp(this.dragTarget,Math.min(1,dt*15));
      targetYaw = props.teapot.position.x > 0.08 ? Math.PI : 0;
      props.spoutTip.getWorldPosition(this.spoutWorld);
      if (this.hasMoved && p.y >= TABLE_HEIGHT + .18) {
        activeCup = props.cups.find((c) => c.fill < 1 && (
          Math.hypot(this.spoutWorld.x - c.x, this.spoutWorld.z - c.z) < 0.13 ||
          Math.hypot(props.teapot.position.x - c.x, props.teapot.position.z - c.z) < 0.13
        )) || null;
      }
      if (this.pouringCup && activeCup !== this.pouringCup && this.pouringCup.fill > 0.08 && this.pouringCup.fill < 1) {
        this.missCount += 1;
        const cnt = props.cups.filter((c) => c.fill >= 1).length;
        hud.show(i18n.pick(`⚠️ Đang rót đã di ấm lệch ra ngoài! (Lỗi: ${this.missCount}/2) — Giữ yên tới khi đầy chén (${cnt}/4)`, `⚠️ Pulled spout away mid-pour! (Misses: ${this.missCount}/2) — Hold steady until cup fills (${cnt}/4)`), 10 + cnt * 8);
      }
      this.pouringCup = activeCup;
      if (activeCup) {
        this.pouredDuringDrag = true;
        tetSfx.play("tea_pour", 0.75, 220);
        activeCup.fill = Math.min(1, activeCup.fill + dt * 0.85);
        const h = activeCup.fill * 0.044;
        activeCup.liqBody.visible = true; activeCup.liqBody.scale.y = Math.max(0.04, activeCup.fill); activeCup.liqBody.position.y = TABLE_HEIGHT + 0.024 + h * 0.5;
        activeCup.meniscus.visible = true; activeCup.meniscus.position.y = TABLE_HEIGHT + 0.025 + h; activeCup.meniscus.scale.setScalar(0.68 + activeCup.fill * 0.34);
        if (activeCup.fill >= 1) {
          activeCup.ring.visible = false;
          const cnt = props.cups.filter((c) => c.fill >= 1).length;
          hud.show(cnt >= 4 ? i18n.pick("✨ Đã rót đầy 4 chén! Kéo ấm đặt về vòng vàng giữa khay rồi thả chuột", "✨ All 4 cups full! Return the teapot to the gold center coaster") : i18n.pick(`🍵 Đang rót trà nóng… (${cnt}/4 chén)`, `🍵 Pouring hot tea… (${cnt}/4 cups)`), 10 + cnt * 8);
        }
      }
      props.coasterMat.opacity = props.cups.every((c) => c.fill >= 1) ? 0.65 + Math.sin(now * 6) * 0.3 : 0.22;
    } else {
      returnTeapot(this,dt,props);
    }
    props.teapot.rotation.y += (targetYaw - props.teapot.rotation.y) * Math.min(1, dt * 10);
    props.teapot.rotation.z += ((activeCup ? 0.50 : 0) - props.teapot.rotation.z) * Math.min(1, dt * 10);
    props.deck.items.set(props.teapot,props.deck.bounds(props.teapot));
    props.streamFx.updateStream(props.spoutTip, activeCup, now);
    props.streamFx.updateCupEffects(props.cups, activeCup, now);
  }
}
