import { WORLD_RIVER_POLY } from "../zones/RiverDockZoneBuilder.js";
import { WaterCollisionHelper } from "../../application/WaterCollisionHelper.js";

const LITTER_SECTORS = [
  { x: [78, 108], z: [34, 52], fallback: [88.0, 42.0] },
  { x: [58, 76], z: [40, 56], fallback: [66.0, 47.0] },
  { x: [54, 72], z: [58, 74], fallback: [63.0, 64.0] },
  { x: [38, 54], z: [68, 86], fallback: [46.0, 74.0] },
  { x: [22, 42], z: [88, 114], fallback: [32.0, 98.0] },
  { x: [74, 96], z: [56, 74], fallback: [82.0, 63.0] },
];

/**
 * Randomly distributes all 6 floating river litter props across 6 wide-river sectors (upstream,
 * central bend, downstream, and far bank) strictly inside safe boat navigation depth.
 */
export class Day23RiverLitterSpawner {
  /** Samples 6 well-separated water coordinates spread across the full countryside river. */
  static sampleSixPoints() {
    const picked = [];
    for (let i = 0; i < LITTER_SECTORS.length; i += 1) {
      const sec = LITTER_SECTORS[i];
      let chosen = null;
      for (let t = 0; t < 24; t += 1) {
        const x = sec.x[0] + Math.random() * (sec.x[1] - sec.x[0]);
        const z = sec.z[0] + Math.random() * (sec.z[1] - sec.z[0]);
        const inRiver = WaterCollisionHelper.pointInPolygon(x, z, WORLD_RIVER_POLY);
        const bankDist = inRiver ? WaterCollisionHelper.closestPolygonPoint(x, z, WORLD_RIVER_POLY).dist : 0;
        const farEnough = picked.every(([px, pz]) => Math.hypot(x - px, z - pz) >= 10.0);
        if (inRiver && bankDist >= 4.0 && farEnough) { chosen = [Number(x.toFixed(2)), 0.16, Number(z.toFixed(2)), i % 2 === 0]; break; }
      }
      picked.push(chosen || [sec.fallback[0], 0.16, sec.fallback[1], i % 2 === 0]);
    }
    return picked;
  }
}
