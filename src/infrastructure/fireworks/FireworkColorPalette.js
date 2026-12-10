const JEWEL_PAIRS = [
  { core: 0xff1744, tail: 0xaa0028, shift: 0xffc400 },
  { core: 0x1e88ff, tail: 0x0a38b8, shift: 0x00f0ff },
  { core: 0x00e676, tail: 0x00783c, shift: 0x1e88ff },
  { core: 0xc83cff, tail: 0x5c12a8, shift: 0xff2ec4 },
  { core: 0xff2ec4, tail: 0x990c72, shift: 0x00f0ff },
  { core: 0x00f0ff, tail: 0x007898, shift: 0xc83cff },
  { core: 0xffc400, tail: 0x9c4808, shift: 0xff1744 },
  { core: 0xeaf7ff, tail: 0x4878c8, shift: 0x00f0ff },
];

const TAIL_MAP = new Map(JEWEL_PAIRS.map((p) => [p.core, p.tail]));
const SHIFT_MAP = new Map(JEWEL_PAIRS.map((p) => [p.core, p.shift]));

const SHOW_COMBOS = [
  [0xff1744, 0x00f0ff, 0xffc400],
  [0x1e88ff, 0xff2ec4, 0xeaf7ff],
  [0x00e676, 0xc83cff, 0xffc400],
  [0xc83cff, 0x00f0ff, 0xff2ec4],
  [0xff2ec4, 0x00e676, 0xeaf7ff],
  [0x00f0ff, 0xff1744, 0xffc400],
];

/**
 * Provides pure sRGB metal-salt core/tail/color-shift palettes and tri-color burst combos
 * so every firework tier shines with vivid multi-hue contrast instead of gold washout.
 */
export class FireworkColorPalette {
  /** Returns all 8 vivid jewel core/tail/shift entries. */
  static getAllPairs() { return JEWEL_PAIRS; }

  /** Returns the cycling jewel { core, tail, shift } entry for the given index. */
  static getPair(index) { return JEWEL_PAIRS[Math.abs(index) % JEWEL_PAIRS.length]; }

  /** Maps any burst core hex to its saturated pyrotechnic tail hex. */
  static getTail(coreHex) { return TAIL_MAP.get(coreHex) ?? 0x4878c8; }

  /** Returns a contrasting vivid secondary hue for color-shifting stars along their flight arc. */
  static getShiftColor(coreHex) { return SHIFT_MAP.get(coreHex) ?? 0x00f0ff; }

  /** Returns rich tri-color jewel combos for multi-hued aerial bursts. */
  static getShowCombos() { return SHOW_COMBOS; }
}
