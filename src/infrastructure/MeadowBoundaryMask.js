import * as THREE from "three";
import { FamilyHomeDefinition } from "../domain/FamilyHomeDefinition.js";
import { VillageRoadNetwork } from "./VillageRoadNetwork.js";

export const MEADOW_ZONES = [
  { id: "spring-garden", variant: "spring-garden", outline: [[-74, -56], [-44, -62], [-30, -38], [-40, -20], [-66, -22], [-76, -38]] },
  { id: "shrine-moss", variant: "shrine-moss", outline: [[32, -62], [68, -64], [74, -36], [58, -22], [36, -30]] },
  { id: "bamboo-grove", variant: "bamboo-grove", outline: [[-72, 30], [-30, 32], [-26, 66], [-54, 72], [-76, 52]] },
  { id: "pond-bank", variant: "pond-bank", outline: [[-22, 28], [20, 28], [22, 66], [-6, 70], [-26, 52]] },
];

const SHRINE_ROT = Math.PI + 0.35;
const SHRINE_EXCLUSION = { x: 52, z: -44, cos: Math.cos(SHRINE_ROT), sin: Math.sin(SHRINE_ROT), halfW: 9.7, minZ: -9.7, maxZ: 10.6 };

const HOMESTEAD_EXCLUSIONS = FamilyHomeDefinition.getAllHomes().map((cfg) => ({
  x: cfg.x, z: cfg.z, cos: Math.cos(cfg.rotY), sin: Math.sin(cfg.rotY),
  halfW: (cfg.w + 4.4) / 2 + 0.35, halfD: (cfg.d + 6.4) / 2 + 0.35,
}));

const PROP_DISCS = [[-52.8, 51.5, 4.0], [-53.2, 44.8, 2.25], [-43.2, 45.0, 1.96], [-53.6, 50.2, 1.44]];

const sampleClosedSpline = (outlineXZ, segments = 64) => {
  const closed = [...outlineXZ, outlineXZ[0]].map(([x, z]) => new THREE.Vector2(x, -z));
  return new THREE.SplineCurve(closed).getPoints(segments).slice(0, segments).map((p) => [p.x, -p.y]);
};

const SPLINE_POLYS = MEADOW_ZONES.map((z) => sampleClosedSpline(z.outline, 64));

/** Single source of truth for the 4 curved meadow spline zones and visible structure exclusions. */
export class MeadowBoundaryMask {
  /** Returns zone definitions (id, variant, outline) for terrain and turf systems. */
  static getZones() { return MEADOW_ZONES; }

  /** Samples a closed 64-point smooth SplineCurve loop matching CurvedPathBuilder coordinate orientation. */
  static getClosedSpline(outlineXZ, segments = 64) { return sampleClosedSpline(outlineXZ, segments); }

  /** Point-in-polygon ray-casting test against a closed meadow spline polygon. */
  static isInsidePoly(x, z, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, zi] = poly[i], [xj, zj] = poly[j];
      if (((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / (zj - zi) + xi)) inside = !inside;
    }
    return inside;
  }

  /** Returns zone index (0..3) inside a curved lawn clear of homesteads, shrine, pond, and grove props, else -1. */
  static getZoneIndex(x, z, margin = 0.12) {
    const sx = x - SHRINE_EXCLUSION.x, sz = z - SHRINE_EXCLUSION.z;
    const slx = sx * SHRINE_EXCLUSION.cos - sz * SHRINE_EXCLUSION.sin, slz = sx * SHRINE_EXCLUSION.sin + sz * SHRINE_EXCLUSION.cos;
    if (Math.abs(slx) < SHRINE_EXCLUSION.halfW && slz > SHRINE_EXCLUSION.minZ && slz < SHRINE_EXCLUSION.maxZ) return -1;
    if (((x + 3) / 12.6) ** 2 + ((z - 51.5) / 10.8) ** 2 < 1.0) return -1;
    if (Math.abs(x + 3.5) < 2.2 && z > 37.2 && z < 47.8) return -1;
    for (const [px, pz, r2] of PROP_DISCS) if ((x - px) ** 2 + (z - pz) ** 2 < r2) return -1;
    for (const h of HOMESTEAD_EXCLUSIONS) {
      const dx = x - h.x, dz = z - h.z;
      if (Math.abs(dx * h.cos - dz * h.sin) < h.halfW && Math.abs(dx * h.sin + dz * h.cos - 0.8) < h.halfD) return -1;
    }
    const roads = VillageRoadNetwork.getRoadExclusionSamples();
    for (let i = 0; i < roads.length; i += 1) {
      const [rx, rz, r2] = roads[i], dx = x - rx, dz = z - rz;
      if (dx * dx + dz * dz < r2) return -1;
    }
    for (let i = 0; i < SPLINE_POLYS.length; i += 1) {
      const poly = SPLINE_POLYS[i];
      if (this.isInsidePoly(x, z, poly) && (margin <= 0 || (this.isInsidePoly(x + margin, z, poly) && this.isInsidePoly(x - margin, z, poly) && this.isInsidePoly(x, z + margin, poly) && this.isInsidePoly(x, z - margin, poly)))) return i;
    }
    return -1;
  }

  /** Returns true when a valid meadow point sits close to the outer border or an excluded curb edge. */
  static isNearBorder(x, z, zId) { return this.getZoneIndex(x, z, 1.35) !== zId; }

  /** Convenience boolean helper returning true when (x, z) is valid grass terrain. */
  static isValidGrassPoint(x, z) { return this.getZoneIndex(x, z) >= 0; }

  /** Returns [minX, maxX, minZ, maxZ, zoneIdx] bounding boxes computed directly from the 4 closed splines. */
  static getZoneBoxes() {
    return SPLINE_POLYS.map((p, idx) => [Math.min(...p.map((v) => v[0])), Math.max(...p.map((v) => v[0])), Math.min(...p.map((v) => v[1])), Math.max(...p.map((v) => v[1])), idx]);
  }
}
