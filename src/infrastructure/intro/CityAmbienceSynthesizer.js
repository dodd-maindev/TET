/**
 * Synthesizes warm evening city ambience (urban traffic hum, breeze rustle, distant cars) via Web Audio.
 */
export class CityAmbienceSynthesizer {
  /** Initializes unstarted city ambience audio nodes. */
  constructor() {
    this.started = false;
    this.masterGain = null;
    this.sources = [];
    this.nextWhooshTime = 0;
  }

  /** Starts continuous layered city breeze rustle and distant urban hum. */
  start(ctx) {
    if (this.started) return;
    this.started = true;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(ctx.destination);

    // 1. Distant city traffic hum (warm low-passed pink-ish noise)
    const humBuf = this.createNoiseBuffer(ctx, 3, true);
    const humSrc = ctx.createBufferSource();
    humSrc.buffer = humBuf; humSrc.loop = true;
    const humFilter = ctx.createBiquadFilter();
    humFilter.type = "lowpass"; humFilter.frequency.value = 260;
    const humGain = ctx.createGain(); humGain.gain.value = 0.22;
    humSrc.connect(humFilter).connect(humGain).connect(this.masterGain);

    // 2. Gentle evening street/leaf rustle ("xào xạc" band-passed breeze)
    const rustleBuf = this.createNoiseBuffer(ctx, 3, false);
    const rustleSrc = ctx.createBufferSource();
    rustleSrc.buffer = rustleBuf; rustleSrc.loop = true;
    const rustleFilter = ctx.createBiquadFilter();
    rustleFilter.type = "bandpass"; rustleFilter.frequency.value = 1150; rustleFilter.Q.value = 0.9;
    const rustleGain = ctx.createGain(); rustleGain.gain.value = 0.055;
    rustleSrc.connect(rustleFilter).connect(rustleGain).connect(this.masterGain);

    humSrc.start(); rustleSrc.start();
    this.sources.push(humSrc, rustleSrc);
  }

  /** Creates a 3-second noise buffer (brownian-smoothed when warm=true). */
  createNoiseBuffer(ctx, seconds, warm) {
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = warm ? (last + 0.03 * white) / 1.03 : white;
      data[i] = warm ? last * 3.2 : white;
    }
    return buf;
  }

  /** Updates city ambience volume (0-1) and triggers occasional distant passing car whoosh. */
  update(ctx, targetLevel) {
    if (!this.started) this.start(ctx);
    const now = ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(Math.max(0.0001, targetLevel * 0.55), now, 0.14);

    if (targetLevel > 0.3 && now >= this.nextWhooshTime) {
      this.nextWhooshTime = now + 4.5 + Math.random() * 4.5;
      this.triggerDistantCarWhoosh(ctx, now);
    }
  }

  /** Plays a soft distant passing motorbike/car swoosh in the city evening. */
  triggerDistantCarWhoosh(ctx, now) {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 1.4, true);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass"; filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.65);
    filter.frequency.exponentialRampToValueAtTime(180, now + 1.35);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.55);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

    src.connect(filter).connect(gain).connect(this.masterGain);
    src.start(now);
  }

  /** Stops all city ambience oscillators/buffers cleanly. */
  stop(ctx) {
    if (!this.started || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    setTimeout(() => {
      for (const s of this.sources) { try { s.stop(); } catch (_) {} }
      this.sources = []; this.started = false;
    }, 350);
  }
}
