// Approximate syllable timing for the single visible dialogue box. Each
// cue opens and releases one vowel, with silence at sentence boundaries.
let line = null;

export function setSpeechLine(speaker, text = "") {
  if (!speaker) {
    line = null;
    return;
  }
  const tokens = text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .match(/[a-z\u01110-9]+|[,;:]|[.!?\u2026]+/gu) || [];
  const cues = [];
  let time = 0;
  for (const token of tokens) {
    if (/^[,;:.!?\u2026]/.test(token)) {
      time += /^[,;:]/.test(token) ? 0.16 : 0.32;
      continue;
    }
    const vowel = token.match(/[aeiouy]+/)?.[0] || "a";
    const shape = vowel.includes("a") ? "AA" : /[ou]/.test(vowel) ? "OU" : "EE";
    const duration = 0.16 + Math.min(0.15, token.length * 0.022);
    if (/^[bmp]/.test(token)) time += 0.045;
    cues.push({ start: time, duration, shape, strength: 0.62 + 0.05 * Math.min(5, token.length) });
    time += /[mpb]$/.test(token) ? duration : duration * 0.84;
  }
  line = { speaker, cues, index: 0, start: performance.now() / 1000 };
}

export function sampleSpeech(npc, weights) {
  weights.AA = weights.EE = weights.OU = 0;
  if (!line) {
    // Brief ambient comments, such as accepting food, have no dialogue box.
    if (npc.isTalkingFlag) weights.AA = 0.5 * Math.sin(npc.elapsed * 10) ** 2;
    return;
  }
  if (line.speaker !== npc.name) return;
  const t = performance.now() / 1000 - line.start;
  let cue = line.cues[line.index];
  while (cue && t >= cue.start + cue.duration) cue = line.cues[++line.index];
  if (!cue || t < cue.start) return;
  // Overlap adjacent vowels slightly; keep a full closure around b/m/p.
  for (let i = line.index; i <= line.index + 1; i++) {
    const part = line.cues[i];
    if (!part || part.start > t) break;
    const progress = (t - part.start) / part.duration;
    weights[part.shape] += part.strength * Math.sin(Math.PI * progress) ** 1.25;
  }
}
