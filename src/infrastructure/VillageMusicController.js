/**
 * Manages looping background music for the main Tet Village gameplay after the intro finishes.
 */
export class VillageMusicController {
  /** Initializes the village BGM audio element pointing to public/music/village_bgm.mp3. */
  constructor(trackUrl = "/music/village_bgm.mp3") {
    this.audio = new Audio(trackUrl);
    this.audio.loop = true;
    this.audio.volume = 0.45;
  }

  /** Starts playing the village background music (gracefully ignored if file is not yet added). */
  start() {
    this.audio.currentTime = 0;
    this.audio.play().catch(() => {});
  }

  /** Stops and resets the village background music. */
  stop() {
    this.audio.pause();
    this.audio.currentTime = 0;
  }
}
