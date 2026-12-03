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
  }

  /** Shows the loading overlay with custom title, subtitle, and progress percentage (0-100). */
  show(title, subtitle = "", progress = 25) {
    if (!this.root) return;
    if (this.titleEl) this.titleEl.textContent = title;
    if (this.subtitleEl) this.subtitleEl.textContent = subtitle;
    this.setProgress(progress);
    this.root.classList.remove("hidden");
  }

  /** Updates the loading progress bar and optional status subtitle. */
  setProgress(percent, subtitle) {
    if (this.barFillEl) this.barFillEl.style.width = `${Math.max(8, Math.min(100, percent))}%`;
    if (subtitle && this.subtitleEl) this.subtitleEl.textContent = subtitle;
  }

  /** Smoothly fades out the loading overlay. */
  hide() {
    if (this.root) this.root.classList.add("hidden");
  }

  /** Wraps an async scene transition in a smooth fade-in -> work -> settle -> fade-out sequence. */
  async runTransition(title, subtitle, task) {
    this.show(title, subtitle, 30);
    await this.waitMs(360);
    this.setProgress(70);
    await task();
    this.setProgress(100);
    await this.waitFrames(3);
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
