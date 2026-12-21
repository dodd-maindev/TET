import { TetSoundSynthesizers as S } from "./TetSoundSynthesizers.js";
import { TetNatureSoundSynthesizer as N } from "./TetNatureSoundSynthesizer.js";

/**
 * Synthesizes crisp percussive footsteps, clean UI/prop cues, and delegates countryside nature SFX.
 */
export class TetExtraSoundRecipes {
  /** Dispatches extended SFX sound recipes onto the destination audio bus with zero air hiss. */
  static play(ctx, dest, id, v, pan = 0) {
    const p = 0.92 + Math.random() * 0.16;
    if (id === "banyan_ceramic_impact") {
      S.thudNoise(ctx, { filterType: "bandpass", f0: 2600, q: .75, dur: .075, gain: .46 * v, dest, pan });
      S.tap(ctx, { f0: 390, dur: .102, gain: .25 * v, dest, pan });
      for (const [f0, dur, gain] of [[1325, .31, .24], [2170, .23, .20], [3430, .17, .14]]) {
        S.tap(ctx, { f0, dur, gain: gain * v, dest, pan });
      }
      S.tap(ctx, { f0: 1980, dur: .16, gain: .14 * v, delay: .093, dest, pan });
      S.thudNoise(ctx, { filterType: "highpass", f0: 2200, dur: .056, gain: .175 * v, delay: .11, dest, pan });
    }
    else if (id === "step_tile") { S.tap(ctx, { f0: 460 * p, dur: 0.018, gain: 0.14 * v, dest, pan }); S.tap(ctx, { f0: 190 * p, dur: 0.022, gain: 0.16 * v, dest, pan }); }
    else if (id === "step_brick") { S.tap(ctx, { f0: 132 * p, dur: 0.024, gain: 0.20 * v, dest, pan }); S.tap(ctx, { f0: 290 * p, dur: 0.016, gain: 0.10 * v, dest, pan }); }
    else if (id === "step_grass") { S.tap(ctx, { f0: 105 * p, dur: 0.022, gain: 0.13 * v, dest, pan }); S.tap(ctx, { f0: 240 * p, dur: 0.018, gain: 0.07 * v, delay: 0.012, dest, pan }); }
    else if (id === "step_wood" || id === "boat_step") { S.tap(ctx, { f0: 185 * p, dur: 0.036, gain: 0.24 * v, dest, pan }); S.tap(ctx, { f0: 310 * p, dur: 0.024, gain: 0.12 * v, dest, pan }); }
    else if (id === "jump_takeoff") { S.droplet(ctx, { f0: 240, f1: 420, dur: 0.055, gain: 0.14 * v, dest, pan }); }
    else if (id === "jump_land") { S.tap(ctx, { f0: 120, dur: 0.038, gain: 0.24 * v, dest, pan }); S.tap(ctx, { f0: 230, dur: 0.024, gain: 0.12 * v, dest, pan }); }
    else if (id === "chair_sit") { S.tap(ctx, { f0: 220, dur: 0.035, gain: 0.14 * v, dest, pan }); S.tap(ctx, { f0: 165, dur: 0.032, gain: 0.10 * v, delay: 0.04, dest, pan }); }
    else if (id === "ui_drawer" || id === "map_rustle" || id === "album_save") { S.tap(ctx, { f0: 620, f1: 780, dur: 0.03, gain: 0.12 * v, dest, pan }); }
    else if (id === "day_night_chime") { S.pentatonicChime(ctx, [659.25, 987.77], 0.065, 0.34, 0.16 * v, dest, pan); }
    else if (id === "overview_whoosh") { S.pentatonicChime(ctx, [440, 659.25], 0.055, 0.22, 0.12 * v, dest, pan); }
    else if (id === "escort_call") { S.pentatonicChime(ctx, [587.33, 783.99], 0.07, 0.22, 0.16 * v, dest, pan); }
    else if (id === "firework_bonus") { S.droplet(ctx, { f0: 520, f1: 1320, dur: 0.10, gain: 0.14 * v, dest, pan }); S.pentatonicChime(ctx, [880, 1174.66, 1567.98], 0.055, 0.28, 0.16 * v, dest, pan); }
    else if (id === "faucet_turn") { S.tap(ctx, { f0: 680, dur: 0.026, gain: 0.14 * v, dest, pan }); S.droplet(ctx, { f0: 700, f1: 1120, dur: 0.04, gain: 0.10 * v, delay: 0.04, dest, pan }); }
    else if (id === "soap_scrub") { S.droplet(ctx, { f0: 900, f1: 1420, dur: 0.036, gain: 0.10 * v, dest, pan }); }
    else if (id === "suitcase_roll") { S.tap(ctx, { f0: 195, dur: 0.03, gain: 0.12 * v, dest, pan }); S.tap(ctx, { f0: 215, dur: 0.03, gain: 0.10 * v, delay: 0.06, dest, pan }); }
    else if (id === "market_wrong") { S.tap(ctx, { f0: 240, f1: 185, dur: 0.08, gain: 0.16 * v, dest, pan }); }
    else if (id === "pinwheel_pick") { S.pentatonicChime(ctx, [783.99, 1046.5], 0.045, 0.17, 0.16 * v, dest, pan); }
    else if (id === "pinwheel_spin") { S.tap(ctx, { f0: 960, dur: 0.018, gain: 0.05 * v, dest, pan }); S.tap(ctx, { f0: 1180, dur: 0.018, gain: 0.05 * v, delay: 0.09, dest, pan }); }
    else if (id === "flower_vase") { S.tap(ctx, { f0: 1320, dur: 0.055, gain: 0.14 * v, dest, pan }); S.droplet(ctx, { f0: 840, f1: 1280, dur: 0.042, gain: 0.10 * v, delay: 0.04, dest, pan }); }
    else if (id === "bamboo_pickup" || id === "bamboo_drop") { S.tap(ctx, { f0: 290, dur: 0.042, gain: 0.20 * v, dest, pan }); S.tap(ctx, { f0: 220, dur: 0.036, gain: 0.16 * v, delay: 0.045, dest, pan }); }
    else if (id === "rope_tie") { S.tap(ctx, { f0: 320, dur: 0.028, gain: 0.14 * v, dest, pan }); S.tap(ctx, { f0: 440, dur: 0.022, gain: 0.10 * v, delay: 0.04, dest, pan }); }
    else if (id === "lime_sprinkle") { S.tap(ctx, { f0: 1080, dur: 0.022, gain: 0.10 * v, dest, pan }); S.tap(ctx, { f0: 1340, dur: 0.020, gain: 0.08 * v, delay: 0.05, dest, pan }); }
    else if (id === "bird_chirp") { N.playBirdChirp(ctx, dest, v, pan); }
    else if (id === "cricket_chirp") { N.playCricketChirp(ctx, dest, v, pan); }
    else if (id === "water_lap") { N.playWaterLap(ctx, dest, v, pan); }
    else if (id === "frog_croak") { N.playFrogCroak(ctx, dest, v, pan); }
    else if (id === "nhai_chirp") { N.playNhaiChirp(ctx, dest, v, pan); }
    else if (id === "tv_murmur") { S.pentatonicChime(ctx, [523.25, 659.25, 783.99], 0.12, 0.28, 0.075 * v, dest, pan); }
  }
}
