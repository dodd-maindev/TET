import * as THREE from "three";
import { CollisionSpatialGrid } from "./CollisionSpatialGrid.js";
import { CameraRayMath } from "./CameraRayMath.js";

const SKIP_GEOS = new Set(["ShapeGeometry", "IcosahedronGeometry", "DodecahedronGeometry", "SphereGeometry", "TorusGeometry"]);
const WHISKERS = [[0, 0], [0.28, 0], [-0.28, 0], [0, 0.20], [0, -0.20]];

/** Spatial-grid 5-ray OBB & elliptical-cylinder camera spring-arm collision resolver. */
export class CameraCollisionResolver {
  /** Initializes spatial grid and zero-allocation scratch vectors for multi-ray casting. */
  constructor() {
    this.grid = new CollisionSpatialGrid(12); this._nearby = [];
    this._lo = new THREE.Vector3(); this._end = new THREE.Vector3(); this._ld = new THREE.Vector3();
    this._col0 = new THREE.Vector3(); this._col1 = new THREE.Vector3(); this._col2 = new THREE.Vector3();
    this._right = new THREE.Vector3(); this._up = new THREE.Vector3(); this._wDir = new THREE.Vector3(); this._cPos = new THREE.Vector3();
  }
  /** Indexes GLB slice profiles, roof/soffit OBBs, and structural village/interior meshes. */
  collectFromScene(scene) {
    this.grid.clear();
    const waterMeshes = new Set(scene.userData.waterMeshes || []);
    const isBoat = (o) => { for (let p = o; p; p = p.parent) if (p === scene.userData.riverBoat) return true; return false; };
    scene.updateMatrixWorld(true);
    const wBox = new THREE.Box3(), wSize = new THREE.Vector3(), wCenter = new THREE.Vector3();
    scene.traverse((obj) => {
      if (obj.userData?.cameraSlices?.length && obj.visible) this._indexSlices(obj);
      const isExplicit = Boolean(obj.userData?.isCircleCollider || obj.userData?.isCameraCollider || obj.userData?.isRoofCameraCollider);
      if (!obj.isMesh || (!obj.visible && !isExplicit) || !obj.geometry || obj.isInstancedMesh || obj.isSkinnedMesh) return;
      if ((!isExplicit && obj.userData?.noCollide) || obj.material?.transparent || waterMeshes.has(obj) || isBoat(obj) || SKIP_GEOS.has(obj.geometry.type)) return;
      obj.geometry.computeBoundingBox(); const lb = obj.geometry.boundingBox; if (!lb) return;
      wBox.copy(lb).applyMatrix4(obj.matrixWorld); wBox.getSize(wSize); wBox.getCenter(wCenter);
      if (obj.geometry.type === "PlaneGeometry" && !obj.userData?.isRoofCameraCollider && wSize.y < 0.25) return;
      obj.matrixWorld.extractBasis(this._col0, this._col1, this._col2);
      const sx = this._col0.length(), sy = this._col1.length(), sz = this._col2.length();
      if (sx < 1e-4 || sy < 1e-4 || sz < 1e-4) return;
      if (obj.userData?.isCircleCollider) {
        if (obj.userData.hasCameraSlices) return;
        const r = (obj.userData.circleRadius || wSize.x * 0.5) * Math.max(sx, sz);
        if (r >= 0.45) this.grid.insert({ isCylinder: true, invMatrixWorld: null, lx: wCenter.x, lz: wCenter.z, cx: wCenter.x, cz: wCenter.z, rx: r + 0.16, rz: r + 0.16, minY: 0, maxY: Math.max(3.6, wBox.max.y + 1.2), boundRadius: r + 0.35, insideTol: 0.18, _qStamp: 0 });
        return;
      }
      if (obj.userData?.isRoofCameraCollider) { this._insertRoofObb(obj, lb, wCenter, wSize); return; }
      if (wBox.max.y <= 0.65 || wSize.x > 30 || wSize.z > 30 || wBox.min.y > 14.0) return;
      const isHigh = wBox.min.y >= 1.55;
      if (!isExplicit && (isHigh ? wSize.y < 0.06 : (wSize.y < 0.38 || Math.max(wSize.x, wSize.z) < 0.14))) return;
      const px = 0.05 / sx, py = 0.04 / sy, pz = 0.05 / sz;
      this.grid.insert({ invMatrixWorld: obj.matrixWorld.clone().invert(), minX: lb.min.x - px, minY: lb.min.y - py, minZ: lb.min.z - pz, maxX: lb.max.x + px, maxY: lb.max.y + py, maxZ: lb.max.z + pz, cx: wCenter.x, cz: wCenter.z, boundRadius: Math.hypot(wSize.x, wSize.z) * 0.5 + 0.20, insideTol: 0.16, _qStamp: 0 });
    });
  }

