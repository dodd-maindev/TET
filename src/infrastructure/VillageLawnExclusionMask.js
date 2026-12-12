import { FamilyHomeDefinition } from "../domain/FamilyHomeDefinition.js";
import { VillageRoadNetwork } from "./VillageRoadNetwork.js";
import { MeadowBoundaryMask } from "./MeadowBoundaryMask.js";
import { WORLD_RIVER_POLY } from "./zones/RiverDockZoneBuilder.js";

const HOME_ROT = Math.PI + 0.04, HOME_COS = Math.cos(HOME_ROT), HOME_SIN = Math.sin(HOME_ROT);
const DINH_ROT = Math.PI + 0.25, DINH_COS = Math.cos(DINH_ROT), DINH_SIN = Math.sin(DINH_ROT);
const SHRINE_ROT = Math.PI + 0.35, SHR_COS = Math.cos(SHRINE_ROT), SHR_SIN = Math.sin(SHRINE_ROT);
const HOMES = FamilyHomeDefinition.getAllHomes().map((cfg) => ({
  x: cfg.x, z: cfg.z, cos: Math.cos(cfg.rotY), sin: Math.sin(cfg.rotY),
  halfW: (cfg.w + 4.4) / 2 + 0.65, halfD: (cfg.d + 6.4) / 2 + 0.65,
}));

const inRotatedRect = (x, z, cx, cz, c, s, hw, minZ, maxZ) => {
  const dx = x - cx, dz = z - cz;
  const lx = dx * c - dz * s, lz = dx * s + dz * c;
  return Math.abs(lx) < hw && lz > minZ && lz < maxZ;
};

/**
 * Single source of truth determining open village grass areas clear of roads, brick yards,
 * houses, market, communal house, shrine, pond, river, and the 4 specialty meadow splines.
 */
export class VillageLawnExclusionMask {
  /** Returns true if (x, z) lies on open village lawn safely clear of structures and roads. */
  static isOpenVillageLawn(x, z, roadMargin = 0.45) {
    if (x < -75 || x > 75 || z < -62 || z > 70 || x * x + z * z > 7744) return false;
    if (inRotatedRect(x, z, 0, -1, HOME_COS, HOME_SIN, 8.1, -7.3, 7.3)) return false;
    if (x > -3.5 && x < 6.8 && z > -11.5 && z < -7.0) return false;
    if (x > -70.6 && x < -41.4 && z > -4.6 && z < 20.6) return false;
    if (x > -44.2 && x < -37.0 && z > 3.6 && z < 12.2) return false;
    if (inRotatedRect(x, z, 54, 4, DINH_COS, DINH_SIN, 12.6, -11.6, 11.6)) return false;
    if (x > -16.5 && x < 5.2 && z > -63.0 && z < -55.2) return false;
    if (inRotatedRect(x, z, 52, -44, SHR_COS, SHR_SIN, 10.0, -10.0, 10.8)) return false;
    if (((x + 3) / 13.0) ** 2 + ((z - 51.5) / 11.2) ** 2 < 1.0) return false;
    if (Math.abs(x + 3.5) < 2.5 && z > 36.8 && z < 48.0) return false;
    for (const h of HOMES) if (inRotatedRect(x, z, h.x, h.z, h.cos, h.sin, h.halfW, -h.halfD + 0.8, h.halfD + 0.8)) return false;
    if (x > 18 && z > 25) {
      for (const [ox, oz] of [[0, 0], [2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4]]) {
        if (MeadowBoundaryMask.isInsidePoly(x + ox, z + oz, WORLD_RIVER_POLY)) return false;
      }
    }
    if (MeadowBoundaryMask.getZoneIndex(x, z, 0.12) >= 0) return false;
    const roads = VillageRoadNetwork.getRoadExclusionSamples();
    for (let i = 0; i < roads.length; i += 1) {
      const [rx, rz, r2] = roads[i], mr = Math.sqrt(r2) + roadMargin;
      const dx = x - rx, dz = z - rz;
      if (dx * dx + dz * dz < mr * mr) return false;
    }
    return true;
  }

  /** Returns true when an open-lawn point sits close to an exterior wall, yard border, or fence. */
  static isNearWallOrFence(x, z) {
    if (x < -71.5 || x > 71.5 || z < -58.5 || z > 66.5) return true;
    for (const [ox, oz] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) {
      if (!this.isOpenVillageLawn(x + ox, z + oz, 0.05) && this.isOpenVillageLawn(x + ox, z + oz, -1.2)) return false;
      if (inRotatedRect(x + ox, z + oz, 0, -1, HOME_COS, HOME_SIN, 8.2, -7.4, 7.4)) return true;
      if (inRotatedRect(x + ox, z + oz, 54, 4, DINH_COS, DINH_SIN, 12.7, -11.7, 11.7)) return true;
      if (inRotatedRect(x + ox, z + oz, 52, -44, SHR_COS, SHR_SIN, 10.1, -10.1, 10.9)) return true;
      for (const h of HOMES) if (inRotatedRect(x + ox, z + oz, h.x, h.z, h.cos, h.sin, h.halfW + 0.1, -h.halfD + 0.7, h.halfD + 0.9)) return true;
    }
    return false;
  }
}
