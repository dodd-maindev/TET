import * as THREE from "three";

/**
 * Handles pointer/touch interactive sparkler waving coordinates, sky free-look drag deltas,
 * and [ESC] early-finish bindings while an active firework show is playing.
 */
export class FireworkPointerInputHelper {
  /** Initializes normalized pointer state and attaches window input listeners. */
  constructor(director) {
    this.director = director;
    this.x = 0; this.y = 0; this.down = false; this.lx = 0; this.ly = 0;
    window.addEventListener("pointerdown", (e) => { if (director.isActive) { this.down = true; this.lx = e.clientX; this.ly = e.clientY; } });
    window.addEventListener("pointermove", (e) => this.onMove(e));
    window.addEventListener("pointerup", () => { this.down = false; });
    window.addEventListener("keydown", (e) => { if (director.isActive && e.key === "Escape") director.stop(); });
  }

  /** Resets pointer offsets cleanly when starting a new show. */
  reset() { this.x = 0; this.y = 0; this.down = false; }

  /** Routes pointer/touch motion into interactive sparkler waving or sky camera orbit drag. */
  onMove(e) {
    if (!this.director.isActive) return;
    if (this.director.itemId === "sparkler") {
      this.x = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      this.y = THREE.MathUtils.clamp(-((e.clientY / window.innerHeight) * 2 - 1), -1, 1);
    } else if (this.down) {
      this.director.cam.addDrag(e.clientX - this.lx, e.clientY - this.ly);
      this.lx = e.clientX; this.ly = e.clientY;
    }
  }
}
