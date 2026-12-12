import { GlbPropRegistryService } from "../GlbPropRegistryService.js";

/** Natural leaning coconut palm placements [x, z, scale, yaw, tiltX, tiltZ] framing banks and pond. */
export const COCONUT_PALM_SPOTS = [
  [52.8, 39.2, 1.08, 0.4, 0.04, 0.03], [56.4, 36.8, 0.88, 2.3, 0.03, 0.05],
  [68.2, 30.8, 1.16, 4.1, 0.05, 0.02], [71.6, 28.4, 0.92, 1.2, 0.03, 0.04],
  [33.8, 58.6, 1.04, 5.2, 0.04, 0.04], [29.2, 62.4, 0.86, 1.8, 0.05, 0.03],
  [24.5, 62.8, 1.14, 3.6, 0.03, 0.05], [12.4, 58.2, 1.06, 2.7, -0.03, 0.04],
  [15.6, 55.4, 0.84, 5.0, -0.04, 0.02], [-18.8, 57.6, 1.12, 0.9, 0.04, -0.02],
  [-15.8, 63.4, 0.90, 3.4, 0.03, -0.04], [60.5, 25.8, 1.02, 4.7, 0.03, 0.03],
];

/**
 * Populates the riverbanks and pond rim with graceful Vietnamese coconut palms (Cay Dua).
 */
export class VillageCoconutBuilder {
  /** Instantiates organic leaning coconut palm GLB clones along waterside verges. */
  static populate(scene) {
    if (!GlbPropRegistryService.has("coconut_tree")) return 0;
    let count = 0;
    for (const [x, z, scale, yaw, tiltX, tiltZ] of COCONUT_PALM_SPOTS) {
      const palm = GlbPropRegistryService.createClone("coconut_tree", scale);
      if (!palm) continue;
      palm.position.set(x, 0, z);
      palm.rotation.set(tiltX, yaw, tiltZ);
      scene.add(palm);
      count += 1;
    }
    return count;
  }
}
