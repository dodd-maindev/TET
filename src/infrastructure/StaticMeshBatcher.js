import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Merges static Three.js meshes into tight frustum-culled spatial chunks while preserving
 * indexed buffers (gl.drawElements) and baking untextured Lambert colors into vertex attributes.
 */
export class StaticMeshBatcher {
  /** Ensures geometry carries an index buffer so mergeGeometries preserves indexed vertex sharing. */
  static ensureIndexed(geo) {
    if (geo.index) return geo;
    const count = geo.attributes.position?.count || 0;
    const idx = count > 65535 ? new Uint32Array(count) : new Uint16Array(count);
    for (let i = 0; i < count; i += 1) idx[i] = i;
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    return geo;
  }

  /** Bakes uniform material color into vertex colors so differing-color opaque Lambert meshes merge together. */
  static bakeVertexColor(geo, matColor) {
    const count = geo.attributes.position.count, r = matColor?.r ?? 1, g = matColor?.g ?? 1, b = matColor?.b ?? 1;
    const existing = geo.attributes.color;
    if (existing) {
      for (let i = 0; i < count; i += 1) existing.setXYZ(i, existing.getX(i) * r, existing.getY(i) * g, existing.getZ(i) * b);
      return;
    }
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < arr.length; i += 3) { arr[i] = r; arr[i + 1] = g; arr[i + 2] = b; }
    geo.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  }

  /** Collects static meshes under root and batches them into indexed frustum-friendly spatial chunks. */
  static batchStaticMeshes(root, skipObjects = [], preserveMaterials = [], chunkSize = 48) {
    root.updateMatrixWorld(true);
    const skip = new Set((skipObjects || []).filter(Boolean));
    const keepMats = new Set((preserveMaterials || []).map((t) => t?.mat || t).filter(Boolean));
    const isSkipped = (obj) => { for (let p = obj; p; p = p.parent) if (skip.has(p)) return true; return false; };
    const buckets = new Map(), vcMats = new Map(), box = new THREE.Box3(), ctr = new THREE.Vector3(), sz = new THREE.Vector3();

    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.geometry?.isInstancedBufferGeometry || o.material?.isShaderMaterial || o.userData?.noBatch || !o.visible || !o.geometry || Array.isArray(o.material) || !o.material) return;
      if (isSkipped(o)) return;
      const m = o.material;
      box.setFromObject(o).getCenter(ctr); box.getSize(sz);
      const canVertexBatch = Math.max(sz.x, sz.z) <= 36 && !keepMats.has(m) && m.isMeshLambertMaterial && !m.map && !m.bumpMap && !m.alphaMap && !m.transparent && (m.emissive?.getHex?.() ?? 0) === 0;
      const cell = canVertexBatch ? 28 : (chunkSize || 48);
      const chunkKey = cell > 0 ? `:${Math.floor(ctr.x / cell)},${Math.floor(ctr.z / cell)}` : "";
      const key = (canVertexBatch
        ? `VC:${m.side}:${o.castShadow ? 1 : 0}:${o.receiveShadow ? 1 : 0}`
        : keepMats.has(m)
          ? `U:${m.uuid}:${m.vertexColors ? 1 : 0}:${o.castShadow ? 1 : 0}:${o.receiveShadow ? 1 : 0}`
          : `T:${m.type}:${m.map?.uuid || ""}:${m.bumpMap?.uuid || ""}:${m.alphaMap?.uuid || ""}:${m.color?.getHex?.() ?? 0}:${m.emissive?.getHex?.() ?? 0}:${(m.emissiveIntensity ?? 0).toFixed(2)}:${(m.roughness ?? 1).toFixed(2)}:${(m.metalness ?? 0).toFixed(2)}:${m.side}:${m.transparent ? 1 : 0}:${(m.opacity ?? 1).toFixed(2)}:${m.vertexColors ? 1 : 0}:${o.castShadow ? 1 : 0}:${o.receiveShadow ? 1 : 0}`) + chunkKey;
      if (!buckets.has(key)) buckets.set(key, { mat: m, isVc: canVertexBatch, cast: o.castShadow, recv: o.receiveShadow, list: [] });
      buckets.get(key).list.push(o);
    });

    const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert(), batchGroup = new THREE.Group();
    batchGroup.name = "static-batch"; let mergedCount = 0;

    for (const { mat, isVc, cast, recv, list } of buckets.values()) {
      if (list.length < 2) continue;
      const hasUv = !isVc && list.every((o) => Boolean(o.geometry.attributes?.uv));
      const hasColor = isVc || list.every((o) => Boolean(o.geometry.attributes?.color));
      const allowed = new Set(["position", "normal"]);
      if (hasUv) allowed.add("uv");
      if (hasColor) allowed.add("color");
      const geos = [];
      for (const o of list) {
        const g = this.ensureIndexed(o.geometry.clone());
        if (!g.attributes.normal) g.computeVertexNormals();
        if (isVc) this.bakeVertexColor(g, o.material.color);
        for (const attr of Object.keys(g.attributes)) if (!allowed.has(attr)) g.deleteAttribute(attr);
        g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(invRoot, o.matrixWorld));
        geos.push(g);
      }
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) continue;
      merged.computeBoundingBox(); merged.computeBoundingSphere();
      for (const o of list) { o.parent?.remove(o); o.geometry?.dispose?.(); }
      let outMat = mat;
      if (isVc) {
        if (!vcMats.has(mat.side)) vcMats.set(mat.side, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: mat.side }));
        outMat = vcMats.get(mat.side);
      }
      const batchMesh = new THREE.Mesh(merged, outMat);
      batchMesh.castShadow = cast; batchMesh.receiveShadow = recv; batchMesh.frustumCulled = true;
      batchGroup.add(batchMesh); mergedCount += list.length;
    }

    if (batchGroup.children.length > 0) root.add(batchGroup);
    return mergedCount;
  }
}
