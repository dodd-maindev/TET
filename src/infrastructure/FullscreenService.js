/**
 * Manages cross-browser fullscreen requests (Desktop & Mobile) and optional mobile landscape lock.
 */
export class FullscreenService {
  /** Returns true when the browser is currently displaying the page in fullscreen mode. */
  static isFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  /** Requests fullscreen inside a user gesture and gently attempts landscape lock on mobile devices. */
  static async requestFullscreen() {
    try {
      const el = document.documentElement;
      if (!this.isFullscreen()) {
        const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
        if (fn) await fn.call(el);
      }
      if (this.isTouchDevice() && screen.orientation?.lock) {
        await screen.orientation.lock("landscape").catch(() => {});
      }
    } catch { /* Fullscreen or orientation lock not supported by this browser */ }
  }

  /** Toggles between fullscreen and windowed mode cleanly. */
  static async toggleFullscreen() {
    try {
      if (this.isFullscreen()) {
        const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
        if (exitFn) await exitFn.call(document);
      } else {
        await this.requestFullscreen();
      }
    } catch { /* Ignore unsupported fullscreen errors */ }
  }

  /** Detects phones and touch tablets where virtual joystick and touch-look controls should appear. */
  static isTouchDevice() {
    const coarse = window.matchMedia?.("(pointer: coarse)")?.matches;
    const hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    return Boolean(coarse || (hasTouch && window.innerWidth <= 1180));
  }
}
