import { tetSfx } from "./TetSoundEffectService.js";

/**
 * Triggers environmental nature & TV background soundscapes with dense night frog & nhai choruses.
 */
export class VillageAmbientAudioController {
  /** Initializes independent staggered ambient timers so natural sounds breathe cleanly. */
  constructor() {
    this.natureT = 1.2;
    this.waterT = 2.0;
    this.frogT = 0.85;
    this.nhaiT = 0.40;
    this.tvT = 2.8;
    this.pinT = 1.5;
  }

  /** Updates zone-aware daytime birds, dense night frog/nhai/cricket chorus, water, and TV audio. */
  update(dt, { playerPose, isIndoor, isNight, isSunset, tvIsOff, hasPinwheel } = {}) {
    if (!playerPose || dt <= 0) return;
    if (isIndoor) {
      if (!tvIsOff && (this.tvT -= dt) <= 0) {
        this.tvT = 5.2 + Math.random() * 3.2;
        tetSfx.play("tv_murmur", 0.8, 3800);
      }
      return;
    }
    const nearPond = Math.hypot(playerPose.x + 3, playerPose.z - 51.5) < 22.0;
    const nearRiver = Math.hypot(playerPose.x - 43, playerPose.z - 55) < 24.0;
    const nearWater = nearPond || nearRiver;

    if (isNight) {
      this.updateNightChorus(dt, nearWater);
    } else if (isSunset) {
      this.updateSunsetChorus(dt, nearWater);
    } else {
      if ((this.natureT -= dt) <= 0) {
        this.natureT = 3.8 + Math.random() * 3.7;
        tetSfx.play("bird_chirp", 0.85, 2000, Math.random() * 1.4 - 0.7);
      }
      if (nearPond && (this.frogT -= dt) <= 0) {
        this.frogT = 4.2 + Math.random() * 3.3;
        tetSfx.play("frog_croak", 0.78, 2500, Math.random() * 1.4 - 0.7);
      }
    }
    if (nearWater && (this.waterT -= dt) <= 0) {
      this.waterT = 3.5 + Math.random() * 2.7;
      tetSfx.play("water_lap", 0.9, 2500, Math.random() - 0.5);
    }
    const nearPin = (hasPinwheel && Math.hypot(playerPose.x + 2.5, playerPose.z + 8.1) < 6.5) || Math.hypot(playerPose.x + 20.5, playerPose.z + 20.5) < 6.5;
    if (nearPin && (this.pinT -= dt) <= 0) {
      this.pinT = 2.2 + Math.random() * 1.3;
      tetSfx.play("pinwheel_spin", 0.85, 1600);
    }
  }

  /** Drives dense overlapping Vietnamese countryside frog, nhai, and cricket choruses at night. */
  updateNightChorus(dt, nearWater) {
    const depth = (nearBase) => (Math.random() < 0.45 ? nearBase + Math.random() * 0.22 : 0.42 + Math.random() * 0.23);
    if ((this.nhaiT -= dt) <= 0) {
      this.nhaiT = (nearWater ? 0.45 : 0.75) + Math.random() * (nearWater ? 0.65 : 1.05);
      tetSfx.play("nhai_chirp", depth(nearWater ? 0.82 : 0.72), 160, Math.random() * 1.7 - 0.85);
    }
    if ((this.frogT -= dt) <= 0) {
      this.frogT = (nearWater ? 0.85 : 1.35) + Math.random() * (nearWater ? 1.10 : 1.55);
      tetSfx.play("frog_croak", depth(nearWater ? 0.85 : 0.76), 240, Math.random() * 1.6 - 0.8);
    }
    if ((this.natureT -= dt) <= 0) {
      this.natureT = 1.3 + Math.random() * 1.5;
      tetSfx.play("cricket_chirp", 0.55 + Math.random() * 0.35, 300, Math.random() * 1.6 - 0.8);
    }
  }

  /** Plays a gentle dusk warm-up chorus of crickets, nhai, and frogs during late afternoon sunset. */
  updateSunsetChorus(dt, nearWater) {
    if ((this.nhaiT -= dt) <= 0) {
      this.nhaiT = 2.2 + Math.random() * 1.8;
      tetSfx.play("nhai_chirp", nearWater ? 0.75 : 0.55, 600, Math.random() * 1.4 - 0.7);
    }
    if ((this.frogT -= dt) <= 0) {
      this.frogT = 3.2 + Math.random() * 2.3;
      tetSfx.play("frog_croak", nearWater ? 0.8 : 0.58, 900, Math.random() * 1.4 - 0.7);
    }
    if ((this.natureT -= dt) <= 0) {
      this.natureT = 2.8 + Math.random() * 2.0;
      tetSfx.play("cricket_chirp", 0.65, 900, Math.random() * 1.4 - 0.7);
    }
  }
}
