import * as THREE from "three";

/**
 * Batches cloned static GLB props (trees, pots, static lanterns) marked with userData.noBatch
 * into frustum-culled spatial InstancedMesh chunks without altering mesh detail or sway targets.
 */
export class GlbInstancedBatcher {
  /** Walks ancestors to read any inherited glbCullDist and locate its owner node. */
  static findCullMeta(node) {
    let maxDist = 0, owner = null;
    for (let p = node; p; p = p.parent) {
      const d = p.userData?.glbCullDist;
      if (d > 0 && d > maxDist) { maxDist = d; owner = p; }
    }
    return { maxDist, owner };
  }

  /** Computes world position, local chunk transform, bounds, and instantiates one InstancedMesh per chunk. */
  static buildChunkInstance({ geo, mat, cast, recv, list }, chunkRoot) {
    if (!geo.boundingBox) geo.computeBoundingBox();
    const wp = new THREE.Vector3(), invChunk = new THREE.Matrix4();
    let cx = 0, cy = 0, cz = 0;
    for (const o of list) {
      wp.setFromMatrixPosition(o.matrixWorld);
      cx += wp.x; cy += wp.y; cz += wp.z;
    }
    const n = list.length;
    cx /= n; cy /= n; cz /= n;
    const inst = new THREE.InstancedMesh(geo, mat, n);
    inst.position.set(cx, cy, cz);
    inst.updateMatrix();
    invChunk.copy(inst.matrix).invert();

    const mLocal = new THREE.Matrix4(), bTmp = new THREE.Box3(), chunkBox = new THREE.Box3();
    let maxCullDist = 0;
    const touchedOwners = new Set();
    for (let i = 0; i < n; i += 1) {
      const o = list[i];
      mLocal.multiplyMatrices(invChunk, o.matrixWorld);
      inst.setMatrixAt(i, mLocal);
      bTmp.copy(geo.boundingBox).applyMatrix4(mLocal);
      chunkBox.union(bTmp);
      const { maxDist, owner } = this.findCullMeta(o);
      if (maxDist > maxCullDist) maxCullDist = maxDist;
      if (owner) touchedOwners.add(owner);
      o.parent?.remove(o);
    }
    for (const owner of touchedOwners) {
      let hasMesh = false;
      owner.traverse((c) => { if (c.isMesh) hasMesh = true; });
      if (!hasMesh && owner.userData) delete owner.userData.glbCullDist;
    }
    inst.boundingBox = chunkBox;
    inst.boundingSphere = chunkBox.getBoundingSphere(new THREE.Sphere());
    inst.instanceMatrix.needsUpdate = true;
    inst.castShadow = cast; inst.receiveShadow = recv;
    inst.frustumCulled = true; inst.matrixAutoUpdate = false;
    if (maxCullDist > 0) inst.userData.glbCullDist = maxCullDist + Math.min(10, inst.boundingSphere.radius);
    chunkRoot.add(inst);
  }

  /** Collects cloned static GLB meshes and groups identical geometry+material pairs per spatial chunk. */
  static batchStaticGlbs(root, skipObjects = [], chunkSize = 36) {
    root.updateMatrixWorld(true);
    const skip = new Set((skipObjects || []).filter(Boolean));
    const isSkipped = (obj) => { for (let p = obj; p; p = p.parent) if (skip.has(p)) return true; return false; };
    const buckets = new Map(), wp = new THREE.Vector3();

    root.traverse((o) => {
      if (!o.isMesh || !o.userData?.noBatch || o.isInstancedMesh || o.isSkinnedMesh) return;
      if (o.geometry?.isInstancedBufferGeometry || o.material?.isShaderMaterial || Array.isArray(o.material)) return;
      if (!o.visible || !o.geometry || !o.material || isSkipped(o)) return;
      wp.setFromMatrixPosition(o.matrixWorld);
      const key = `${o.geometry.uuid}:${o.material.uuid}:${o.castShadow ? 1 : 0}:${o.receiveShadow ? 1 : 0}:${Math.floor(wp.x / chunkSize)},${Math.floor(wp.z / chunkSize)}`;
      if (!buckets.has(key)) buckets.set(key, { geo: o.geometry, mat: o.material, cast: o.castShadow, recv: o.receiveShadow, list: [] });
      buckets.get(key).list.push(o);
    });

    const chunkRoot = new THREE.Group();
    chunkRoot.name = "glb-instanced-batch";
    let instancedMeshes = 0;
    for (const bucket of buckets.values()) {
      if (bucket.list.length < 2) continue;
      this.buildChunkInstance(bucket, chunkRoot);
      instancedMeshes += 1;
    }
    if (chunkRoot.children.length > 0) root.add(chunkRoot);
    return instancedMeshes;
  }
}
