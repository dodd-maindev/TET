/**
 * Manages looping chapter background music with smooth fade-in / fade-out transitions.
 */
export class VillageMusicController {
  /** Initializes the chapter BGM audio element pointing to Day 22 Tet Homecoming. */
  constructor(trackUrl = "/music/chapter/day_22/Tet Homecoming.mp3") {
    this.defaultUrl = encodeURI(trackUrl);
    this.audio = new Audio(this.defaultUrl);
    this.audio.loop = true;
    this.audio.volume = 0.5;
    this.fadeTimer = null;
  }

  /** Smoothly starts the current chapter BGM track (Tet Homecoming right after disembarking). */
  start(trackUrl = null, targetVolume = 0.5, fadeMs = 1200) {
    clearInterval(this.fadeTimer);
    if (trackUrl) { this.audio.pause(); this.audio = new Audio(encodeURI(trackUrl)); this.audio.loop = true; }
    this.audio.currentTime = 0; this.audio.volume = 0.02;
    this.audio.play().catch(() => {});
    const steps = 20, stepVal = (targetVolume - 0.02) / steps;
    let i = 0;
    this.fadeTimer = setInterval(() => {
      i += 1; this.audio.volume = Math.min(targetVolume, 0.02 + stepVal * i);
      if (i >= steps) clearInterval(this.fadeTimer);
    }, Math.max(20, fadeMs / steps));
  }

  /** Smoothly fades out and pauses the currently playing BGM track. */
  fadeOut(fadeMs = 1400) {
    clearInterval(this.fadeTimer);
    const startVol = this.audio.volume, steps = 20;
    let i = 0;
    this.fadeTimer = setInterval(() => {
      i += 1; this.audio.volume = Math.max(0, startVol * (1 - i / steps));
      if (i >= steps) { clearInterval(this.fadeTimer); this.audio.pause(); }
    }, Math.max(20, fadeMs / steps));
  }

  /** Immediately stops and resets the village background music. */
  stop() {
    clearInterval(this.fadeTimer);
    this.audio.pause(); this.audio.currentTime = 0;
  }
}
