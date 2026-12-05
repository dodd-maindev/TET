const DEFAULT_PLAYLIST = [
  "/music/chapter/day_22/Tet Homecoming.mp3",
  "/music/chapter/day_22/moonlit_lullaby.mp3",
];

/**
 * Manages alternating chapter background music with smooth fade-in / fade-out crossfades.
 */
export class VillageMusicController {
  /** Initializes the alternating two-track playlist starting on Tet Homecoming. */
  constructor(tracks = DEFAULT_PLAYLIST) {
    this.tracks = (Array.isArray(tracks) ? tracks : [tracks]).map((u) => encodeURI(u));
    this.trackIndex = 0; this.targetVolume = 0.5;
    this.isPlaying = false; this.isSwitching = false; this.fadeTimer = null;
    this.audio = this.createAudioElement(this.tracks[0]);
  }

  /** Creates a non-looping Audio element wired to crossfade automatically to the next track. */
  createAudioElement(url) {
    const audio = new Audio(url);
    audio.loop = false; audio.preload = "auto"; audio.volume = 0;
    audio.addEventListener("timeupdate", () => {
      if (this.isPlaying && !this.isSwitching && this.tracks.length > 1 && audio.duration > 6 && audio.duration - audio.currentTime <= 2.4) {
        this.advanceTrack(1800);
      }
    });
    audio.addEventListener("ended", () => {
      if (this.isPlaying && !this.isSwitching) this.advanceTrack(1200);
    });
    return audio;
  }

  /** Smoothly starts or resumes the alternating playlist from the given track or current index. */
  start(trackUrl = null, targetVolume = null, fadeMs = 1400) {
    clearInterval(this.fadeTimer);
    if (typeof targetVolume === "number") this.targetVolume = Math.max(0, Math.min(1, targetVolume));
    if (trackUrl) {
      const encoded = encodeURI(trackUrl), found = this.tracks.indexOf(encoded);
      this.trackIndex = found >= 0 ? found : 0;
      this.audio.pause();
      this.audio = this.createAudioElement(encoded);
    }
    this.isPlaying = true; this.isSwitching = false;
    this.audio.currentTime = 0; this.audio.volume = 0.02;
    this.audio.play().catch(() => {});
    this.fadeTo(this.targetVolume, fadeMs);
  }

  /** Updates persistent target volume and applies it live without resetting across track swaps. */
  setVolume(volume) {
    this.targetVolume = Math.max(0, Math.min(1, volume));
    clearInterval(this.fadeTimer);
    if (this.audio) this.audio.volume = this.targetVolume;
  }

  /** Crossfades smoothly out of the current track and into the next track in the playlist. */
  advanceTrack(fadeMs = 1600) {
    if (!this.isPlaying || this.isSwitching) return;
    this.isSwitching = true;
    this.fadeTo(0, fadeMs * 0.5, () => {
      this.audio.pause();
      if (!this.isPlaying) { this.isSwitching = false; return; }
      this.trackIndex = (this.trackIndex + 1) % this.tracks.length;
      this.audio = this.createAudioElement(this.tracks[this.trackIndex]);
      this.audio.currentTime = 0; this.audio.volume = 0.02;
      this.audio.play().catch(() => {});
      this.isSwitching = false;
      this.fadeTo(this.targetVolume, fadeMs * 0.5);
    });
  }

  /** Interpolates audio volume smoothly toward goalVol over durationMs and invokes optional callback. */
  fadeTo(goalVol, durationMs = 1200, onDone = null) {
    clearInterval(this.fadeTimer);
    const startVol = this.audio.volume, steps = Math.max(8, Math.min(20, Math.round(durationMs / 40)));
    let i = 0;
    this.fadeTimer = setInterval(() => {
      i += 1;
      this.audio.volume = Math.max(0, Math.min(1, startVol + (goalVol - startVol) * (i / steps)));
      if (i >= steps) { clearInterval(this.fadeTimer); onDone?.(); }
    }, Math.max(20, durationMs / steps));
  }

  /** Smoothly fades out and pauses the currently playing BGM track. */
  fadeOut(fadeMs = 1400) { this.isPlaying = false; this.isSwitching = false; this.fadeTo(0, fadeMs, () => this.audio.pause()); }

  /** Immediately stops and resets the village background music. */
  stop() { clearInterval(this.fadeTimer); this.isPlaying = false; this.isSwitching = false; this.audio.pause(); this.audio.currentTime = 0; }
}
