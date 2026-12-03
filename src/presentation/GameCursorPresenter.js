/**
 * Manages the in-game golden center reticle visibility during Pointer-Lock gameplay.
 */
export class GameCursorPresenter {
  /** Binds the reticle DOM element to browser pointerlockchange events. */
  constructor() {
    this.reticleElement = document.getElementById("game-reticle");
    document.addEventListener("pointerlockchange", () => this.syncVisibility());
    this.syncVisibility();
  }

  /** Shows the Tet center reticle only while Pointer Lock is active on the game canvas. */
  syncVisibility() {
    if (!this.reticleElement) return;
    const isLocked = Boolean(document.pointerLockElement);
    this.reticleElement.classList.toggle("visible", isLocked);
  }
}
