import * as THREE from "three";

const _box = new THREE.Box3(), _size = new THREE.Vector3(), _center = new THREE.Vector3();
let _nextEntityId = 1;

/** Root base class ("general") for every 3D object: dimensions, colliders, hierarchy, and disposal. */
export class WorldEntity {
  /** Creates a WorldEntity and auto-computes its collider bounds unless `colliderMode === "composite"`. */
  constructor({ id = null, kind = "prop", domain = "outdoor", meshRoot = null, colliderShape = "obb", colliderMode = "single", parentEntity = null, isSolid = true, isWalkable = false, isSeat = false, radius = null, height = 1.6 } = {}) {
    this.id = id || `${kind}-${_nextEntityId++}`;
    this.kind = kind;
    this.domain = domain;
    this.meshRoot = meshRoot;
    this.colliderShape = colliderShape;
    this.colliderMode = colliderMode === "composite" ? "composite" : "single";
    this.parentEntity = parentEntity;
    this.isSolid = this.colliderMode === "composite" ? false : Boolean(isSolid);
    this.isWalkable = Boolean(isWalkable);
    this.isSeat = Boolean(isSeat);
    this.physicsWorld = null;
    this.dimensions = { width: (radius || 0.3) * 2, height, depth: (radius || 0.3) * 2, radius: radius ?? 0.3 };
    this.collider = this._createEmptyCollider(radius ?? 0.3);
    if (meshRoot) {
      meshRoot.userData = meshRoot.userData || {};
      meshRoot.userData.entity = this;
      if (this.colliderMode === "single") this.syncBoundsFromMesh(radius);
    }
  }

  /** Builds a default collider descriptor matching spatial grid & OBB/circle solver contracts. */
  _createEmptyCollider(radius) {
    return { isCircle: this.colliderShape === "circle", circleRadius: radius, localBox: new THREE.Box3(), matrixWorld: new THREE.Matrix4(), invMatrixWorld: new THREE.Matrix4(), cx: 0, cz: 0, boundRadius: radius, mesh: this.meshRoot, entity: this, _qStamp: 0 };
  }

  /** Recomputes dimensions and collider geometry directly from live `meshRoot` world transforms. */
  syncBoundsFromMesh(explicitRadius = null) {
    if (!this.meshRoot) return this;
    this.meshRoot.updateWorldMatrix(true, true);
    const hasOwnGeo = Boolean(this.meshRoot.isMesh && this.meshRoot.geometry);
    if (hasOwnGeo) { this.meshRoot.geometry.computeBoundingBox(); _box.copy(this.meshRoot.geometry.boundingBox).applyMatrix4(this.meshRoot.matrixWorld); }
    else _box.setFromObject(this.meshRoot);
    const empty = _box.isEmpty();
    if (!empty) { _box.getSize(_size); _box.getCenter(_center); }
    else { _size.set(this.dimensions.width, this.dimensions.height, this.dimensions.depth); this.getWorldPosition(_center); }
    const col = this.collider; col.mesh = this.meshRoot; col.entity = this;
    if (this.colliderMode === "composite") { this.getWorldPosition(_center); col.cx = _center.x; col.cz = _center.z; return this; }
    if (this.colliderShape === "circle") {
      const m = this.meshRoot.matrixWorld.elements, xzScale = Math.max(Math.hypot(m[0], m[2]), Math.hypot(m[8], m[10])) || 1;
      const baseR = explicitRadius ?? (this.meshRoot.userData?.circleRadius ? this.meshRoot.userData.circleRadius * xzScale : Math.max(_size.x, _size.z) * 0.5);
      const finalR = explicitRadius !== null && this.meshRoot.userData?.circleRadius ? explicitRadius : baseR;
      this.dimensions = { width: finalR * 2, height: _size.y || this.dimensions.height, depth: finalR * 2, radius: finalR };
      col.isCircle = true; col.circleRadius = finalR; col.boundRadius = finalR;
      col.cx = _center.x; col.cz = _center.z;
    } else {
      const w = _size.x || this.dimensions.width, h = _size.y || this.dimensions.height, d = _size.z || this.dimensions.depth;
      this.dimensions = { width: w, height: h, depth: d, radius: Math.hypot(w, d) * 0.5 };
      col.isCircle = false; col.boundRadius = this.dimensions.radius; col.cx = _center.x; col.cz = _center.z;
      if (hasOwnGeo) { col.localBox.copy(this.meshRoot.geometry.boundingBox); col.matrixWorld.copy(this.meshRoot.matrixWorld); col.invMatrixWorld.copy(col.matrixWorld).invert(); }
      else {
        col.localBox.min.set(-w * 0.5, _box.min.y - _center.y, -d * 0.5); col.localBox.max.set(w * 0.5, _box.max.y - _center.y, d * 0.5);
        col.matrixWorld.makeTranslation(_center.x, _center.y, _center.z); col.invMatrixWorld.makeTranslation(-_center.x, -_center.y, -_center.z);
      }
    }
    this.physicsWorld?.refreshEntity?.(this);
    return this;
  }

  /** Returns the true world-space position of `meshRoot` (including nested parent transforms). */
  getWorldPosition(out = new THREE.Vector3()) {
    if (!this.meshRoot) return out.set(this.collider.cx, 0, this.collider.cz);
    this.meshRoot.updateWorldMatrix(true, false);
    return this.meshRoot.getWorldPosition(out);
  }

  /** Binds this entity into a shared `WorldPhysicsWorld` registry. */
  attachPhysics(physicsWorld) { this.physicsWorld = physicsWorld; physicsWorld?.registerEntity?.(this); return this; }

  /** Unregisters colliders and releases reserved interaction slots upon removal. */
  dispose() { this.physicsWorld?.slots?.releaseAllFor?.(this.id); this.physicsWorld?.unregisterEntity?.(this); this.physicsWorld = null; }
}
