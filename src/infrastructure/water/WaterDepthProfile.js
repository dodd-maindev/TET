/**
 * Single source of truth for the real water-bed profile shared by GLSL (bed vertices, surface depth)
 * and JavaScript (placing fish, rocks, pebbles, and reeds on the bed): a shallow wading shelf near
 * the bank, then a natural slope down to the deep basin.
 */
export const WATER_BANK_Y = 0.045;
export const WATER_SHELF_DROP = 0.08;

/** GLSL bed-drop function (requires uniforms uMaxDepth and uRampWidth). */
export const WATER_DEPTH_GLSL = `
float bedDrop(float sd) {
  return ${WATER_SHELF_DROP.toFixed(3)} * smoothstep(0.0, 1.0, sd) + (uMaxDepth - ${WATER_SHELF_DROP.toFixed(3)}) * smoothstep(1.4, 1.4 + uRampWidth, sd);
}`;

/** JavaScript twin of the GLSL smoothstep. */
const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class WaterDepthProfile {
  /** Returns how far the bed sits below the bank at shore distance sd (metres). */
  static bedDrop(sd, maxDepth, rampWidth) {
    return WATER_SHELF_DROP * smoothstep(0, 1, sd) + (maxDepth - WATER_SHELF_DROP) * smoothstep(1.4, 1.4 + rampWidth, sd);
  }

  /** Returns the world-space bed height at shore distance sd. */
  static bedY(sd, maxDepth, rampWidth) {
    return WATER_BANK_Y - this.bedDrop(sd, maxDepth, rampWidth);
  }
}
