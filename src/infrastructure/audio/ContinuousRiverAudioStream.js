import { tetSfx } from "./TetSoundEffectService.js";

/**
 * Generates a continuous 1/f pink-noise flowing river soundscape whose depth, crisp rapids,
 * volume, and stereo panning respond smoothly to the player's distance from the riverbank.
 */
export class ContinuousRiverAudioStream {
  /** Initializes unstarted Web Audio river stream handles (safe in headless Node). */
  constructor() {
    this.started = false;
    this.streamGain = null;
    this.lp = null;
    this.bpGain = null;
    this.panner = null;
  }

  /** Builds a 2.5s looped Paul Kellet pink-noise buffer for warm organic river flow. */
  createPinkNoiseBuffer(ctx) {
    const len = Math.floor(ctx.sampleRate * 2.5), buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179; b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520; b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522; b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buf;
  }

  /** Lazily connects dual current + rapids filter graph once AudioContext is running. */
  ensureGraph() {
    if (this.started || typeof window === "undefined") return;
    const ctx = tetSfx.ctx;
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime, src = ctx.createBufferSource();
    src.buffer = this.createPinkNoiseBuffer(ctx); src.loop = true;

    this.lp = ctx.createBiquadFilter(); this.lp.type = "lowpass"; this.lp.Q.setValueAtTime(0.7, t); this.lp.frequency.setValueAtTime(260, t);
    const lpGain = ctx.createGain(); lpGain.gain.setValueAtTime(0.42, t);
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.setValueAtTime(1.45, t); bp.frequency.setValueAtTime(1050, t);
    this.bpGain = ctx.createGain(); this.bpGain.gain.setValueAtTime(0.0, t);

    const lfo1 = ctx.createOscillator(), lfo1G = ctx.createGain();
    lfo1.frequency.setValueAtTime(0.19, t); lfo1G.gain.setValueAtTime(65, t); lfo1.connect(lfo1G).connect(this.lp.frequency);
    const lfo2 = ctx.createOscillator(), lfo2G = ctx.createGain();
    lfo2.frequency.setValueAtTime(0.43, t); lfo2G.gain.setValueAtTime(180, t); lfo2.connect(lfo2G).connect(bp.frequency);

    this.streamGain = ctx.createGain(); this.streamGain.gain.setValueAtTime(0.0, t);
    const dest = tetSfx.masterGain || ctx.destination;
    if (typeof ctx.createStereoPanner === "function") {
      this.panner = ctx.createStereoPanner(); this.panner.pan.setValueAtTime(0, t);
      this.streamGain.connect(this.panner).connect(dest);
    } else {
      this.streamGain.connect(dest);
    }
    src.connect(this.lp).connect(lpGain).connect(this.streamGain);
    src.connect(bp).connect(this.bpGain).connect(this.streamGain);
    src.start(t); lfo1.start(t); lfo2.start(t);
    this.started = true;
  }

  /** Smoothly ramps river rushing current, bright rapids, and stereo pan with proximity. */
  update(proximity = 0, pan = 0, isIndoor = false) {
    if (typeof window === "undefined") return;
    const active = !isIndoor && proximity > 0.01 && tetSfx.enabled && tetSfx.masterVol > 0.001;
    if (active && !this.started) this.ensureGraph();
    if (!this.started || !tetSfx.ctx) return;
    const t = tetSfx.ctx.currentTime, p = active ? Math.max(0, Math.min(1, proximity)) : 0;
    this.streamGain.gain.setTargetAtTime(0.34 * p, t, 0.14);
    this.lp.frequency.setTargetAtTime(260 + 990 * p, t, 0.16);
    this.bpGain.gain.setTargetAtTime(0.55 * Math.pow(p, 1.8), t, 0.14);
    if (this.panner) this.panner.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, pan)), t, 0.12);
  }
}
