/**
 * Low-level Web Audio API synthesis primitives with stereo panning, pure taps, droplets, and tones.
 */
export class TetSoundSynthesizers {
  static _noiseBuf = null;

  /** Returns a shared 1.2s white-noise AudioBuffer created lazily for the active AudioContext. */
  static getNoiseBuffer(ctx) {
    if (this._noiseBuf && this._noiseBuf.sampleRate === ctx.sampleRate) return this._noiseBuf;
    const len = Math.floor(ctx.sampleRate * 1.2), buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this._noiseBuf = buf;
    return buf;
  }

  /** Connects a gain node through an optional StereoPannerNode to the destination bus. */
  static connectOut(ctx, node, dest, pan = 0) {
    const target = dest || ctx.destination;
    if (Math.abs(pan) > 0.02 && typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime);
      node.connect(panner).connect(target);
      return;
    }
    node.connect(target);
  }

  /** Plays a crisp percussive sine tap with 2ms attack and direct exponential decay (no sustain tail). */
  static tap(ctx, { f0 = 180, f1 = null, dur = 0.026, gain = 0.2, delay = 0, dest = null, pan = 0 } = {}) {
    const t0 = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.002, gain), t0 + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); this.connectOut(ctx, g, dest, pan);
    o.start(t0); o.stop(t0 + dur + 0.01);
  }

  /** Plays a clean pure-sine rising water droplet bubble plop with zero noise hiss. */
  static droplet(ctx, { f0 = 600, f1 = 1050, dur = 0.042, gain = 0.14, delay = 0, dest = null, pan = 0 } = {}) {
    const t0 = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.002, gain), t0 + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); this.connectOut(ctx, g, dest, pan);
    o.start(t0); o.stop(t0 + dur + 0.01);
  }

  /** Plays an ultra-short filtered thud impulse with 2ms attack and direct decay. */
  static thudNoise(ctx, { filterType = "lowpass", f0 = 560, q = 0.8, dur = 0.024, gain = 0.12, delay = 0, dest = null, pan = 0 } = {}) {
    const t0 = ctx.currentTime + delay, src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx); src.loop = true;
    const flt = ctx.createBiquadFilter(); flt.type = filterType; flt.Q.value = q; flt.frequency.setValueAtTime(f0, t0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(Math.max(0.002, gain), t0 + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt).connect(g); this.connectOut(ctx, g, dest, pan);
    src.start(t0); src.stop(t0 + dur + 0.01);
  }

  /** Plays a pitched oscillator tone with audible body sustain and exponential release. */
  static tone(ctx, { type = "sine", f0 = 440, f1 = null, dur = 0.12, gain = 0.16, delay = 0, dest = null, pan = 0 } = {}) {
    const t0 = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    const peak = Math.max(0.002, gain);
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(25, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.012, dur * 0.16));
    g.gain.linearRampToValueAtTime(Math.max(0.0006, peak * 0.38), t0 + dur * 0.62);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); this.connectOut(ctx, g, dest, pan);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  /** Plays a warm Vietnamese pentatonic arpeggio chime sequence routed to the output bus. */
  static pentatonicChime(ctx, freqs, stepSec = 0.08, dur = 0.34, gain = 0.16, dest = null, pan = 0) {
    freqs.forEach((f, idx) => this.tone(ctx, { type: "triangle", f0: f, f1: f * 1.003, dur, gain, delay: idx * stepSec, dest, pan }));
  }
}
