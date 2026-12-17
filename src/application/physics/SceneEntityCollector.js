import * as THREE from "three";
import { HouseEntity, FurnitureEntity } from "../../domain/entity/StructureEntity.js";
import { PropEntity } from "../../domain/entity/PropEntity.js";

/**
 * Traverses any Three.js scene and wraps structures, furniture, and props into `WorldEntity`
 * instances using stable UUID IDs and explicit `single` vs `composite` subtree rules.
 */
export class SceneEntityCollector {
  /** Scans `scene` with controlled recursion and registers typed entities into `physicsWorld`. */
  static collect(scene, physicsWorld, domain = "outdoor", { clear = true } = {}) {
    if (clear) physicsWorld.clear();
    else { physicsWorld.walkableMeshes = []; }
    physicsWorld.waterZones = scene.userData?.waterBlockZones || [];
    const waterMeshes = new Set(scene.userData?.waterMeshes || []);
    const isDynamicBoat = (o) => { for (let p = o; p; p = p.parent) if (p === scene.userData?.riverBoat) return true; return false; };
    scene.updateMatrixWorld(true);
    const ctx = { physicsWorld, domain, waterMeshes, isDynamicBoat, worldBox: new THREE.Box3(), worldSize: new THREE.Vector3() };
    this._visit(scene, null, ctx);
  }

  /** Recursively visits scene nodes; stops descending on `single` entities, descends into `composite` ones. */
  static _visit(obj, parentEntity, ctx) {
    if (obj.userData?.entity) {
      const ent = obj.userData.entity;
      ent.domain = ctx.domain;
      if (ent.colliderMode === "composite") {
        ctx.physicsWorld.registerEntity(ent);
        for (const child of obj.children) this._visit(child, ent, ctx);
      } else {
        ent.syncBoundsFromMesh();
        ctx.physicsWorld.registerEntity(ent);
      }
      return;
    }
    let nextParent = parentEntity;
    if (obj.isMesh && obj.geometry && !obj.userData?.noCollide && !ctx.waterMeshes.has(obj) && !ctx.isDynamicBoat(obj)) {
      obj.geometry.computeBoundingBox();
      const localBox = obj.geometry.boundingBox;
      if (localBox) {
        ctx.worldBox.copy(localBox).applyMatrix4(obj.matrixWorld);
        ctx.worldBox.getSize(ctx.worldSize);
        if (ctx.worldBox.max.y >= 0 && ctx.worldBox.max.y <= 0.72 && ctx.worldSize.y <= 0.62 && (ctx.worldSize.x >= 2.0 || ctx.worldSize.z >= 2.0)) {
          ctx.physicsWorld.walkableMeshes.push({ mesh: obj, minX: ctx.worldBox.min.x, maxX: ctx.worldBox.max.x, minZ: ctx.worldBox.min.z, maxZ: ctx.worldBox.max.z });
        }
        const skipFlat = obj.geometry.type === "PlaneGeometry" || (ctx.worldBox.max.y <= 0.72 && ctx.worldSize.y <= 0.62 && (ctx.worldSize.x >= 3.0 || ctx.worldSize.z >= 3.0));
        const skipHeight = !obj.userData.solidCollider && (ctx.worldBox.max.y <= 0.35 || ctx.worldBox.min.y >= 1.55);
        const skipHuge = !obj.userData.solidCollider && (ctx.worldSize.y < 0.32 || ctx.worldSize.x > 30 || ctx.worldSize.z > 30);
        if (!skipFlat && !skipHeight && !skipHuge) {
          const entity = this.wrapMeshAsEntity(obj, ctx.worldBox, ctx.worldSize, ctx.domain, parentEntity);
          ctx.physicsWorld.registerEntity(entity);
          nextParent = entity;
        }
      }
    }
    for (const child of obj.children) this._visit(child, nextParent, ctx);
  }

  /** Wraps a classified mesh into HouseEntity, FurnitureEntity, or PropEntity with UUID-stable ID. */
  static wrapMeshAsEntity(obj, worldBox, worldSize, domain, parentEntity = null) {
    const u = obj.userData || {}, uid = obj.uuid;
    if (u.seatCollider || u.furnitureType || (domain === "indoor" && worldBox.max.y < 2.2)) {
      return new FurnitureEntity({
        id: `${domain}-furniture-${uid}`, domain, meshRoot: obj, parentEntity,
        furnitureType: u.furnitureType || (u.seatCollider ? "seat" : "furniture"),
        isSeat: Boolean(u.seatCollider), isSolid: true,
      });
    }
    if (u.isHouse || (domain === "indoor" && worldSize.y >= 2.2) || (domain === "outdoor" && worldSize.x >= 2.4 && worldSize.z >= 2.4 && worldSize.y >= 2.0)) {
      return new HouseEntity({ id: `${domain}-house-${uid}`, domain, meshRoot: obj, parentEntity, portalId: u.portalId || null, isSolid: true });
    }
    const isCircle = Boolean(u.isCircleCollider);
    return new PropEntity({ id: `${domain}-prop-${uid}`, domain, meshRoot: obj, parentEntity, category: isCircle ? "flora_or_pillar" : "fence_or_prop", colliderShape: isCircle ? "circle" : "obb", isSolid: true, radius: null });
  }
}
