const VALID_CAPS = [30, 60, 90, 120, 0];

/**
 * Displays the color-coded live FPS pill inside the Quest header and enforces optional frame-rate caps.
 */
export class FpsMonitorPresenter {
  /** Initializes persisted FPS visibility + cap preference and binds to #tet-fps-badge. */
  constructor(application = null) {
    this.application = application;
    const savedOn = typeof localStorage !== "undefined" ? localStorage.getItem("tet_show_fps") : null;
    const savedCap = typeof localStorage !== "undefined" ? Number(localStorage.getItem("tet_fps_cap") || 0) : 0;
    this.enabled = savedOn !== "0";
    this.fpsCap = VALID_CAPS.includes(savedCap) ? savedCap : 0;
    this.frames = 0; this._emaFps = 0;
    this.lastStamp = typeof performance !== "undefined" ? performance.now() : Date.now();
    this._lastRenderMs = 0;
    this.badge = typeof document !== "undefined" ? document.getElementById("tet-fps-badge") : null;
    this.setEnabled(this.enabled);
  }

  /** Returns whether the live FPS badge is currently enabled. */
  isEnabled() { return this.enabled; }
  /** Returns the active FPS limit (30, 60, 90, 120, or 0 for Unlimited). */
  getFpsCap() { return this.fpsCap; }

  /** Shows or hides the Quest header FPS pill and persists visibility preference. */
  setEnabled(on) {
    this.enabled = Boolean(on);
    if (typeof localStorage !== "undefined") localStorage.setItem("tet_show_fps", this.enabled ? "1" : "0");
    this.badge?.classList.toggle("hidden", !this.enabled);
    this.frames = 0; this._emaFps = 0;
    this.lastStamp = typeof performance !== "undefined" ? performance.now() : Date.now();
  }

  /** Sets the target FPS limit (0 = Unlimited), persists it, and notifies adaptive DPR. */
  setFpsCap(cap) {
    const num = Number(cap);
    this.fpsCap = VALID_CAPS.includes(num) ? num : 0;
    if (typeof localStorage !== "undefined") localStorage.setItem("tet_fps_cap", String(this.fpsCap));
    this._lastRenderMs = 0; this.frames = 0; this._emaFps = 0;
    this.lastStamp = typeof performance !== "undefined" ? performance.now() : Date.now();
    this.application?.environment?.postProcessor?.setTargetFps?.(this.fpsCap);
  }

  /** Returns true when a new frame should update & render under the configured FPS limit. */
  shouldRenderFrame(now = performance.now()) {
    if (!this.fpsCap) return true;
    if (!this._lastRenderMs) { this._lastRenderMs = now; return true; }
    const minInterval = 1000 / this.fpsCap, elapsed = now - this._lastRenderMs;
    if (elapsed < minInterval - 1.2) return false;
    this._lastRenderMs = elapsed > minInterval * 2 ? now : this._lastRenderMs + minInterval;
    return true;
  }

  /** Records one rendered frame and updates the color-coded FPS pill every 500ms. */
  recordFrame() {
    if (!this.enabled) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (this.application?.loadingScreen?.isVisible) { this.frames = 0; this.lastStamp = now; this._emaFps = 0; return; }
    this.frames += 1;
    const dt = now - this.lastStamp;
    if (dt < 500) return;
    if (dt > 1500) this._emaFps = 0;
    const instant = (this.frames * 1000) / Math.max(1, dt);
    this._emaFps = this._emaFps > 0 ? this._emaFps * 0.65 + instant * 0.35 : instant;
    const fps = Math.round(this._emaFps);
    if (this.badge) {
      const greenMin = this.fpsCap ? Math.min(50, Math.round(this.fpsCap * 0.85)) : 50;
      const amberMin = this.fpsCap === 30 ? 22 : 30;
      this.badge.textContent = `${fps} FPS`;
      this.badge.style.color = fps >= greenMin ? "#4ade80" : fps >= amberMin ? "#fbbf24" : "#f87171";
    }
    this.frames = 0;
    this.lastStamp = now;
  }
}
