import { TetSoundSynthesizers as S } from "./TetSoundSynthesizers.js";

/**
 * Synthesizes realistic Vietnamese countryside frogs, nhai, crickets, birds, and water ambience.
 */
export class TetNatureSoundSynthesizer {
  /** Builds an AM-pulsed biological vocal-sac filter chain with stereo panning onto dest. */
  static createVocalChain(ctx, dest, pan, { t0, dur, gain, lfoFreq, bpF0, bpF1, bpQ = 2.8, hpFreq = 320 }) {
    const mix = ctx.createGain(), am = ctx.createGain(), amDepth = ctx.createGain();
    const lfo = ctx.createOscillator(), hp = ctx.createBiquadFilter(), bp = ctx.createBiquadFilter(), env = ctx.createGain();
    am.gain.setValueAtTime(0.42, t0);
    amDepth.gain.setValueAtTime(0.58, t0);
    lfo.type = "triangle"; lfo.frequency.setValueAtTime(lfoFreq, t0);
    lfo.connect(amDepth).connect(am.gain);
    hp.type = "highpass"; hp.frequency.setValueAtTime(hpFreq, t0);
    bp.type = "bandpass"; bp.Q.setValueAtTime(bpQ, t0);
    bp.frequency.setValueAtTime(bpF0, t0);
    bp.frequency.exponentialRampToValueAtTime(Math.max(80, bpF1), t0 + dur);
    const peak = Math.max(0.002, gain);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + dur * 0.22);
    env.gain.linearRampToValueAtTime(peak * 0.65, t0 + dur * 0.68);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    mix.connect(am).connect(hp).connect(bp).connect(env);
    S.connectOut(ctx, env, dest, pan);
    lfo.start(t0); lfo.stop(t0 + dur + 0.03);
    return mix;
  }

  /** Connects a pitched harmonic carrier oscillator into a vocal-sac mix node. */
  static spawnCarrier(ctx, mix, { type = "sine", f0, f1, t0, dur, gain = 1 }) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    osc.connect(g).connect(mix);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }

  /** Plays an authentic Vietnamese paddy bullfrog croak ("krrr-op") with vocal-sac resonance. */
  static playFrogCroak(ctx, dest, v, pan = 0) {
    const p = 0.88 + Math.random() * 0.24, count = Math.random() < 0.65 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const t0 = ctx.currentTime + i * 0.23, dur = 0.17;
      const mix = this.createVocalChain(ctx, dest, pan, { t0, dur, gain: 0.24 * v, lfoFreq: 36 * p, bpF0: 580 * p, bpF1: 860 * p, bpQ: 3.0, hpFreq: 320 });
      this.spawnCarrier(ctx, mix, { type: "triangle", f0: 420 * p, f1: 590 * p, t0, dur, gain: 1.0 });
      this.spawnCarrier(ctx, mix, { type: "sine", f0: 840 * p, f1: 1160 * p, t0, dur, gain: 0.55 });
    }
  }

  /** Plays melodic Vietnamese paddy tree-frogs (nhai ben trill or chau chang wood-croak). */
  static playNhaiChirp(ctx, dest, v, pan = 0) {
    const p = 0.90 + Math.random() * 0.22, isNhaiBen = Math.random() < 0.6;
    if (isNhaiBen) {
      const pulses = Math.random() < 0.5 ? 3 : 2;
      for (let i = 0; i < pulses; i++) {
        const t0 = ctx.currentTime + i * 0.115, dur = 0.062;
        const mix = this.createVocalChain(ctx, dest, pan, { t0, dur, gain: 0.16 * v, lfoFreq: 62 * p, bpF0: 1900 * p, bpF1: 2400 * p, bpQ: 2.4, hpFreq: 1100 });
        this.spawnCarrier(ctx, mix, { type: "sine", f0: 1850 * p, f1: 2380 * p, t0, dur, gain: 1.0 });
      }
      return;
    }
    for (let i = 0; i < 2; i++) {
      const t0 = ctx.currentTime + i * 0.135, dur = 0.072;
      const mix = this.createVocalChain(ctx, dest, pan, { t0, dur, gain: 0.19 * v, lfoFreq: 50 * p, bpF0: 980 * p, bpF1: 1320 * p, bpQ: 3.8, hpFreq: 520 });
      this.spawnCarrier(ctx, mix, { type: "triangle", f0: 960 * p, f1: 1260 * p, t0, dur, gain: 1.0 });
      this.spawnCarrier(ctx, mix, { type: "sine", f0: 1920 * p, f1: 2480 * p, t0, dur, gain: 0.4 });
    }
  }

  /** Plays delicate four-pulse Vietnamese nighttime cricket trills. */
  static playCricketChirp(ctx, dest, v, pan = 0) {
    const p = 0.94 + Math.random() * 0.14;
    [0, 0.052, 0.104, 0.156].forEach((d) => S.tone(ctx, { f0: 4150 * p, f1: 4020 * p, dur: 0.036, gain: 0.068 * v, delay: d, dest, pan }));
  }

  /** Plays 3 natural Vietnamese village songbird phrases (chao mao warble, swallow twitter, garden trill). */
  static playBirdChirp(ctx, dest, v, pan = 0) {
    const p = 0.90 + Math.random() * 0.22, phrase = Math.floor(Math.random() * 3);
    if (phrase === 0) {
      [[2250, 2980, 0.065, 0], [2650, 3350, 0.075, 0.085], [2420, 3150, 0.09, 0.175]].forEach(([f0, f1, dur, d]) =>
        S.tone(ctx, { f0: f0 * p, f1: f1 * p, dur, gain: 0.11 * v, delay: d, dest, pan }));
    } else if (phrase === 1) {
      S.tone(ctx, { f0: 2900 * p, f1: 3750 * p, dur: 0.055, gain: 0.10 * v, dest, pan });
      S.tone(ctx, { f0: 3200 * p, f1: 2450 * p, dur: 0.070, gain: 0.095 * v, delay: 0.075, dest, pan });
    } else {
      [0, 0.058, 0.116, 0.174].forEach((d, idx) =>
        S.tone(ctx, { f0: (2500 + idx * 140) * p, f1: (2850 + idx * 160) * p, dur: 0.044, gain: 0.09 * v, delay: d, dest, pan }));
    }
  }

  /** Plays gentle pure-sine pond & river water ripples along the shore without white noise hiss. */
  static playWaterLap(ctx, dest, v, pan = 0) {
    const p = 0.92 + Math.random() * 0.16;
    S.droplet(ctx, { f0: 340 * p, f1: 510 * p, dur: 0.055, gain: 0.07 * v, dest, pan });
    S.droplet(ctx, { f0: 460 * p, f1: 660 * p, dur: 0.052, gain: 0.06 * v, delay: 0.09, dest, pan });
  }
}
