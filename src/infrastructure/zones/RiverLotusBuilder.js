import { GlbPropRegistryService } from "../GlbPropRegistryService.js";

/** World XZ spots [x, z, scale, yaw] arranged in uneven natural clumps along shallow river banks. */
export const RIVER_LOTUS_SPOTS = [
  [47.5, 50.2, 0.74, 0.6], [49.4, 48.9, 1.18, 2.8], [51.6, 47.4, 0.66, 4.9],
  [61.8, 42.1, 1.24, 1.4], [64.4, 40.9, 0.72, 3.7], [65.9, 43.2, 0.96, 5.3],
  [78.8, 34.8, 1.26, 2.1], [81.4, 34.0, 0.78, 4.6],
  [39.2, 64.2, 0.70, 3.2], [36.8, 66.8, 1.16, 0.9], [34.4, 68.5, 0.62, 5.1],
  [21.8, 82.6, 1.22, 1.7], [19.4, 85.4, 0.74, 4.2],
  [12.2, 97.6, 1.14, 2.5], [9.8, 101.2, 0.68, 5.4],
  [77.8, 89.6, 1.28, 3.1], [80.5, 87.4, 0.76, 0.5], [92.8, 77.6, 1.18, 4.4],
];

/** Local pond XZ spots [lx, lz, scale, yaw] forming wild mid-pond lotus patches around bridge and pavilion. */
export const POND_LOTUS_SPOTS = [
  [-4.4, -4.8, 0.78, 0.8], [-6.1, -3.2, 0.56, 3.4], [-5.2, 0.8, 0.86, 1.9],
  [3.4, -5.6, 0.64, 4.7], [4.8, -1.2, 0.90, 2.5], [6.8, -0.1, 0.54, 0.3],
  [-2.8, 5.4, 0.82, 5.1], [-1.1, 6.9, 0.52, 2.2], [3.9, 5.8, 0.74, 1.1],
  [-9.6, 3.9, 0.72, 3.9], [9.1, 4.6, 0.68, 0.7],
];

/**
 * Populates countryside river banks and the Carp Pond with wild, unevenly clumped 3D lotus plants.
 */
export class RiverLotusBuilder {
  /** Spawns registered river lotus GLB clones along shallow river banks clear of boats and piers. */
  static populate(dockZone, originX = 44, originZ = 50) {
    return this._spawnSpots(dockZone, RIVER_LOTUS_SPOTS, 0.20, originX, originZ);
  }

  /** Spawns uneven mid-pond 3D lotus clumps around the bridge and pavilion without blocking wildlife. */
  static populatePond(pondZone) {
    return this._spawnSpots(pondZone, POND_LOTUS_SPOTS, 0.22, 0, 0);
  }

  /** Instantiates registered lotus clones for a list of water spots around a local origin. */
  static _spawnSpots(parent, spots, waterY, originX, originZ) {
    if (!GlbPropRegistryService.has("river_lotus")) return 0;
    let count = 0;
    for (const [wx, wz, scale, yaw] of spots) {
      const lotus = GlbPropRegistryService.createClone("river_lotus", scale);
      if (!lotus) continue;
      lotus.position.set(wx - originX, waterY, wz - originZ);
      lotus.rotation.y = yaw;
      parent.add(lotus);
      count += 1;
    }
    return count;
  }
}
