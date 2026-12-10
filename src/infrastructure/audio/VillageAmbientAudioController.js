import { tetSfx } from "./TetSoundEffectService.js";
import { SpatialAudioProximityCalculator as Spatial } from "./SpatialAudioProximityCalculator.js";
import { ContinuousRiverAudioStream } from "./ContinuousRiverAudioStream.js";

/**
 * Triggers distance-attenuated, stereo-panned nature, flowing river, bird, chorus & TV soundscapes.
 */
export class VillageAmbientAudioController {
  /** Initializes staggered timers and continuous flowing river audio stream. */
  constructor() {
    this.natureT = 1.2; this.waterT = 1.8; this.frogT = 0.85;
    this.nhaiT = 0.40; this.tvT = 2.8; this.pinT = 1.5;
    this.riverStream = new ContinuousRiverAudioStream();
  }

  /** Computes jittered stereo pan around a target directional pan [-0.95..0.95]. */
  jitterPan(pan, spread = 0.18) { return Math.max(-0.95, Math.min(0.95, pan + (Math.random() * 2 - 1) * spread)); }

  /** Updates spatial river rush, habitat-scaled birdsong, frog/nhai/cricket choruses, and TV murmur. */
  update(dt, { playerPose, listenerYaw = 0, isIndoor = false, isNight = false, isSunset = false, tvIsOff = false, hasPinwheel = false } = {}) {
    if (!playerPose || dt <= 0) return;
    const river = Spatial.getRiverSpatial(playerPose, listenerYaw);
    this.riverStream.update(river.proximity, river.pan, isIndoor);
    if (isIndoor) {
      if (!tvIsOff && (this.tvT -= dt) <= 0) { this.tvT = 5.2 + Math.random() * 3.2; tetSfx.play("tv_murmur", 0.8, 3800); }
      return;
    }

    const pond = Spatial.getPondSpatial(playerPose, listenerYaw);
    const bird = Spatial.getBirdSpatial(playerPose, listenerYaw);
    const chorus = Spatial.getChorusSpatial(playerPose, listenerYaw, river);
    const pin = Spatial.getPinwheelSpatial(playerPose, listenerYaw, hasPinwheel);

    if (isNight) {
      this.updateNightChorus(dt, chorus);
    } else if (isSunset) {
      this.updateSunsetChorus(dt, chorus, bird);
    } else {
      if ((this.natureT -= dt) <= 0) {
        const minI = 4.5 - 3.55 * bird.proximity, span = 3.3 - 2.20 * bird.proximity;
        this.natureT = minI + Math.random() * span;
        tetSfx.play("bird_chirp", 0.20 + 0.92 * bird.proximity, 450, this.jitterPan(bird.pan));
      }
      if (pond.proximity > 0.08 && (this.frogT -= dt) <= 0) {
        this.frogT = (4.8 - 2.6 * pond.proximity) + Math.random() * (3.2 - 1.4 * pond.proximity);
        tetSfx.play("frog_croak", 0.16 + 0.72 * pond.proximity, 1600, this.jitterPan(pond.pan));
      }
    }

    const waterCloser = river.proximity >= pond.proximity ? river : pond;
    if (waterCloser.proximity > 0.08 && (this.waterT -= dt) <= 0) {
      this.waterT = (4.2 - 3.1 * waterCloser.proximity) + Math.random() * (2.3 - 1.3 * waterCloser.proximity);
      tetSfx.play("water_lap", 0.18 + 0.85 * waterCloser.proximity, 650, this.jitterPan(waterCloser.pan, 0.22));
    }
    if (pin.proximity > 0.05 && (this.pinT -= dt) <= 0) {
      this.pinT = 2.0 + Math.random() * 1.2;
      tetSfx.play("pinwheel_spin", 0.15 + 0.85 * pin.proximity, 1200, pin.pan);
    }
  }

  /** Drives proximity-scaled overlapping Vietnamese frog, nhai, and cricket choruses at night. */
  updateNightChorus(dt, chorus) {
    const p = chorus.proximity, depth = (base) => (0.28 + 0.72 * p) * (Math.random() < 0.45 ? base + Math.random() * 0.20 : 0.46 + Math.random() * 0.22);
    if ((this.nhaiT -= dt) <= 0) {
      this.nhaiT = (0.95 - 0.52 * p) + Math.random() * (1.15 - 0.55 * p);
      tetSfx.play("nhai_chirp", depth(0.84), 160, this.jitterPan(chorus.pan, 0.35));
    }
    if ((this.frogT -= dt) <= 0) {
      this.frogT = (1.65 - 0.82 * p) + Math.random() * (1.70 - 0.65 * p);
      tetSfx.play("frog_croak", depth(0.86), 240, this.jitterPan(chorus.pan, 0.35));
    }
    if ((this.natureT -= dt) <= 0) {
      this.natureT = (1.9 - 0.75 * p) + Math.random() * (1.6 - 0.5 * p);
      tetSfx.play("cricket_chirp", (0.35 + 0.65 * p) * (0.60 + Math.random() * 0.30), 300, this.jitterPan(chorus.pan, 0.4));
    }
  }

  /** Plays dusk warm-up chorus of crickets, nhai, frogs, and late-afternoon birds scaled by distance. */
  updateSunsetChorus(dt, chorus, bird) {
    const cp = chorus.proximity, bp = bird.proximity;
    if ((this.nhaiT -= dt) <= 0) {
      this.nhaiT = (2.8 - 1.1 * cp) + Math.random() * 1.6;
      tetSfx.play("nhai_chirp", 0.22 + 0.60 * cp, 600, this.jitterPan(chorus.pan, 0.3));
    }
    if ((this.frogT -= dt) <= 0) {
      this.frogT = (3.6 - 1.2 * cp) + Math.random() * 2.0;
      tetSfx.play("frog_croak", 0.22 + 0.62 * cp, 900, this.jitterPan(chorus.pan, 0.3));
    }
    if ((this.natureT -= dt) <= 0) {
      this.natureT = (3.4 - 1.5 * Math.max(cp, bp)) + Math.random() * 1.8;
      if (Math.random() < 0.45 && bp > 0.15) tetSfx.play("bird_chirp", 0.18 + 0.65 * bp, 700, this.jitterPan(bird.pan));
      else tetSfx.play("cricket_chirp", 0.22 + 0.55 * cp, 800, this.jitterPan(chorus.pan, 0.35));
    }
  }
}
