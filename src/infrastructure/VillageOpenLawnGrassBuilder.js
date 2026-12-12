import * as THREE from "three";
import { VillageLawnExclusionMask } from "./VillageLawnExclusionMask.js";
import { MeadowBoundaryMask } from "./MeadowBoundaryMask.js";

const XS = [-75, -38, 0, 38, 75], ZS = [-62, -29, 4, 37, 70];
const FLOWER_PAL = [0xfef08a, 0xfde047, 0xf8fafc, 0xfbcfe8];
const MAX_TILE_TURF = 2000;

/**
 * Populates 4x4 spatial tile InstancedMeshes of interactive 3D turf and wildflowers
 * across all open village lawns outside paved lanes, courtyards, meadows, and riverbanks.
 */
export class VillageOpenLawnGrassBuilder {
  /** Generates compact tile turf InstancedMeshes and appends open-lawn wildflowers. */
  static buildQuadrantTurf({ turfGeo, turfMat, flowerMesh, flowerStartIdx, maxFlowers, step, receiveShadow = true }) {
    const dummy = new THREE.Object3D(), col = new THREE.Color(), p = new THREE.Vector3();
    const fBox = flowerMesh.boundingBox ? flowerMesh.boundingBox.clone() : new THREE.Box3();
    const meshes = [], counts = [], boxes = [];
    let fIdx = flowerStartIdx, seed = 4099;
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

    for (let ix = 0; ix < 4; ix += 1) for (let iz = 0; iz < 4; iz += 1) {
      const minX = XS[ix], maxX = XS[ix + 1], minZ = ZS[iz], maxZ = ZS[iz + 1];
      const m = new THREE.InstancedMesh(turfGeo, turfMat, MAX_TILE_TURF);
      m.receiveShadow = receiveShadow; m.frustumCulled = true; m.userData.noCollide = true;
      const box = new THREE.Box3();
      let idx = 0;
      for (let gx = minX; gx <= maxX && idx < MAX_TILE_TURF; gx += step) {
        for (let gz = minZ; gz <= maxZ && idx < MAX_TILE_TURF; gz += step) {
          const x = gx + (rand() - 0.5) * step * 0.86, z = gz + (rand() - 0.5) * step * 0.86;
          if (!VillageLawnExclusionMask.isOpenVillageLawn(x, z, 0.35)) continue;
          const roadVerge = !VillageLawnExclusionMask.isOpenVillageLawn(x, z, 1.35) && MeadowBoundaryMask.getZoneIndex(x, z, 1.55) < 0;
          dummy.position.set(x, 0.018, z); dummy.rotation.set(0, rand() * Math.PI * 2, 0);
          const s = 0.86 + rand() * 0.42, hMul = roadVerge ? 0.48 + rand() * 0.28 : 0.66 + rand() * 0.42;
          dummy.scale.set(s, s * hMul, s); dummy.updateMatrix();
          m.setMatrixAt(idx, dummy.matrix); box.expandByPoint(p.set(x, 0.3, z));
          col.setHex(0x608a3c).offsetHSL((rand() - 0.5) * 0.03, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.07);
          m.setColorAt(idx++, col);
          if (fIdx < maxFlowers && !roadVerge && Math.sin(x * 0.17) * Math.cos(z * 0.23) > 0.04 && rand() < 0.14) {
            dummy.scale.setScalar(0.84 + rand() * 0.36); dummy.updateMatrix();
            flowerMesh.setMatrixAt(fIdx, dummy.matrix); fBox.expandByPoint(p.set(x, 0.5, z));
            col.setHex(FLOWER_PAL[fIdx % FLOWER_PAL.length]); flowerMesh.setColorAt(fIdx++, col);
          }
        }
      }
      if (idx === 0) { m.dispose(); continue; }
      box.expandByPoint(p.set(minX, 0, minZ)); box.expandByScalar(0.6);
      m.count = idx; m.boundingBox = box; m.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
      meshes.push(m); counts.push(idx); boxes.push(box);
    }
    fBox.expandByScalar(0.6); flowerMesh.count = fIdx;
    flowerMesh.boundingBox = fBox; flowerMesh.boundingSphere = fBox.getBoundingSphere(new THREE.Sphere());
    flowerMesh.instanceMatrix.needsUpdate = true; if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
    return { meshes, counts, boxes, flowerCount: fIdx };
  }
}
