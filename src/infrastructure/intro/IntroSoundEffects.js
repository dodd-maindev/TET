import { BusEngineSoundSynthesizer } from "./BusEngineSoundSynthesizer.js";
import { CityAmbienceSynthesizer } from "./CityAmbienceSynthesizer.js";
import { IntroVoiceNarrator } from "./IntroVoiceNarrator.js";

/**
 * Orchestrates city ambience, bus engine, horn, door hiss, and Vietnamese driver voiceovers.
 */
export class IntroSoundEffects {
  /** Initializes Web Audio synthesizers and the Vietnamese speech narrator. */
  constructor() {
    this.ctx = null;
    this.engine = new BusEngineSoundSynthesizer();
    this.cityAmbience = new CityAmbienceSynthesizer();
    this.narrator = new IntroVoiceNarrator();
  }

  /** Ensures the Web AudioContext is created and resumed. */
  ensureContext() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  /** Plays a warm dual-tone intercity bus horn ("Bip! Bip!"). */
  playBusHorn() {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    for (const [start, dur] of [[0, 0.28], [0.38, 0.42]]) {
      for (const freq of [232, 292]) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now + start);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(780, now + start);

        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.linearRampToValueAtTime(0.14, now + start + 0.03);
        gain.gain.setValueAtTime(0.14, now + start + dur - 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);

        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      }
    }
  }

  /** Plays a realistic pneumatic air-brake / sliding bus door hiss ("Xiii..."). */
  playDoorHiss() {
    const ctx = this.ensureContext();
    const duration = 0.75;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  }

  /** Updates continuous diesel bus engine & road sound based on proximity (0-1) and speed (0-1). */
  updateEngine(proximity, speedNorm, cabinDucking = 1.0) {
    this.engine.update(this.ensureContext(), proximity, speedNorm, cabinDucking);
  }

  /** Updates evening city street ambience (rustle & distant traffic); 0 mutes outside sound. */
  updateCityAmbience(level) {
    this.cityAmbience.update(this.ensureContext(), level);
  }

  /** Speaks a scheduled Vietnamese line aloud once (driver or player). */
  speakOnce(key, text, role) {
    this.narrator.speakOnce(key, text, role);
  }

  /** Stops all continuous intro audio and queued speech cleanly. */
  stopAll() {
    this.narrator.stopAll();
    if (this.ctx) { this.engine.stop(this.ctx); this.cityAmbience.stop(this.ctx); }
  }
}
