/**
 * Tracks keyboard input (WASD, Shift, Space, Hold-V, T) for the player character controller.
 */
export class PlayerInputHandler {
  /** Binds window keyboard and blur listeners, forwarding discrete actions to callbacks. */
  constructor({ onMoveKey, onJump, onOverviewHold, onToggleTalk }) {
    this.keys = new Set();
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
    window.addEventListener("blur", () => { this.keys.clear(); onOverviewHold(false); });
  }

  /** Returns normalized forward/strafe axes and sprint state from held keys. */
  getAxes() {
    const fwd = (this.keys.has("w") || this.keys.has("arrowup") ? 1 : 0) - (this.keys.has("s") || this.keys.has("arrowdown") ? 1 : 0);
    const strafe = (this.keys.has("d") || this.keys.has("arrowright") ? 1 : 0) - (this.keys.has("a") || this.keys.has("arrowleft") ? 1 : 0);
    return { fwd, strafe, isSprinting: this.keys.has("shift") };
  }
}
