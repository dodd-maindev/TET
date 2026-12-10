/**
 * Procedural Web Audio synthesizer helper dedicated to aerial shell shockwave booms,
 * rolling thunder echoes, and crisp Tier 4 secondary sub-shell mid-air pops.
 */
export class FireworkBurstAudioHelper {
  /** Plays deep aerial detonation shockwave, thunder roll echoes & subtle trailing crackles. */
  static playAerialBoom(ctx, noiseBuf, tier, delaySec, masterVol) {
    const t0 = ctx.currentTime + delaySec;
    const scale = tier === "grand" ? 1.25 : tier === "low" ? 0.45 : 0.95;
    const vol = masterVol * scale;

    const sub = ctx.createOscillator(), sg = ctx.createGain();
    sub.type = "triangle";
    sub.frequency.setValueAtTime(tier === "low" ? 150 : 128, t0);
    sub.frequency.exponentialRampToValueAtTime(34, t0 + 0.30);
    sg.gain.setValueAtTime(0.38 * vol, t0);
    sg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
    sub.connect(sg); sg.connect(ctx.destination);
    sub.start(t0); sub.stop(t0 + 0.35);

    const crack = ctx.createBufferSource(), cf = ctx.createBiquadFilter(), cg = ctx.createGain();
    crack.buffer = noiseBuf; cf.type = "bandpass"; cf.Q.value = 0.85;
    cf.frequency.setValueAtTime(780, t0);
    cf.frequency.exponentialRampToValueAtTime(140, t0 + 0.085);
    cg.gain.setValueAtTime(0.42 * vol, t0);
    cg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
    crack.connect(cf); cf.connect(cg); cg.connect(ctx.destination);
    crack.start(t0); crack.stop(t0 + 0.12);

    for (const [dt, amp, freq, dur] of [[0.04, 0.28, 420, 0.42], [0.24, 0.14, 300, 0.48], [0.52, 0.07, 210, 0.50]]) {
      const ns = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), ng = ctx.createGain();
      ns.buffer = noiseBuf; lp.type = "lowpass"; lp.frequency.value = freq;
      ng.gain.setValueAtTime(amp * vol, t0 + dt);
      ng.gain.exponentialRampToValueAtTime(0.001, t0 + dt + dur);
      ns.connect(lp); lp.connect(ng); ng.connect(ctx.destination);
      ns.start(t0 + dt); ns.stop(t0 + dt + dur + 0.02);
    }

    const pops = tier === "low" ? 3 : tier === "grand" ? 8 : 5;
    for (let i = 0; i < pops; i++) {
      const pt = t0 + 0.30 + i * 0.11 + Math.random() * 0.06;
      const ps = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), pg = ctx.createGain();
      ps.buffer = noiseBuf; bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 1.6;
      pg.gain.setValueAtTime(0.028 * vol, pt);
      pg.gain.exponentialRampToValueAtTime(0.001, pt + 0.022);
      ps.connect(bp); bp.connect(pg); pg.connect(ctx.destination);
      ps.start(pt); ps.stop(pt + 0.025);
    }
  }

  /** Plays crisp mid-air secondary sub-shell pop for Tier 4 double-break finale cascades. */
  static playSubShellPop(ctx, noiseBuf, masterVol) {
    const t0 = ctx.currentTime, vol = masterVol * 0.72;
    const osc = ctx.createOscillator(), og = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(240, t0);
    osc.frequency.exponentialRampToValueAtTime(78, t0 + 0.11);
    og.gain.setValueAtTime(0.24 * vol, t0);
    og.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
    osc.connect(og); og.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + 0.13);

    const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    ns.buffer = noiseBuf; bp.type = "bandpass"; bp.frequency.value = 1550; bp.Q.value = 1.4;
    ng.gain.setValueAtTime(0.18 * vol, t0);
    ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.055);
    ns.connect(bp); bp.connect(ng); ng.connect(ctx.destination);
    ns.start(t0); ns.stop(t0 + 0.06);
  }
}
