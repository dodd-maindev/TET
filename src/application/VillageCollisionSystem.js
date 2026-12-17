import * as THREE from "three";
import { WorldPhysicsWorld } from "./physics/WorldPhysicsWorld.js";
import { SceneEntityCollector } from "./physics/SceneEntityCollector.js";

/**
 * Facade over `WorldPhysicsWorld` resolving 2D horizontal collisions and ground height raycasts
 * across village buildings, furniture, trees, fences, humans, and water shorelines.
 */
export class VillageCollisionSystem {
  /** Initializes unified WorldPhysicsWorld, spatial indices, raycaster, and scratch vectors. */
  constructor(domain = "outdoor") {
    this.physicsWorld = new WorldPhysicsWorld(domain);
    this.colliders = this.physicsWorld.staticColliders;
    this.walkableMeshes = this.physicsWorld.walkableMeshes;
    this.waterZones = this.physicsWorld.waterZones;
    this._walkCandidates = [];
    this._raycaster = new THREE.Raycaster();
    this._rayOrigin = new THREE.Vector3();
    this._rayDown = new THREE.Vector3(0, -1, 0);
  }

  /** Scans static scene meshes into typed `WorldEntity` instances inside `WorldPhysicsWorld`. */
  collectFromScene(scene, domain = null) {
    SceneEntityCollector.collect(scene, this.physicsWorld, domain || this.physicsWorld.domain);
    this.colliders = this.physicsWorld.staticColliders;
    this.walkableMeshes = this.physicsWorld.walkableMeshes;
    this.waterZones = this.physicsWorld.waterZones;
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

  /** Pushes a position cleanly out of overlapping static entity colliders and water zones. */
  resolvePosition(position, playerRadius = 0.38) {
    this.physicsWorld.resolveStaticPosition(position, playerRadius, true);
  }
}
