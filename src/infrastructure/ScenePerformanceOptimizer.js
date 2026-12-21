import * as THREE from "three";
import { StaticMeshBatcher } from "./StaticMeshBatcher.js";
import { GlbInstancedBatcher } from "./GlbInstancedBatcher.js";
import { GlbTextureMemoryOptimizer } from "./GlbTextureMemoryOptimizer.js";

/**
 * Optimizes built static village geometry for 120 FPS rendering by converting matte PBR shaders
 * to MeshLambertMaterial, batching chunks, pruning empty groups, and freezing static matrices.
 */
export class ScenePerformanceOptimizer {
  /** Converts matte MeshStandardMaterials, runs spatial batching, prunes empty nodes, and freezes static transforms. */
  static optimizeStaticVillage(scene, skipObjects = [], preserveMaterials = [], chunkSize = 96) {
    const skip = new Set((skipObjects || []).filter(Boolean));
    const keepMats = new Set((preserveMaterials || []).map((t) => t?.mat || t).filter(Boolean));
    const isSkipped = (obj) => { for (let p = obj; p; p = p.parent) if (skip.has(p)) return true; return false; };

    this.convertMatteMaterials(scene, keepMats);
    const mergedCount = StaticMeshBatcher.batchStaticMeshes(scene, skipObjects, preserveMaterials, chunkSize);
    GlbInstancedBatcher.batchStaticGlbs(scene, skipObjects, GlbTextureMemoryOptimizer.isTouchMobile() ? 18 : 26);
    const dynamicNodes = this.collectDynamicNodes(scene, skip);
    this.pruneEmptyGroups(scene, dynamicNodes);
    this.freezeStaticMatrices(scene, dynamicNodes);
    return mergedCount;
  }

  /** Converts non-metallic bump-free village MeshStandardMaterials (including non-VRM sway/door meshes) into cached MeshLambertMaterials. */
  static convertMatteMaterials(scene, keepMats) {
    const cache = new Map(), oldMats = new Set();
    scene.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.material) return;
      const m = o.material;
      if (!m.isMeshStandardMaterial || keepMats.has(m) || (m.metalness ?? 0) > 0.15 || m.bumpMap || m.emissiveMap || m.normalMap) return;
      const key = `${m.color?.getHex?.() ?? 0xffffff}:${m.map?.uuid || ""}:${m.alphaMap?.uuid || ""}:${m.emissive?.getHex?.() ?? 0}:${(m.emissiveIntensity ?? 1).toFixed(2)}:${m.vertexColors ? 1 : 0}:${m.transparent ? 1 : 0}:${(m.opacity ?? 1).toFixed(2)}:${(m.alphaTest ?? 0).toFixed(2)}:${m.side}:${m.depthWrite ? 1 : 0}:${m.fog !== false ? 1 : 0}`;
      let lambert = cache.get(key);
      if (!lambert) {
        lambert = new THREE.MeshLambertMaterial({
          color: m.color ? m.color.clone() : new THREE.Color(0xffffff),
          map: m.map || null, alphaMap: m.alphaMap || null,
          emissive: m.emissive ? m.emissive.clone() : new THREE.Color(0x000000),
          emissiveIntensity: m.emissiveIntensity ?? 1,
          vertexColors: Boolean(m.vertexColors), transparent: Boolean(m.transparent),
          opacity: m.opacity ?? 1, alphaTest: m.alphaTest ?? 0,
          side: m.side ?? THREE.FrontSide, depthWrite: m.depthWrite ?? true, fog: m.fog !== false,
        });
        cache.set(key, lambert);
      }
      oldMats.add(m);
      o.material = lambert;
    });
    for (const m of oldMats) m.dispose?.();
  }

  /** Collects the scene, lights, and every skip object with its ancestors and descendants. */
  static collectDynamicNodes(scene, skip) {
    const dynamicNodes = new Set([scene]);
    const markSubtree = (root) => root.traverse((n) => dynamicNodes.add(n));
    const markAncestors = (node) => { for (let p = node; p; p = p.parent) dynamicNodes.add(p); };
    for (const s of skip) { markAncestors(s); markSubtree(s); }
    scene.traverse((o) => { if (o.isLight || o.isSkinnedMesh) { dynamicNodes.add(o); markAncestors(o); } });
    return dynamicNodes;
  }

  /** Iteratively prunes empty unnamed Group/Object3D containers left behind after batching. */
  static pruneEmptyGroups(scene, dynamicNodes) {
    let removed = true;
    while (removed) {
      removed = false;
      const toRemove = [];
      scene.traverse((o) => {
        if (dynamicNodes.has(o) || o.isMesh || o.isLight || o.name || o.children.length > 0) return;
        if (Object.keys(o.userData || {}).length > 0) return;
        toRemove.push(o);
      });
      for (const o of toRemove) { o.parent?.remove(o); removed = true; }
    }
  }

  /** Freezes matrixAutoUpdate on all truly static objects so WebGL skips static matrix rebuilds per frame. */
  static freezeStaticMatrices(scene, dynamicNodes) {
    // A dirty identity root forces every frozen child to recompute its world matrix.
    if (scene.isScene) { scene.updateMatrix(); scene.matrixAutoUpdate = false; }
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (dynamicNodes.has(o)) return;
      o.matrixAutoUpdate = false;
      o.updateMatrix();
    });
  }
}