  /** Registers multi-band vertical elliptical cylinder slices for normalized GLB trees and bamboo. */
  _indexSlices(obj) {
    obj.matrixWorld.extractBasis(this._col0, this._col1, this._col2);
    const sx = this._col0.length(), sy = this._col1.length(), sz = this._col2.length();
    if (sx < 1e-4 || sy < 1e-4 || sz < 1e-4) return;
    const inv = obj.matrixWorld.clone().invert();
    for (const s of obj.userData.cameraSlices) {
      this._cPos.set(s.cx, (s.minY + s.maxY) * 0.5, s.cz).applyMatrix4(obj.matrixWorld);
      this.grid.insert({ isCylinder: true, invMatrixWorld: inv, lx: s.cx, lz: s.cz, rx: s.rx, rz: s.rz, minY: s.minY, maxY: s.maxY, cx: this._cPos.x, cz: this._cPos.z, boundRadius: Math.max(s.rx * sx, s.rz * sz) + 0.35, insideTol: s.isFoliage ? 1.4 : 1.1, _qStamp: 0 });
    }
  }

  /** Inserts two stepped local OBB tiers (full eaves + tapered hip crown) for concave roofs. */
  _insertRoofObb(obj, lb, wCenter, wSize) {
    const inv = obj.matrixWorld.clone().invert(), lw = lb.max.x - lb.min.x, lh = lb.max.y - lb.min.y, ld = lb.max.z - lb.min.z;
    const cx = (lb.min.x + lb.max.x) * 0.5, cz = (lb.min.z + lb.max.z) * 0.5, br = Math.hypot(wSize.x, wSize.z) * 0.5 + 0.20;
    this.grid.insert({ invMatrixWorld: inv, minX: lb.min.x, minY: lb.min.y - 0.05, minZ: lb.min.z, maxX: lb.max.x, maxY: lb.min.y + lh * 0.44, maxZ: lb.max.z, cx: wCenter.x, cz: wCenter.z, boundRadius: br, insideTol: 0.22, _qStamp: 0 });
    this.grid.insert({ invMatrixWorld: inv, minX: cx - lw * 0.34, minY: lb.min.y + lh * 0.38, minZ: cz - ld * 0.31, maxX: cx + lw * 0.34, maxY: lb.max.y + 0.05, maxZ: cz + ld * 0.31, cx: wCenter.x, cz: wCenter.z, boundRadius: br * 0.72, insideTol: 0.22, _qStamp: 0 });
  }

  /** Resolves safe Third-Person camera distance using a 5-whisker near-plane frustum bundle. */
  resolveRayDistance(pivot, rayDir, maxDist, minDist = 0.58) {
    const probeDist = maxDist + 0.18;
    const midX = pivot.x + rayDir.x * probeDist * 0.5, midZ = pivot.z + rayDir.z * probeDist * 0.5;
    const cands = this.grid.query(midX, midZ, probeDist * 0.55 + 1.2, this._nearby);
    this._right.set(rayDir.z, 0, -rayDir.x);
    if (this._right.lengthSq() < 1e-6) this._right.set(1, 0, 0); else this._right.normalize();
    this._up.crossVectors(this._right, rayDir).normalize();
    let closest = probeDist;
    for (let w = 0; w < WHISKERS.length; w += 1) {
      const [ox, oy] = WHISKERS[w];
      this._wDir.copy(rayDir).multiplyScalar(probeDist).addScaledVector(this._right, ox).addScaledVector(this._up, oy);
      const wLen = this._wDir.length();
      this._wDir.divideScalar(wLen);
      const wMax = Math.min(wLen, closest * (wLen / probeDist));
      for (let i = 0; i < cands.length; i += 1) {
        const col = cands[i], dx = col.cx - midX, dz = col.cz - midZ, rad = probeDist * 0.5 + col.boundRadius;
        if (dx * dx + dz * dz > rad * rad) continue;
        if (col.invMatrixWorld) {
          this._lo.copy(pivot).applyMatrix4(col.invMatrixWorld);
          this._end.copy(pivot).add(this._wDir).applyMatrix4(col.invMatrixWorld);
          this._ld.subVectors(this._end, this._lo);
        } else { this._lo.copy(pivot); this._ld.copy(this._wDir); }
        const t = col.isCylinder ? CameraRayMath.intersectRayEllipticalCylinder(this._lo, this._ld, col, wMax, col.insideTol) : CameraRayMath.intersectRayObb(this._lo, this._ld, col, wMax, col.insideTol);
        if (t !== null) { const proj = t * (probeDist / wLen); if (proj < closest) closest = proj; }
      }
    }
    return closest < probeDist ? Math.max(minDist, closest - 0.12) : maxDist;
  }
}
