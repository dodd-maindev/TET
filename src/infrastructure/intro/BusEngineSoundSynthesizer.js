/**
 * Synthesizes a continuous diesel bus engine rumble and tire-road roll via Web Audio API.
 */
export class BusEngineSoundSynthesizer {
  /** Initializes unstarted audio node references. */
  constructor() {
    this.started = false;
    this.engineOsc = null;
    this.subOsc = null;
    this.noiseSrc = null;
    this.engineFilter = null;
    this.roadFilter = null;
    this.masterGain = null;
    this.roadGain = null;
  }

  /** Lazily starts the continuous diesel oscillators and looping road-noise buffer. */
  start(ctx) {
    if (this.started) return;
    this.started = true;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(ctx.destination);

    this.engineFilter = ctx.createBiquadFilter();
    this.engineFilter.type = "lowpass";
    this.engineFilter.frequency.value = 140;
    this.engineFilter.Q.value = 2.2;
    this.engineFilter.connect(this.masterGain);

    this.engineOsc = ctx.createOscillator();
    this.engineOsc.type = "sawtooth";
    this.engineOsc.frequency.value = 46;
    const engGain = ctx.createGain();
    engGain.gain.value = 0.45;
    this.engineOsc.connect(engGain).connect(this.engineFilter);

    this.subOsc = ctx.createOscillator();
    this.subOsc.type = "triangle";
    this.subOsc.frequency.value = 23;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.7;
    this.subOsc.connect(subGain).connect(this.engineFilter);

    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;

    this.noiseSrc = ctx.createBufferSource();
    this.noiseSrc.buffer = buf;
    this.noiseSrc.loop = true;
    this.roadFilter = ctx.createBiquadFilter();
    this.roadFilter.type = "lowpass";
    this.roadFilter.frequency.value = 240;
    this.roadGain = ctx.createGain();
    this.roadGain.gain.value = 0.0;
    this.noiseSrc.connect(this.roadFilter).connect(this.roadGain).connect(this.masterGain);

    this.engineOsc.start();
    this.subOsc.start();
    this.noiseSrc.start();
  }

  /** Smoothly adjusts engine volume, pitch, and road rumble based on proximity and speed. */
  update(ctx, proximity, speedNorm, cabinDucking = 1.0) {
    if (!this.started) this.start(ctx);
    const now = ctx.currentTime;
    const clampedProx = Math.max(0, Math.min(1, proximity));
    const clampedSpeed = Math.max(0, Math.min(1, speedNorm));

    const targetVol = (0.008 + Math.pow(clampedProx, 1.8) * (0.14 + clampedSpeed * 0.14)) * cabinDucking;
    const baseFreq = 40 + clampedSpeed * 28;
    const cutoff = 110 + clampedProx * 260 + clampedSpeed * 180;

    this.masterGain.gain.setTargetAtTime(targetVol, now, 0.09);
    this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.12);
    this.subOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.12);
    this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.1);
    this.roadGain.gain.setTargetAtTime(clampedSpeed * 0.42, now, 0.1);
    this.roadFilter.frequency.setTargetAtTime(180 + clampedProx * 420, now, 0.1);
  }

  /** Smoothly silences and stops all engine audio nodes when the intro ends or is skipped. */
  stop(ctx) {
    if (!this.started || !this.masterGain) return;
    const now = ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
    setTimeout(() => {
      try { this.engineOsc?.stop(); this.subOsc?.stop(); this.noiseSrc?.stop(); } catch (_) {}
      this.started = false;
    }, 350);
  }
}
