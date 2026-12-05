import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Merges static Three.js meshes sharing identical material signatures into spatial chunk
 * buffers, cutting draw calls while enabling frustum culling on behind/off-screen chunks.
 */
export class StaticMeshBatcher {
  /** Collects static meshes under root (excluding skipObjects) and batches by material + chunk. */
  static batchStaticMeshes(root, skipObjects = [], preserveMaterials = [], chunkSize = 0) {
    root.updateMatrixWorld(true);
    const skip = new Set((skipObjects || []).filter(Boolean));
    const keepMats = new Set((preserveMaterials || []).filter(Boolean));
    const isSkipped = (obj) => { for (let p = obj; p; p = p.parent) if (skip.has(p)) return true; return false; };
    const buckets = new Map(), box = new THREE.Box3(), ctr = new THREE.Vector3();

    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || !o.geometry || Array.isArray(o.material) || !o.material) return;
      if (isSkipped(o)) return;
      const m = o.material;
      let chunkKey = "";
      if (chunkSize > 0) {
        box.setFromObject(o).getCenter(ctr);
        chunkKey = `:${Math.floor(ctr.x / chunkSize)},${Math.floor(ctr.z / chunkSize)}`;
      }
      const key = (keepMats.has(m) || m.map || m.bumpMap || m.alphaMap
        ? `U:${m.uuid}:${m.vertexColors ? 1 : 0}:${o.castShadow ? 1 : 0}:${o.receiveShadow ? 1 : 0}`
        : `${m.type}:${m.color?.getHex?.() ?? 0}:${m.emissive?.getHex?.() ?? 0}:${(m.emissiveIntensity ?? 0).toFixed(2)}:${(m.roughness ?? 1).toFixed(2)}:${(m.metalness ?? 0).toFixed(2)}:${m.side}:${m.transparent ? 1 : 0}:${(m.opacity ?? 1).toFixed(2)}:${m.vertexColors ? 1 : 0}:${o.castShadow ? 1 : 0}:${o.receiveShadow ? 1 : 0}`) + chunkKey;
      if (!buckets.has(key)) buckets.set(key, { mat: m, cast: o.castShadow, recv: o.receiveShadow, list: [] });
      buckets.get(key).list.push(o);
    });

    const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const batchGroup = new THREE.Group(); batchGroup.name = "static-batch";
    let mergedCount = 0;

    for (const { mat, cast, recv, list } of buckets.values()) {
      if (list.length < 2) continue;
      const hasUv = list.every((o) => Boolean(o.geometry.attributes?.uv));
      const hasColor = list.every((o) => Boolean(o.geometry.attributes?.color));
      const attrs = ["position", "normal"];
      if (hasUv) attrs.push("uv");
      if (hasColor) attrs.push("color");
      const allowed = new Set(attrs);
      const geos = [];
      for (const o of list) {
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        if (!g.attributes.normal) g.computeVertexNormals();
        for (const attr of Object.keys(g.attributes)) if (!allowed.has(attr)) g.deleteAttribute(attr);
        g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(invRoot, o.matrixWorld));
        geos.push(g);
      }
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) continue;
      merged.computeBoundingBox(); merged.computeBoundingSphere();
      for (const o of list) { o.parent?.remove(o); o.geometry?.dispose?.(); }
      const batchMesh = new THREE.Mesh(merged, mat);
      batchMesh.castShadow = cast; batchMesh.receiveShadow = recv; batchMesh.frustumCulled = true;
      batchGroup.add(batchMesh); mergedCount += list.length;
    }

    if (batchGroup.children.length > 0) root.add(batchGroup);
    return mergedCount;
  }
}
