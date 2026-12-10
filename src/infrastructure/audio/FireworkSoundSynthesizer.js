import { tetSfx } from "./TetSoundEffectService.js";
import { FireworkBurstAudioHelper } from "./FireworkBurstAudioHelper.js";

/**
 * Procedural Web Audio synthesizer separating authentic hollow tube mortar launch + receding
 * black-powder comet rush from deep aerial shockwave detonations & secondary sub-shell pops.
 */
export class FireworkSoundSynthesizer {
  /** Initializes reusable noise buffer cache and continuous sparkler loop handles. */
  constructor() { this.noiseBuf = null; this.sparklerNodes = null; }

  /** Lazily generates one shared 2-second white-noise buffer reused across all firework voices. */
  getNoiseBuffer(ctx) {
    if (this.noiseBuf && this.noiseBuf.sampleRate === ctx.sampleRate) return this.noiseBuf;
    const len = Math.floor(ctx.sampleRate * 2.0), buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf; return buf;
  }

  /** Creates and starts a filtered noise voice routed to destination without code duplication. */
  playFilteredNoise(ctx, type, freqStart, freqEnd, q, t0, dur, peakGain, fadeIn = 0.02) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.getNoiseBuffer(ctx); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd !== freqStart) f.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.001, peakGain), t0 + fadeIn);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t0); src.stop(t0 + dur + 0.02);
  }

  /** Plays delicate braided-fuse sizzle when igniting ground boxes. */
  playFuseFizz(duration = 1.4) {
    const ctx = tetSfx.ensureContext(); if (!ctx) return;
    this.playFilteredNoise(ctx, "bandpass", 5200, 5200, 2.0, ctx.currentTime, duration, 0.08 * tetSfx.getMasterVolume(), 0.08);
  }

  /** Starts or stops the continuous bright titanium sparkler crackle loop. */
  setSparklerActive(active) {
    if (active && !this.sparklerNodes) {
      const ctx = tetSfx.ensureContext(); if (!ctx) return;
      const now = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = this.getNoiseBuffer(ctx); src.loop = true; f.type = "highpass"; f.frequency.value = 4600;
      g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.065 * tetSfx.getMasterVolume(), now + 0.2);
      src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(now);
      this.sparklerNodes = { src, g };
    } else if (!active && this.sparklerNodes) {
      try { this.sparklerNodes.src.stop(); } catch { /* already stopped */ }
      this.sparklerNodes = null;
    }
  }

  /** Plays dry hollow Z121 paper-tube pop + short receding powder tail rush. */
  playZ121Launch(flightT = 0.9) {
    const ctx = tetSfx.ensureContext(); if (!ctx) return;
    const now = ctx.currentTime, vol = tetSfx.getMasterVolume(), dur = Math.min(0.75, flightT * 0.78);
    const osc = ctx.createOscillator(), og = ctx.createGain();
    osc.type = "sine"; osc.frequency.setValueAtTime(190, now); osc.frequency.exponentialRampToValueAtTime(72, now + 0.09);
    og.gain.setValueAtTime(0.24 * vol, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
    osc.connect(og); og.connect(ctx.destination); osc.start(now); osc.stop(now + 0.11);
    this.playFilteredNoise(ctx, "bandpass", 1350, 650, 1.2, now, dur, 0.14 * vol, 0.025);
  }

  /** Plays dry hollow mortar kick + Doppler-receding black-powder comet rush (zero cartoon sine tone). */
  playShellLaunch(flightT = 1.25) {
    const ctx = tetSfx.ensureContext(); if (!ctx) return;
    const now = ctx.currentTime, vol = tetSfx.getMasterVolume(), dur = Math.max(0.60, flightT * 0.84);
    const kick = ctx.createOscillator(), kg = ctx.createGain();
    kick.type = "sine"; kick.frequency.setValueAtTime(135, now); kick.frequency.exponentialRampToValueAtTime(44, now + 0.11);
    kg.gain.setValueAtTime(0.38 * vol, now); kg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    kick.connect(kg); kg.connect(ctx.destination); kick.start(now); kick.stop(now + 0.13);
    this.playFilteredNoise(ctx, "bandpass", 340, 340, 1.4, now, 0.075, 0.34 * vol, 0.006);
    this.playFilteredNoise(ctx, "bandpass", 1650, 560, 1.1, now + 0.015, dur, 0.18 * vol, 0.025);
    this.playFilteredNoise(ctx, "highpass", 3400, 3400, 0.7, now + 0.02, dur * 0.9, 0.045 * vol, 0.04);
  }

  /** Plays deep aerial detonation shockwave + thunder roll echoes. */
  playShellBurst(tier = "medium", delaySec = 0.11) {
    const ctx = tetSfx.ensureContext(); if (!ctx) return;
    FireworkBurstAudioHelper.playAerialBoom(ctx, this.getNoiseBuffer(ctx), tier, delaySec, tetSfx.getMasterVolume());
  }

  /** Plays crisp secondary mid-air sub-shell pop for Tier 4 double-break cascades. */
  playSubShellBurst() {
    const ctx = tetSfx.ensureContext(); if (!ctx) return;
    FireworkBurstAudioHelper.playSubShellPop(ctx, this.getNoiseBuffer(ctx), tetSfx.getMasterVolume());
  }
}

export const fireworkSfx = new FireworkSoundSynthesizer();
