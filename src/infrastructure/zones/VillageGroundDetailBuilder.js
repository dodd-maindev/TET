import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { VillageLawnExclusionMask } from "../VillageLawnExclusionMask.js";
import { VillageRoadNetwork } from "../VillageRoadNetwork.js";

const BUSH_COLS = [0x4b7430, 0x5b8538, 0x3e6428];
const STONE_COLS = [0x7c7b72, 0x6c6e62, 0x8c8577];
const CLUMP_COLS = [0x446a29, 0x527a33, 0x3a5c24];

/**
 * Adds GPU-instanced low wall/fence bushes, mossy river cobbles, and roadside fern clumps
 * across open village lawns in 3 draw calls to eliminate empty gaps naturally.
 */
export class VillageGroundDetailBuilder {
  /** Populates instanced bushes, mossy cobbles, and roadside fern clumps cleanly clear of roads/yards. */
  static build(scene, treeCoords = []) {
    let seed = 7919; const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const bushGeo = this.createBushGeometry(), stoneGeo = new THREE.DodecahedronGeometry(0.24, 0), clumpGeo = this.createClumpGeometry();
    const bushMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const stoneMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
    const clumpMat = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const bushMesh = new THREE.InstancedMesh(bushGeo, bushMat, 160);
    const stoneMesh = new THREE.InstancedMesh(stoneGeo, stoneMat, 160);
    const clumpMesh = new THREE.InstancedMesh(clumpGeo, clumpMat, 220);
    const dummy = new THREE.Object3D(), col = new THREE.Color();
    let bIdx = 0, sIdx = 0, cIdx = 0;

    for (const [tx, tz] of treeCoords) {
      for (let k = 0; k < 2; k += 1) {
        const a = rand() * Math.PI * 2, r = 0.95 + rand() * 0.75, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r;
        if (!VillageLawnExclusionMask.isOpenVillageLawn(x, z, 0.35)) continue;
        if (bIdx < 160) { this.placeInst(bushMesh, bIdx++, dummy, x, 0.01, z, rand() * Math.PI * 2, [0.8 + rand() * 0.5, 0.65 + rand() * 0.4, 0.8 + rand() * 0.5], col.setHex(BUSH_COLS[bIdx % 3])); }
        if (sIdx < 160) { this.placeInst(stoneMesh, sIdx++, dummy, x + (rand() - 0.5) * 0.9, 0.03, z + (rand() - 0.5) * 0.9, rand() * Math.PI * 2, [1.0 + rand() * 0.6, 0.38 + rand() * 0.25, 0.85 + rand() * 0.5], col.setHex(STONE_COLS[sIdx % 3])); }
      }
    }
    for (const [rx, rz, r2] of VillageRoadNetwork.getRoadExclusionSamples()) {
      if (cIdx >= 220 || rand() > 0.52) continue;
      const a = rand() * Math.PI * 2, d = Math.sqrt(r2) + 0.35 + rand() * 0.75, fx = rx + Math.cos(a) * d, fz = rz + Math.sin(a) * d;
      if (VillageLawnExclusionMask.isOpenVillageLawn(fx, fz, 0.15)) this.placeInst(clumpMesh, cIdx++, dummy, fx, 0.015, fz, rand() * Math.PI * 2, [0.85 + rand() * 0.45, 0.75 + rand() * 0.4, 0.85 + rand() * 0.45], col.setHex(CLUMP_COLS[cIdx % 3]));
    }
    for (let gx = -72; gx <= 72; gx += 2.6) {
      for (let gz = -59; gz <= 67; gz += 2.6) {
        const x = gx + (rand() - 0.5) * 2.0, z = gz + (rand() - 0.5) * 2.0;
        if (!VillageLawnExclusionMask.isOpenVillageLawn(x, z, 0.25)) continue;
        const nearVerge = !VillageLawnExclusionMask.isOpenVillageLawn(x, z, 1.55);
        if ((nearVerge || VillageLawnExclusionMask.isNearWallOrFence(x, z)) && bIdx < 160 && rand() < 0.24) {
          this.placeInst(bushMesh, bIdx++, dummy, x, 0.01, z, rand() * Math.PI * 2, [0.75 + rand() * 0.55, 0.58 + rand() * 0.42, 0.75 + rand() * 0.55], col.setHex(BUSH_COLS[bIdx % 3]));
        } else if (sIdx < 160 && rand() < 0.06) {
          const cnt = rand() < 0.45 ? 2 : 1;
          for (let k = 0; k < cnt && sIdx < 160; k += 1) {
            const sx = x + k * 0.36, sz = z + (rand() - 0.5) * 0.34;
            if (VillageLawnExclusionMask.isOpenVillageLawn(sx, sz, 0.25)) this.placeInst(stoneMesh, sIdx++, dummy, sx, 0.03, sz, rand() * Math.PI * 2, [0.9 + rand() * 0.8, 0.36 + rand() * 0.28, 0.8 + rand() * 0.6], col.setHex(STONE_COLS[sIdx % 3]));
          }
        }
      }
    }
    [[bushMesh, bIdx], [stoneMesh, sIdx], [clumpMesh, cIdx]].forEach(([m, cnt]) => {
      m.count = cnt; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = true; m.userData.noCollide = true;
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m);
    });
    scene.userData.groundDetails = { bushMesh, stoneMesh, clumpMesh };
  }

  /** Sets position, yaw, scale, and color tint for one instanced ground prop. */
  static placeInst(mesh, idx, dummy, x, y, z, yaw, scl, color) {
    dummy.position.set(x, y, z); dummy.rotation.set(0, yaw, 0); dummy.scale.set(scl[0], scl[1], scl[2]);
    dummy.updateMatrix(); mesh.setMatrixAt(idx, dummy.matrix); mesh.setColorAt(idx, color);
  }

  /** Merges 4 overlapping faceted lobes into a natural low-poly Vietnamese garden bush. */
  static createBushGeometry() {
    const specs = [[0, 0.24, 0, 0.34], [-0.24, 0.18, 0.14, 0.25], [0.24, 0.17, 0.10, 0.24], [0.02, 0.19, -0.22, 0.25]];
    const parts = specs.map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1.15, 0.82, 1.15); g.translate(x, y, z); return g; });
    const merged = mergeGeometries(parts, false); parts.forEach((p) => p.dispose());
    const n = merged.attributes.normal; for (let i = 0; i < n.count; i += 1) n.setY(i, Math.max(0.35, n.getY(i)));
    merged.computeBoundingSphere(); return merged;
  }

  /** Merges 6 splayed curved blade planes with upward normals into a roadside fern/grass clump. */
  static createClumpGeometry() {
    const parts = [], m = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler();
    const pts = [-0.045, 0, 0, 0.045, 0, 0, -0.028, 0.22, 0.05, 0.028, 0.22, 0.05, 0, 0.42, 0.16];
    const nrm = [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0];
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + (i % 2) * 0.25, g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
      g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
      m.compose(v.set(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12), q.setFromEuler(e.set(0.35 + (i % 2) * 0.12, a, 0)), s.set(1.2, 0.78 + (i % 3) * 0.16, 1));
      g.applyMatrix4(m); parts.push(g);
    }
    const merged = mergeGeometries(parts, false); parts.forEach((p) => p.dispose());
    merged.computeBoundingSphere(); return merged;
  }
}
