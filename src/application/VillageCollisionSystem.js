import * as THREE from "three";
import { WaterCollisionHelper } from "./WaterCollisionHelper.js";
import { CollisionSpatialGrid } from "./CollisionSpatialGrid.js";

/**
 * Resolves 2D horizontal circle-vs-OBB collisions against village walls, houses, props, fences, and water shorelines.
 */
export class VillageCollisionSystem {
  /** Initializes collider spatial grid, walkable AABB surfaces, water zones, raycaster, and scratch vectors. */
  constructor() {
    this.colliders = []; this.walkableMeshes = []; this.waterZones = [];
    this.grid = new CollisionSpatialGrid(10);
    this._nearby = []; this._walkCandidates = [];
    this._raycaster = new THREE.Raycaster(); this._rayOrigin = new THREE.Vector3(); this._rayDown = new THREE.Vector3(0, -1, 0);
    this._localPt = new THREE.Vector3(); this._closestLocal = new THREE.Vector3(); this._closestWorld = new THREE.Vector3();
  }

  /** Scans static scene meshes to register indexed OBB obstacles, walkable floor AABBs, and water zones. */
  collectFromScene(scene) {
    this.colliders = []; this.walkableMeshes = []; this.grid.clear();
    this.waterZones = scene.userData.waterBlockZones || [];
    const waterMeshes = new Set(scene.userData.waterMeshes || []);
    const isDynamicBoat = (o) => { for (let p = o; p; p = p.parent) if (p === scene.userData.riverBoat) return true; return false; };
    scene.updateMatrixWorld(true);
    const worldBox = new THREE.Box3(), worldSize = new THREE.Vector3(), worldCenter = new THREE.Vector3();
    scene.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry || obj.userData?.noCollide || waterMeshes.has(obj) || isDynamicBoat(obj)) return;
      obj.geometry.computeBoundingBox();
      const localBox = obj.geometry.boundingBox;
      if (!localBox) return;
      worldBox.copy(localBox).applyMatrix4(obj.matrixWorld); worldBox.getSize(worldSize);
      if (worldBox.max.y >= 0 && worldBox.max.y <= 0.72 && worldSize.y <= 0.62 && (worldSize.x >= 2.0 || worldSize.z >= 2.0)) {
        this.walkableMeshes.push({ mesh: obj, minX: worldBox.min.x, maxX: worldBox.max.x, minZ: worldBox.min.z, maxZ: worldBox.max.z });
      }
      if (obj.geometry.type === "PlaneGeometry") return;
      if (worldBox.max.y <= 0.72 && worldSize.y <= 0.62 && (worldSize.x >= 3.0 || worldSize.z >= 3.0)) return;
      if (worldBox.max.y <= 0.35 || worldBox.min.y >= 1.55) return;
      if (worldSize.y < 0.32 || worldSize.x > 30 || worldSize.z > 30) return;
      const isCircle = Boolean(obj.userData?.isCircleCollider);
      worldBox.getCenter(worldCenter);
      const col = isCircle
        ? { isCircle: true, circleRadius: (obj.userData.circleRadius || worldSize.x * 0.5) * Math.max(Math.hypot(obj.matrixWorld.elements[0], obj.matrixWorld.elements[2]), Math.hypot(obj.matrixWorld.elements[8], obj.matrixWorld.elements[10])), cx: worldCenter.x, cz: worldCenter.z, boundRadius: 0, _qStamp: 0 }
        : { localBox: localBox.clone(), matrixWorld: obj.matrixWorld.clone(), invMatrixWorld: obj.matrixWorld.clone().invert(), cx: worldCenter.x, cz: worldCenter.z, boundRadius: Math.hypot(worldSize.x, worldSize.z) * 0.5, _qStamp: 0 };
      if (col.isCircle) col.boundRadius = col.circleRadius;
      this.colliders.push(col); this.grid.insert(col);
    });
  }

  /** Raycasts downward at (x, z) over AABB-filtered walkable surfaces to return exact floor height. */
  getGroundHeight(x, z) {
    this._walkCandidates.length = 0;
    for (let i = 0; i < this.walkableMeshes.length; i += 1) {
      const w = this.walkableMeshes[i];
      if (x >= w.minX && x <= w.maxX && z >= w.minZ && z <= w.maxZ) this._walkCandidates.push(w.mesh);
    }
    if (this._walkCandidates.length === 0) return 0;
    this._rayOrigin.set(x, 1.5, z);
    this._raycaster.set(this._rayOrigin, this._rayDown);
    const hits = this._raycaster.intersectObjects(this._walkCandidates, false);
    return hits.length > 0 ? hits[0].point.y : 0;
  }

  /** Pushes a position smoothly out of spatially nearby overlapping OBB colliders and water zones. */
  resolvePosition(position, playerRadius = 0.38) {
    for (let iter = 0; iter < 2; iter += 1) {
      const candidates = this.grid.query(position.x, position.z, playerRadius, this._nearby);
      for (let i = 0; i < candidates.length; i += 1) {
        const col = candidates[i], dx = position.x - col.cx, dz = position.z - col.cz, maxDist = col.boundRadius + playerRadius;
        if (dx * dx + dz * dz > maxDist * maxDist) continue;
        if (col.isCircle) {
          const minD = col.circleRadius + playerRadius, dSq = dx * dx + dz * dz;
          if (dSq < minD * minD) {
            const d = Math.sqrt(dSq);
            if (d > 1e-4) { position.x = col.cx + (dx / d) * minD; position.z = col.cz + (dz / d) * minD; } else position.z = col.cz + minD;
          }
          continue;
        }
        this._localPt.set(position.x, 0.85, position.z).applyMatrix4(col.invMatrixWorld);
        this._closestLocal.copy(this._localPt).clamp(col.localBox.min, col.localBox.max);
        this._closestWorld.copy(this._closestLocal).applyMatrix4(col.matrixWorld);
        const pushX = position.x - this._closestWorld.x, pushZ = position.z - this._closestWorld.z, distSq = pushX * pushX + pushZ * pushZ;
        if (distSq < playerRadius * playerRadius) {
          const dist = Math.sqrt(distSq);
          if (dist > 1e-4) { const overlap = playerRadius - dist; position.x += (pushX / dist) * overlap; position.z += (pushZ / dist) * overlap; }
          else { const fl = Math.hypot(dx, dz); if (fl > 1e-4) { position.x += (dx / fl) * playerRadius; position.z += (dz / fl) * playerRadius; } else position.z += playerRadius; }
        }
      }
      WaterCollisionHelper.resolveWaterZones(position, playerRadius, this.waterZones);
    }
    position.x = Math.max(-85, Math.min(85, position.x));
    position.z = Math.max(-72.5, Math.min(81, position.z));
    if (position.z < -61.5) position.x = Math.max(-15.5, Math.min(7.5, position.x));
  }
}
