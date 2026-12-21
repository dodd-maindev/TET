import {cemeteryLane} from "../domain/day24/Cemetery.js";
import * as THREE from "three";
import { CurvedPathBuilder } from "./CurvedPathBuilder.js";
import { FamilyHomeDefinition } from "../domain/FamilyHomeDefinition.js";

const MAIN_AVENUES = [
  { pts: cemeteryLane, fade: { fadeStart:true, fadeEnd:true } },
  { pts: [[-4.0, -148.0], [-4.0, -60.0], [-2.0, -46.0], [-0.8, -26.0], [-0.3, -11.5], [-0.3, -7.8]], fade: { fadeStart: true, fadeEnd: true } },
  { pts: [[-2.0, -46.0], [-14.0, -47.2], [-27.0, -46.2], [-34.5, -44.2]], fade: { fadeEnd: true } },
  { pts: [[-2.0, -46.0], [18.0, -48.5], [36.0, -56.0], [46.86, -58.09], [47.80, -55.50], [48.65, -53.20]], fade: { fadeEnd: true } },
  { pts: [[-0.3, -11.5], [12.5, -13.0], [16.5, -24.5], [30.0, -25.2], [43.5, -23.5], [49.5, -13.0], [51.25, -6.9]], fade: { fadeEnd: true } },
  { pts: [[-0.3, -11.5], [-11.5, -9.5], [-12.5, 7.8], [-27.0, 7.8], [-41.2, 7.8]], fade: { fadeEnd: true } },
  { pts: [[-12.5, 7.8], [-13.0, 22.0], [-13.5, 34.0], [-3.5, 37.6]], fade: { fadeEnd: true } },
  { pts: [[-13.5, 34.0], [-21.5, 35.8], [-28.0, 37.8]], fade: { fadeEnd: true } },
  { pts: [[12.5, -13.0], [13.0, 6.0], [14.0, 18.0], [17.0, 31.0], [28.0, 42.0], [41.2, 49.0]], fade: { fadeEnd: true } },
];

const HOME_JOIN_PATHS = {
  grandparents: [[23.2, -25.0]],
  "eldest-uncle": [[20.2, -50.2]],
  "second-uncle": [[-26.2, -36.5], [-26.8, -46.2]],
  "third-aunt": [[-25.5, 7.8]],
  "fourth-uncle": [[21.5, 11.2], [13.3, 11.2]],
  "best-friend": [[-21.5, 35.8]],
};

const FAMILY_LANES = FamilyHomeDefinition.getAllHomes().map((cfg) => {
  const frontDist = 0.8 + (cfg.d + 6.4) / 2, nx = Math.sin(cfg.rotY), nz = Math.cos(cfg.rotY);
  const gx = cfg.x + nx * frontDist, gz = cfg.z + nz * frontDist;
  return [[gx, gz], [gx + nx * 2.6, gz + nz * 2.6], ...(HOME_JOIN_PATHS[cfg.id] || [[0, -11.5]])];
});

let cachedSamples = null;

/**
 * Single source of truth for the seamless world-textured rural Vietnamese village lane network.
 */
export class VillageRoadNetwork {
  /** Builds feathered, seamless world-space packed-earth avenues and gate-aligned homestead footpaths. */
  static buildRoads(scene, seamlessLaneMat) {
    const roadGroup = new THREE.Group();
    roadGroup.userData.noCollide = true; roadGroup.userData.noBatch = true;
    for (const pts of FAMILY_LANES) roadGroup.add(CurvedPathBuilder.createCurvedRoad(pts, 2.0, 0.048, seamlessLaneMat, 28, { fadeStart: true, fadeEnd: true }));
    for (const a of MAIN_AVENUES) roadGroup.add(CurvedPathBuilder.createCurvedRoad(a.pts, 3.2, 0.048, seamlessLaneMat, 48, a.fade));
    scene.userData.roadGroup = roadGroup;
    scene.add(roadGroup);
  }

  /** Returns cached [x, z, radiusSq] exclusion discs across all rural lanes and footpaths. */
  static getRoadExclusionSamples() {
    if (cachedSamples) return cachedSamples;
    const curves = [...MAIN_AVENUES.map((a) => [1.65, a.pts]), ...FAMILY_LANES.map((p) => [1.05, p])];
    cachedSamples = curves.flatMap(([r, pts]) =>
      new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)))
        .getPoints(48).map((p) => [p.x, p.z, r * r])
    );
    return cachedSamples;
  }
}
