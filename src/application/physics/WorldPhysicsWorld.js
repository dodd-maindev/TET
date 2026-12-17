import * as THREE from "three";
import { CollisionSpatialGrid } from "../CollisionSpatialGrid.js";
import { WaterCollisionHelper } from "../WaterCollisionHelper.js";
import { SpotReservationRegistry } from "./SpotReservationRegistry.js";
import { HumanSeparationSolver } from "./HumanSeparationSolver.js";

/** Single source of truth for static colliders, human personal space, and slot locks in a domain. */
export class WorldPhysicsWorld {
  /** Creates a unified physics domain ("outdoor" or "indoor") backed by a 10m spatial hash grid. */
  constructor(domain = "outdoor") {
    this.domain = domain; this.grid = new CollisionSpatialGrid(10); this.staticVersion = 0;
    this.entities = new Map(); this.staticColliders = [];
    this.walkableMeshes = []; this.waterZones = [];
    this.humans = new Set(); this.slots = new SpotReservationRegistry();
    this._nearby = []; this._localPt = new THREE.Vector3();
    this._closestLocal = new THREE.Vector3(); this._closestWorld = new THREE.Vector3();
  }

  /** Clears all registered entities, static colliders, walkables, humans, and slot reservations. */
  clear() {
    this.grid.clear(); this.entities.clear(); this.staticColliders = [];
    this.walkableMeshes = []; this.waterZones = []; this.humans.clear(); this.slots.clear();
    this.staticVersion += 1;
  }

  /** Registers a WorldEntity cleanly; idempotent for the same instance, throws on distinct ID collision. */
  registerEntity(entity) {
    if (!entity) return null;
    const existing = this.entities.get(entity.id);
    if (existing) {
      if (existing === entity) { if (entity.kind === "human") entity.syncPosition?.(); return entity; }
      throw new Error(`Duplicate WorldEntity id "${entity.id}" in WorldPhysicsWorld(${this.domain})`);
    }
    this.entities.set(entity.id, entity); entity.physicsWorld = this;
    if (entity.kind === "human") { entity.syncPosition?.(); this.humans.add(entity); return entity; }
    if (entity.isSolid) { this.staticColliders.push(entity.collider); this.grid.insert(entity.collider); this.staticVersion += 1; }
    return entity;
  }

  /** Unregisters a WorldEntity cleanly and releases any slots it owns. */
  unregisterEntity(entity) {
    if (!entity) return;
    this.entities.delete(entity.id); this.humans.delete(entity); this.slots.releaseAllFor(entity.id);
    if (entity.kind !== "human" && entity.isSolid) {
      const i = this.staticColliders.indexOf(entity.collider);
      if (i >= 0) this.staticColliders.splice(i, 1);
      this.rebuildStaticGrid();
    }
  }

  /** Refreshes spatial hash cells and bumps `staticVersion` when transforms or bounds change. */
  refreshEntity(entity) {
    if (!entity) return;
    if (entity.kind === "human") entity.syncPosition?.();
    else if (entity.isSolid) this.rebuildStaticGrid();
  }

  /** Rebuilds the broadphase spatial grid from current static entity colliders. */
  rebuildStaticGrid() { this.grid.clear(); for (const col of this.staticColliders) this.grid.insert(col); this.staticVersion += 1; }

  /** Synchronizes 2D XZ coordinates of all registered HumanEntity instances before separation. */
  syncHumans() { for (const h of this.humans) h.syncPosition?.(); }

  /** Resolves circle-vs-static OBB/circle colliders and shoreline water zones with optional bounds clamp. */
  resolveStaticPosition(position, radius = 0.38, applyBounds = true) {
    for (let iter = 0; iter < 2; iter += 1) {
      const candidates = this.grid.query(position.x, position.z, radius, this._nearby);
      for (let i = 0; i < candidates.length; i += 1) {
        const col = candidates[i], dx = position.x - col.cx, dz = position.z - col.cz, maxD = col.boundRadius + radius;
        if (dx * dx + dz * dz > maxD * maxD) continue;
        if (col.isCircle) {
          const minD = col.circleRadius + radius, dSq = dx * dx + dz * dz;
          if (dSq < minD * minD) { const d = Math.sqrt(dSq); if (d > 1e-4) { position.x = col.cx + (dx / d) * minD; position.z = col.cz + (dz / d) * minD; } else position.z = col.cz + minD; }
          continue;
        }
        this._localPt.set(position.x, 0.85, position.z).applyMatrix4(col.invMatrixWorld);
        this._closestLocal.copy(this._localPt).clamp(col.localBox.min, col.localBox.max);
        this._closestWorld.copy(this._closestLocal).applyMatrix4(col.matrixWorld);
        const px = position.x - this._closestWorld.x, pz = position.z - this._closestWorld.z, dSq = px * px + pz * pz;
        if (dSq < radius * radius) {
          const d = Math.sqrt(dSq);
          if (d > 1e-4) { const ov = radius - d; position.x += (px / d) * ov; position.z += (pz / d) * ov; }
          else { const fl = Math.hypot(dx, dz); if (fl > 1e-4) { position.x += (dx / fl) * radius; position.z += (dz / fl) * radius; } else position.z += radius; }
        }
      }
      WaterCollisionHelper.resolveWaterZones(position, radius, this.waterZones);
    }
    if (applyBounds) {
      if (this.domain === "indoor") { position.x = Math.max(-10.85 + radius, Math.min(10.85 - radius, position.x)); position.z = Math.max(-6.1 + radius, Math.min(6.1 - radius, position.z)); return; }
      position.x = Math.max(-85, Math.min(85, position.x)); position.z = Math.max(-72.5, Math.min(81, position.z));
      if (position.z < -61.5) position.x = Math.max(-15.5, Math.min(7.5, position.x));
    }
  }

  /** Delegates human-vs-human body separation to `HumanSeparationSolver`. */
  resolveHumanSeparation(mover, pos, vel = null, opts = {}) { HumanSeparationSolver.resolveHumanSeparation(this, mover, pos, vel, opts); }

  /** Delegates human/reserved-slot point blocking check to `HumanSeparationSolver`. */
  isPointBlockedByHumanOrSlot(x, z, ownerId, radius = 0.20, opts = {}) { return HumanSeparationSolver.isPointBlocked(this, x, z, ownerId, radius, opts); }
}
