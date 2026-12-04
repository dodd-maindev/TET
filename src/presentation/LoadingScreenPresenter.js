/**
 * Controls the smooth Vietnamese Tet loading & scene-transition overlay across async loads.
 */
export class LoadingScreenPresenter {
  /** Binds the loading screen DOM nodes. */
  constructor() {
    this.root = document.getElementById("loading-screen");
    this.titleEl = document.getElementById("loading-title");
    this.subtitleEl = document.getElementById("loading-subtitle");
    this.barFillEl = document.getElementById("loading-bar-fill");
    this.isVisible = true;
  }

  /** Shows the loading overlay with custom title, subtitle, and progress percentage (0-100). */
  show(title, subtitle = "", progress = 25) {
    if (!this.root) return;
    this.isVisible = true;
    if (this.titleEl) this.titleEl.textContent = title;
    if (this.subtitleEl) this.subtitleEl.textContent = subtitle;
    this.setProgress(progress);
    this.root.classList.remove("hidden");
  }

  /** Updates the GPU-composited loading progress bar (scaleX) and optional status subtitle. */
  setProgress(percent, subtitle) {
    if (this.barFillEl) this.barFillEl.style.transform = `scaleX(${Math.max(0.08, Math.min(1, percent / 100))}) translateZ(0)`;
    if (subtitle && this.subtitleEl) this.subtitleEl.textContent = subtitle;
  }

  /** Smoothly fades out the loading overlay. */
  hide() {
    this.isVisible = false;
    if (this.root) this.root.classList.add("hidden");
  }

  /** Wraps an async scene transition in a smooth fade-in -> work -> settle -> fade-out sequence. */
  async runTransition(title, subtitle, task) {
    this.show(title, subtitle, 25);
    await this.waitFrames(4);
    await this.waitMs(260);
    this.setProgress(65);
    await task();
    this.setProgress(100);
    await this.waitFrames(4);
    this.hide();
  }

  /** Waits for a given number of milliseconds. */
  waitMs(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

  /** Waits for N browser animation frames so GPU uploads settle before fading in. */
  waitFrames(count) {
    return new Promise((resolve) => {
      let remaining = count;
      const step = () => { remaining -= 1; if (remaining <= 0) resolve(); else requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }
}
