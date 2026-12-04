/**
 * Tracks keyboard input (WASD, Shift, Space, Hold-V, T) for the player character controller.
 */
export class PlayerInputHandler {
  /** Binds window keyboard, blur, and virtual mobile joystick state to movement callbacks. */
  constructor({ onMoveKey, onJump, onOverviewHold, onToggleTalk }) {
    this.keys = new Set();
    this.onMoveKey = onMoveKey;
    this.virtualAxes = { fwd: 0, strafe: 0, isSprinting: false };
    window.addEventListener("keydown", (e) => {
      if (document.activeElement?.tagName === "INPUT") return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) onMoveKey();
      if (k === "v" && !e.repeat) onOverviewHold(true);
      if (k === "t" && !e.repeat) onToggleTalk();
      if (k === " ") onJump();
    });
    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      this.keys.delete(k);
      if (k === "v") onOverviewHold(false);
    });
    window.addEventListener("blur", () => { this.keys.clear(); this.setVirtualAxes(0, 0, false); onOverviewHold(false); });
  }

  /** Updates analog movement axes from the mobile virtual joystick. */
  setVirtualAxes(fwd, strafe, isSprinting) {
    this.virtualAxes.fwd = fwd; this.virtualAxes.strafe = strafe; this.virtualAxes.isSprinting = isSprinting;
    if (Math.hypot(fwd, strafe) > 0.15) this.onMoveKey?.();
  }

  /** Returns combined forward/strafe axes and sprint state from keyboard and virtual joystick. */
  getAxes() {
    const kFwd = (this.keys.has("w") || this.keys.has("arrowup") ? 1 : 0) - (this.keys.has("s") || this.keys.has("arrowdown") ? 1 : 0);
    const kStrafe = (this.keys.has("d") || this.keys.has("arrowright") ? 1 : 0) - (this.keys.has("a") || this.keys.has("arrowleft") ? 1 : 0);
    const fwd = kFwd !== 0 ? kFwd : this.virtualAxes.fwd;
    const strafe = kStrafe !== 0 ? kStrafe : this.virtualAxes.strafe;
    return { fwd, strafe, isSprinting: this.keys.has("shift") || this.virtualAxes.isSprinting };
  }
}
