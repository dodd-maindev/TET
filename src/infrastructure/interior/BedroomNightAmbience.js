/**
 * Synthesizes gentle Vietnamese countryside night crickets, soft wind, desk tap, and lamp switch SFX.
 */
export class BedroomNightAmbience {
  /** Initializes audio handles for the bedroom cinematic sequence. */
  constructor() {
    this.ctx = null; this.windGain = null; this.windSrc = null; this.cricketTimer = null;
  }

  /** Starts soft filtered night-wind ambience and subtle distant countryside crickets. */
  startNightAmbience() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const len = this.ctx.sampleRate * 3, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
      this.windSrc = this.ctx.createBufferSource(); this.windSrc.buffer = buf; this.windSrc.loop = true;
      const filter = this.ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 340;
      this.windGain = this.ctx.createGain(); this.windGain.gain.value = 0.022;
      this.windSrc.connect(filter).connect(this.windGain).connect(this.ctx.destination); this.windSrc.start();
      this.cricketTimer = setInterval(() => this.playCricketChirp(), 2400);
    } catch (_) {}
  }

  /** Schedules a soft two-pulse countryside cricket chirp. */
  playCricketChirp() {
    if (!this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    for (const off of [0, 0.14]) {
      const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      osc.type = "sine"; osc.frequency.setValueAtTime(4150, now + off);
      g.gain.setValueAtTime(0.0001, now + off); g.gain.linearRampToValueAtTime(0.007, now + off + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.09);
      osc.connect(g).connect(this.ctx.destination); osc.start(now + off); osc.stop(now + off + 0.1);
    }
  }

  /** Plays a soft wooden tap when setting the phone down on the study desk. */
  playDeskTap() {
    try {
      const ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = "sine"; osc.frequency.setValueAtTime(220, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(85, ctx.currentTime + 0.07);
      g.gain.setValueAtTime(0.14, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(g).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.09);
    } catch (_) {}
  }

  /** Plays a crisp mechanical bedside lamp switch click. */
  playSwitchClick() {
    try {
      const ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = "triangle"; osc.frequency.setValueAtTime(920, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.045);
      g.gain.setValueAtTime(0.18, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(g).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.055);
    } catch (_) {}
  }

  /** Smoothly fades out and disposes all bedroom ambient audio nodes. */
  stop() {
    clearInterval(this.cricketTimer); this.cricketTimer = null;
    try { this.windSrc?.stop(); this.ctx?.close(); } catch (_) {}
    this.ctx = null; this.windSrc = null; this.windGain = null;
  }
}
