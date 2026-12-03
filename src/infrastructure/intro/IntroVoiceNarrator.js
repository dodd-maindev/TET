/**
 * Speaks Vietnamese intro lines aloud for Bac Tai (bus driver) and the player via Web Speech API.
 */
export class IntroVoiceNarrator {
  /** Preloads available system Vietnamese voices for crisp speech synthesis. */
  constructor() {
    this.spokenKeys = new Set();
    this.synth = window.speechSynthesis || null;
    this.voices = [];
    if (this.synth) {
      const load = () => { this.voices = this.synth.getVoices(); };
      load();
      this.synth.addEventListener?.("voiceschanged", load);
    }
  }

  /** Picks a natural Vietnamese voice, preferring male for the bus driver when available. */
  pickVietnameseVoice(preferMale) {
    const vi = this.voices.filter((v) => v.lang?.toLowerCase().startsWith("vi"));
    if (!vi.length) return null;
    if (preferMale) {
      const male = vi.find((v) => /nam|minh|an|male/i.test(v.name));
      if (male) return male;
    }
    return vi[0];
  }

  /** Speaks a line once at its scheduled cue key; cancels smoothly on skip/end. */
  speakOnce(key, text, role = "driver") {
    if (this.spokenKeys.has(key) || !this.synth) return;
    this.spokenKeys.add(key);

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "vi-VN";
    const voice = this.pickVietnameseVoice(role === "driver");
    if (voice) utter.voice = voice;
    utter.pitch = role === "driver" ? 0.84 : 1.08;
    utter.rate = role === "driver" ? 0.96 : 1.02;
    utter.volume = 0.92;
    this.synth.speak(utter);
  }

  /** Stops any active or queued speech immediately when the intro ends or is skipped. */
  stopAll() {
    this.synth?.cancel();
  }
}
