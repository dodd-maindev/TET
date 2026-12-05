import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const OUT_WPS = [[-14.0, -16.5], [-8.5, -11.5], [-4.2, -9.2], [-2.8, -8.6]];
const HOME_WPS = [[-4.2, -9.2], [-8.5, -11.5], [-14.0, -16.5], [-20.5, -20.5]];

/**
 * Animates Little Bi running joyfully to the player's front gate, kneeling to plant the gifted
 * bamboo pinwheel beside the gate, and jogging safely back home.
 */
export class BeBiPinwheelRunController {
  /** Initializes Little Bi's run-plant-return state machine. */
  constructor() { Object.assign(this, { state: "idle", wpIdx: 0, plantT: 0, beBi: null, pinwheel: null, collision: null, hud: null }); }

  /** Starts the animated run from Little Bi's corner to the player's front gate. */
  start({ beBiNpc, homePinwheel, collisionSystem, hud }) {
    if (!beBiNpc || !homePinwheel) return;
    Object.assign(this, { state: "run_to_gate", wpIdx: 0, plantT: 0, beBi: beBiNpc, pinwheel: homePinwheel, collision: collisionSystem, hud });
    homePinwheel.visible = false;
    this.hud?.show(i18n.pick("🏃 Bé Bi đang tung tăng chạy ra cổng nhà bạn cắm chong chóng tre...", "🏃 Little Bi is jogging to your gate to plant a bamboo pinwheel..."), 30);
  }

  /** Advances running waypoints, planting gesture, pinwheel rise, and run-home animation. */
  update(dt) {
    if (this.state === "idle" || this.state === "done" || !this.beBi?.group) return;
    const n = this.beBi;
    if (this.state === "run_to_gate" || this.state === "run_home") {
      const list = this.state === "run_to_gate" ? OUT_WPS : HOME_WPS;
      const [tx, tz] = list[this.wpIdx], dx = tx - n.group.position.x, dz = tz - n.group.position.z, d = Math.hypot(dx, dz);
      if (d > 0.18) {
        const step = Math.min(d, 2.85 * dt);
        n.group.position.x += (dx / d) * step; n.group.position.z += (dz / d) * step;
        this.collision?.resolvePosition(n.group.position, 0.34);
        n.group.position.y = Math.max(0.05, this.collision?.getGroundHeight(n.group.position.x, n.group.position.z) ?? 0.05);
        n.turnToward(dx, dz, dt * 9); n.elapsed += dt * 1.4; n.animateLimbs(true); return;
      }
      if (this.wpIdx < list.length - 1) { this.wpIdx += 1; n.elapsed += dt * 1.4; n.animateLimbs(true); return; }
      if (this.state === "run_to_gate") { this.state = "plant"; this.plantT = 0; }
      else { this.state = "done"; n.group.rotation.y = 0.6; n.animateLimbs(false); }
      return;
    }
    this.plantT += dt;
    const px = this.pinwheel.position.x, pz = this.pinwheel.position.z;
    n.turnToward(px - n.group.position.x, pz - n.group.position.z, dt * 8);
    n.animateLimbs(false);
    const bend = Math.sin(Math.min(1, this.plantT / 1.6) * Math.PI);
    if (n.limbs?.rightArm) { n.limbs.rightArm.rotation.x = -1.2 * bend; n.limbs.rightArm.rotation.z = -0.2 * bend; }
    if (n.limbs?.leftArm) n.limbs.leftArm.rotation.x = -0.8 * bend;
    if (this.plantT >= 0.7) {
      if (!this.pinwheel.visible) {
        this.pinwheel.visible = true;
        this.hud?.show(i18n.pick("🌀 Bé Bi đã cắm chong chóng tre trước cổng nhà bạn rồi!", "🌀 Little Bi planted the bamboo pinwheel by your front gate!"), 100);
      }
      this.pinwheel.position.y = 0.15 + 0.40 * Math.min(1, (this.plantT - 0.7) / 0.7);
    }
    if (this.plantT >= 1.6) {
      this.pinwheel.position.y = 0.55; this.state = "run_home"; this.wpIdx = 0;
      setTimeout(() => this.hud?.hide(), 2200);
    }
  }
}
