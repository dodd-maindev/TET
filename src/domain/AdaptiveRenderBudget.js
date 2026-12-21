/** Samples presented game frames independently of the simulation time clamp. */
export class AdaptiveRenderBudget {
  constructor() { this.reset(); }

  reset() {
    this.last = null;
    this.seconds = this.frames = this.fast = this.slow = 0;
  }

  sample(now, cap, ratio, min, max) {
    const dt = this.last === null ? 0 : (now - this.last) / 1000;
    this.last = now;
    if (dt <= 0 || dt > 0.5) { this.reset(); this.last = now; return null; }
    this.seconds += dt;
    this.frames++;
    if (this.seconds < 1 || this.frames < 8) return null;
    const fps = this.frames / this.seconds;
    this.frames = this.seconds = 0;
    const target = cap === 30 ? 26 : 52;
    this.slow = fps < target ? this.slow + 1 : 0;
    this.fast = fps > (cap === 30 ? 29 : 58) ? this.fast + 1 : 0;
    if (this.slow >= 2) {
      this.slow = 0;
      const next = Math.max(min, ratio * Math.max(0.76, Math.min(0.92, Math.sqrt(fps / target))));
      return { ratio: next, reduceTier: ratio <= min + 0.001 && fps < (cap === 30 ? 24 : 32) };
    }
    if (this.fast >= 6 && ratio < max) {
      this.fast = 0;
      return { ratio: Math.min(max, ratio + 0.06) };
    }
    return null;
  }
}
