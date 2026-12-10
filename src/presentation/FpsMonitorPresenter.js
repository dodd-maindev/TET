/**
 * Displays a lightweight color-coded real-time FPS & DPR badge driven by the main render loop.
 */
export class FpsMonitorPresenter {
  /** Initializes persisted visibility and mounts the HUD badge element. */
  constructor(application = null) {
    this.application = application;
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("tet_show_fps") : null;
    this.enabled = saved !== "0";
    this.frames = 0;
    this.lastStamp = typeof performance !== "undefined" ? performance.now() : Date.now();
    this.badge = this.mountBadge();
    this.setEnabled(this.enabled);
  }

  /** Creates and attaches the compact floating FPS badge element. */
  mountBadge() {
    if (typeof document === "undefined" || !document.body) return null;
    const el = document.createElement("div");
    el.id = "tet-fps-badge";
    el.className = "tet-fps-badge";
    el.textContent = "-- FPS";
    document.body.appendChild(el);
    return el;
  }

  /** Returns whether the live FPS monitor badge is currently enabled. */
  isEnabled() { return this.enabled; }

  /** Shows or hides the FPS badge and persists visibility preference. */
  setEnabled(on) {
    this.enabled = Boolean(on);
    if (typeof localStorage !== "undefined") localStorage.setItem("tet_show_fps", this.enabled ? "1" : "0");
    this.badge?.classList.toggle("hidden", !this.enabled);
    this.frames = 0;
    this.lastStamp = typeof performance !== "undefined" ? performance.now() : Date.now();
  }

  /** Records one main render-loop frame and refreshes the FPS + DPR badge every 500ms. */
  recordFrame() {
    if (!this.enabled) return;
    this.frames += 1;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const dt = now - this.lastStamp;
    if (dt < 500) return;
    const fps = Math.round((this.frames * 1000) / Math.max(1, dt));
    const dpr = this.application?.environment?.renderer?.getPixelRatio?.() || (typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
    if (this.badge) {
      this.badge.textContent = `${fps} FPS · ${dpr.toFixed(1)}x`;
      this.badge.style.color = fps >= 50 ? "#4ade80" : fps >= 30 ? "#fbbf24" : "#f87171";
    }
    this.frames = 0;
    this.lastStamp = now;
  }
}
