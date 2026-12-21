import { TetSoundSynthesizers as S } from "./TetSoundSynthesizers.js";
import { TetExtraSoundRecipes } from "./TetExtraSoundRecipes.js";

/**
 * Provides clean acoustic Web Audio SFX routed through a master gain & compressor bus.
 */
class TetSoundEffectService {
  /** Initializes persisted SFX volume, compressor bus state, cooldowns, and gesture unlock. */
  constructor() {
    this.ctx = null; this.masterGain = null; this.compressor = null;
    this.enabled = true; this.lastAt = new Map();
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("tet_sfx_vol") : null;
    this.masterVol = saved !== null ? Math.max(0, Math.min(1, Number(saved))) : 0.85;
    this.bindGestureUnlock();
  }

  /** Registers passive one-time gesture listeners so AudioContext unlocks on first user action. */
  bindGestureUnlock() {
    if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
    const unlock = () => {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === "running") {
        ["pointerdown", "keydown", "touchstart"].forEach((ev) => window.removeEventListener(ev, unlock, true));
      }
    };
    ["pointerdown", "keydown", "touchstart"].forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  }

  /** Lazily initializes the shared AudioContext, master gain + compressor bus, and resumes playback. */
  ensureContext() {
    if (!this.enabled || this.masterVol <= 0.001 || typeof window === "undefined") return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) {
      const ctx = this.ctx = new AC(), t = ctx.currentTime;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.masterVol * 1.95, t);
      this.compressor = ctx.createDynamicsCompressor();
      Object.entries({ threshold: -10, knee: 16, ratio: 6, attack: 0.004, release: 0.14 }).forEach(([k, val]) => this.compressor[k].setValueAtTime(val, t));
      this.masterGain.connect(this.compressor).connect(ctx.destination);
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  /** Enables or disables all gameplay sound effects globally. */
  setEnabled(on) { this.enabled = Boolean(on); }
  /** Returns normalized [0..1] master SFX volume level. */
  getMasterVolume() { return this.masterVol; }
  /** Updates and persists normalized [0..1] master SFX volume level live on the bus gain node. */
  setMasterVolume(vol) {
    this.masterVol = Math.max(0, Math.min(1, Number(vol) || 0));
    if (typeof localStorage !== "undefined") localStorage.setItem("tet_sfx_vol", String(this.masterVol));
    if (this.masterGain && this.ctx) this.masterGain.gain.setValueAtTime(this.masterVol * 1.95, this.ctx.currentTime);
  }

  /** Plays a named Tet SFX with optional volume scale, cooldown throttling, and stereo pan. */
  play(id, vol = 1, cooldownMs = 55, pan = 0) {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - (this.lastAt.get(id) || 0) < cooldownMs) return;
    this.lastAt.set(id, now);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const v = Math.max(0.05, Math.min(1.8, vol));
    try { this.dispatchSound(ctx, this.masterGain || ctx.destination, id, v, pan); } catch (_) {}
  }

  /** Synthesizes clean acoustic gameplay cues onto the master bus or delegates extended IDs. */
  dispatchSound(ctx, dest, id, v, pan = 0) {
    if (id === "ui_click") { S.tap(ctx, { f0: 720, f1: 880, dur: 0.032, gain: 0.14 * v, dest, pan }); }
    else if (id === "ui_choice") { S.pentatonicChime(ctx, [523.25, 659.25], 0.045, 0.16, 0.15 * v, dest, pan); }
    else if (id === "banyan_bell") { S.pentatonicChime(ctx, [1734, 1420, 1734], .09, .25, .09 * v, dest, pan); }
    else if (id === "banyan_whistle") {
      const notes = [784, 880, 988, 880, 784, 659, 784, 659, 587];
      notes.forEach((f0, i) => S.tone(ctx, { f0, f1: f0 * .99, dur: .12, gain: .10 * v, delay: i * .145, dest, pan }));
    }
    else if (id === "quest_done") { S.pentatonicChime(ctx, [523.25, 659.25, 783.99, 1046.5], 0.075, 0.36, 0.18 * v, dest, pan); }
    else if (id === "door_open" || id === "wardrobe_open") { S.tap(ctx, { f0: 240, dur: 0.038, gain: 0.18 * v, dest, pan }); S.tap(ctx, { f0: 340, dur: 0.032, gain: 0.14 * v, delay: 0.055, dest, pan }); }
    else if (id === "door_close") { S.tap(ctx, { f0: 210, dur: 0.042, gain: 0.20 * v, dest, pan }); S.tap(ctx, { f0: 150, dur: 0.035, gain: 0.15 * v, delay: 0.025, dest, pan }); }
    else if (id === "water_wash") { S.droplet(ctx, { f0: 720, f1: 1240, dur: 0.048, gain: 0.14 * v, dest, pan }); S.droplet(ctx, { f0: 880, f1: 1460, dur: 0.045, gain: 0.12 * v, delay: 0.05, dest, pan }); S.droplet(ctx, { f0: 640, f1: 1080, dur: 0.05, gain: 0.12 * v, delay: 0.10, dest, pan }); }
    else if (id === "tea_pour") { S.droplet(ctx, { f0: 580, f1: 940, dur: 0.055, gain: 0.14 * v, dest, pan }); S.droplet(ctx, { f0: 720, f1: 1160, dur: 0.052, gain: 0.12 * v, delay: 0.06, dest, pan }); S.droplet(ctx, { f0: 650, f1: 1040, dur: 0.055, gain: 0.12 * v, delay: 0.12, dest, pan }); S.tap(ctx, { f0: 1380, dur: 0.036, gain: 0.06 * v, delay: 0.08, dest, pan }); }
    else if (id === "gift_slide") { S.tap(ctx, { f0: 260, dur: 0.032, gain: 0.14 * v, dest, pan }); S.pentatonicChime(ctx, [523.25, 659.25], 0.05, 0.18, 0.11 * v, dest, pan); }
    else if (id === "photo_rustle") { S.tap(ctx, { f0: 660, f1: 820, dur: 0.022, gain: 0.11 * v, dest, pan }); }
    else if (id === "chopstick_pick" || id === "xoi_scoop") { S.tap(ctx, { f0: 540, dur: 0.026, gain: 0.16 * v, dest, pan }); }
    else if (id === "chopstick_serve" || id === "altar_place" || id === "dish_clink" || id === "frame_place") { S.tap(ctx, { f0: 1180, dur: 0.055, gain: 0.14 * v, dest, pan }); S.tap(ctx, { f0: 1760, dur: 0.045, gain: 0.08 * v, delay: 0.022, dest, pan }); }
    else if (id === "incense_light") { S.pentatonicChime(ctx, [659.25, 987.77], 0.10, 0.48, 0.14 * v, dest, pan); }
    else if (id === "tv_toggle" || id === "lamp_click" || id === "shutter_click") { S.tap(ctx, { f0: 920, dur: 0.016, gain: 0.16 * v, dest, pan }); S.tap(ctx, { f0: 480, dur: 0.018, gain: 0.10 * v, delay: 0.014, dest, pan }); }
    else if (id === "bed_rustle" || id === "stove_scrub" || id === "broom_sweep" || id === "brush_stroke") { S.tap(ctx, { f0: 520, f1: 680, dur: 0.026, gain: 0.10 * v, dest, pan }); S.tap(ctx, { f0: 760, f1: 940, dur: 0.024, gain: 0.08 * v, delay: 0.045, dest, pan }); }
    else if (id === "market_pick") { S.pentatonicChime(ctx, [587.33, 880], 0.05, 0.18, 0.16 * v, dest, pan); }
    else if (id === "water_slosh" || id === "carp_splash" || id === "oar_splash" || id === "net_scoop") { S.droplet(ctx, { f0: 280, f1: 620, dur: 0.068, gain: 0.22 * v, dest, pan }); S.droplet(ctx, { f0: 580, f1: 1060, dur: 0.048, gain: 0.14 * v, delay: 0.04, dest, pan }); S.droplet(ctx, { f0: 820, f1: 1360, dur: 0.04, gain: 0.10 * v, delay: 0.08, dest, pan }); }
    else if (id === "bamboo_chop") { S.tap(ctx, { f0: 340, dur: 0.042, gain: 0.24 * v, dest, pan }); S.tap(ctx, { f0: 580, dur: 0.030, gain: 0.15 * v, dest, pan }); }
    else if (id === "bamboo_hoist") { S.pentatonicChime(ctx, [392, 523.25, 659.25], 0.07, 0.24, 0.15 * v, dest, pan); }
    else if (id === "wind_chime") { S.pentatonicChime(ctx, [1046.5, 1318.5, 1567.98], 0.09, 0.48, 0.13 * v, dest, pan); }
    else TetExtraSoundRecipes.play(ctx, dest, id, v, pan);
  }
}

export const tetSfx = new TetSoundEffectService();
