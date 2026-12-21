/** Shared narrative state for the five chapters. */
export const storyState = {
  chapter: 1,
  day: 22,
  clues: new Set(),
  cluePieces: new Map(),
  keepsakes: new Set(),
  whistleParts: new Set(),
  trust: {},
  hideCount: 0,
  trySpeakCount: 0,
  addTrust(role) { this.trust[role] = Math.min(3, (this.trust[role] || 0) + 1); },
  hasCluePiece(clue, piece) { return this.cluePieces.get(clue)?.has(piece) ?? false; },
  recordCluePiece(clue, piece) {
    if (!this.cluePieces.has(clue)) this.cluePieces.set(clue, new Set());
    const pieces = this.cluePieces.get(clue);
    pieces.add(piece);
    if ((clue === "C04" || clue === "C05") && pieces.size >= 2) this.clues.add(clue);
  },
};
