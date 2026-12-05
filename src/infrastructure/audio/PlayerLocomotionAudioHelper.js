import { tetSfx } from "./TetSoundEffectService.js";

/**
 * Triggers surface-aware walking, sprinting, jump takeoff, and landing footstep audio.
 */
export class PlayerLocomotionAudioHelper {
  static _strideT = 0;
  static _wasJumping = false;

  /** Detects the physical floor surface under the player: tile, wood bridge/pier, grass, or brick. */
  static detectSurface(pos, isIndoor = false) {
    if (isIndoor) return "tile";
    const x = pos?.x || 0, z = pos?.z || 0;
    if ((x >= -5.2 && x <= -1.8 && z >= 37 && z <= 55) || (x >= 39.5 && x <= 46.5 && z >= 49 && z <= 58.5)) return "wood";
    const onMeadow = (x < -30 && z < -18) || (x > 32 && z < -22) || (x < -26 && z > 28) || (x > -26 && x < 22 && z > 28);
    return onMeadow ? "grass" : "brick";
  }

  /** Plays synchronized footstep strides and jump landings cleanly from live player locomotion state. */
  static update(ctrl, dt, speed, isSprinting, isJumping) {
    const pos = ctrl?.vrm?.scene?.position;
    if (!pos) return;
    if (this._wasJumping && !isJumping) {
      tetSfx.play("jump_land", 0.9, 140);
      this._strideT = 0;
    }
    this._wasJumping = Boolean(isJumping);
    if (isJumping || ctrl.posture !== "stand" || speed < 0.45) {
      this._strideT = Math.min(this._strideT, 0.14);
      return;
    }
    this._strideT += dt;
    const interval = isSprinting ? 0.27 : 0.44;
    if (this._strideT < interval) return;
    this._strideT = 0;
    const surf = this.detectSurface(pos, ctrl.isIndoor);
    tetSfx.play(`step_${surf}`, isSprinting ? 0.95 : 0.68, 120);
  }
}
