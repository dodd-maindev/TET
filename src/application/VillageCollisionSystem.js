import * as THREE from "three";

/**
 * Resolves 2D horizontal circle-vs-OBB collisions against village walls, houses, props, and fences.
 */
export class VillageCollisionSystem {
  /** Initializes collider list, walkable surfaces, raycaster, and scratch vectors. */
  constructor() {
    this.colliders = [];
    this.walkableMeshes = [];
    this._raycaster = new THREE.Raycaster();
    this._rayOrigin = new THREE.Vector3();
    this._rayDown = new THREE.Vector3(0, -1, 0);
    this._localPt = new THREE.Vector3();
    this._closestLocal = new THREE.Vector3();
    this._closestWorld = new THREE.Vector3();
  }

  /** Scans static scene meshes to register both OBB obstacles and walkable floor heights. */
  collectFromScene(scene) {
    this.colliders = [];
    this.walkableMeshes = [];
    scene.updateMatrixWorld(true);
    const worldBox = new THREE.Box3();
    const worldSize = new THREE.Vector3();
    const worldCenter = new THREE.Vector3();

    scene.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      obj.geometry.computeBoundingBox();
      const localBox = obj.geometry.boundingBox;
      if (!localBox) return;

      worldBox.copy(localBox).applyMatrix4(obj.matrixWorld);
      worldBox.getSize(worldSize);
      if (worldBox.max.y >= 0 && worldBox.max.y <= 0.72 && worldSize.y <= 0.62 && (worldSize.x >= 2.0 || worldSize.z >= 2.0)) {
        this.walkableMeshes.push(obj);
      }
      if (obj.geometry.type === "PlaneGeometry") return;
      // Wide low house verandas/plinths/steps (<= 0.72m top) are walkable platforms, not blocking walls
      if (worldBox.max.y <= 0.72 && worldSize.y <= 0.62 && (worldSize.x >= 3.0 || worldSize.z >= 3.0)) return;
      if (worldBox.max.y <= 0.35 || worldBox.min.y >= 1.55) return;
      if (worldSize.y < 0.32 || worldSize.x > 30 || worldSize.z > 30) return;

      worldBox.getCenter(worldCenter);
      this.colliders.push({
        localBox: localBox.clone(), matrixWorld: obj.matrixWorld.clone(),
        invMatrixWorld: obj.matrixWorld.clone().invert(),
        cx: worldCenter.x, cz: worldCenter.z, boundRadius: Math.hypot(worldSize.x, worldSize.z) * 0.5,
      });
    });
  }

  /** Raycasts downward at (x, z) to return the exact walkable floor surface height. */
  getGroundHeight(x, z) {
    this._rayOrigin.set(x, 1.5, z);
    this._raycaster.set(this._rayOrigin, this._rayDown);
    const hits = this._raycaster.intersectObjects(this.walkableMeshes, false);
    return hits.length > 0 ? hits[0].point.y : 0;
  }

  /**
   * Pushes a player position smoothly out of any overlapping colliders (with corner sliding).
   * @param {THREE.Vector3} position
   * @param {number} playerRadius
   */
  resolvePosition(position, playerRadius = 0.38) {
    for (let iter = 0; iter < 2; iter++) {
      for (const col of this.colliders) {
        const dx = position.x - col.cx;
        const dz = position.z - col.cz;
        const maxDist = col.boundRadius + playerRadius;
        if (dx * dx + dz * dz > maxDist * maxDist) continue;

        this._localPt.set(position.x, 0.85, position.z).applyMatrix4(col.invMatrixWorld);
        this._closestLocal.copy(this._localPt).clamp(col.localBox.min, col.localBox.max);
        this._closestWorld.copy(this._closestLocal).applyMatrix4(col.matrixWorld);

        const pushX = position.x - this._closestWorld.x;
        const pushZ = position.z - this._closestWorld.z;
        const distSq = pushX * pushX + pushZ * pushZ;

        if (distSq < playerRadius * playerRadius) {
          const dist = Math.sqrt(distSq);
          if (dist > 1e-4) {
            const overlap = playerRadius - dist;
            position.x += (pushX / dist) * overlap;
            position.z += (pushZ / dist) * overlap;
          } else {
            const fallbackLen = Math.hypot(dx, dz) || 1;
            position.x += (dx / fallbackLen) * playerRadius;
            position.z += (dz / fallbackLen) * playerRadius;
          }
        }
      }
    }
  }
}
