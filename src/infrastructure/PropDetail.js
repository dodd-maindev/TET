import * as THREE from "three";

// Shared geometry survives template cloning and static batching without JSON serialization.
const details = new WeakMap();

/** Decode quantized attributes before applying the mobile mesh's node transform. */
export function registerDetail(original, source, transform, distance) {
  const low = source.clone();
  for (const key of ["position", "normal"]) {
    const attr = source.getAttribute(key);
    if (!attr || attr.array instanceof Float32Array) continue;
    const decoded = new THREE.BufferAttribute(new Float32Array(attr.count * 3), 3);
    for (let i = 0; i < attr.count; i++) decoded.setXYZ(i, attr.getX(i), attr.getY(i), attr.getZ(i));
    low.setAttribute(key, decoded);
  }
  low.applyMatrix4(transform);
  low.computeBoundingSphere();
  details.set(original, { low, distance });
  return low;
}

/** Index static props once. Keep whole-chunk bounds even when all instances move to one level. */
export function indexPropDetails(scene) {
  const meshes = [];
  scene.traverse(obj => {
    if (obj.isMesh && details.has(obj.geometry)) meshes.push(obj);
  });
  return meshes.map(mesh => {
    const high = mesh.geometry;
    const { low, distance } = details.get(high);
    const nearSq = distance ** 2, farSq = (distance + 2) ** 2;
    if (!mesh.isInstancedMesh) {
      const center = new THREE.Vector3();
      return (player, overview) => {
        center.setFromMatrixPosition(mesh.matrixWorld);
        const d2 = (player.x - center.x) ** 2 + (player.z - center.z) ** 2;
        mesh.geometry = overview || d2 > (mesh.geometry === high ? farSq : nearSq) ? low : high;
      };
    }

    const far = new THREE.InstancedMesh(low, mesh.material, mesh.count);
    far.castShadow = mesh.castShadow;
    far.receiveShadow = mesh.receiveShadow;
    far.userData.noCollide = true;
    far.matrixAutoUpdate = false;
    if (!mesh.boundingSphere) mesh.computeBoundingSphere();
    if (!mesh.boundingBox) mesh.computeBoundingBox();
    far.boundingSphere = mesh.boundingSphere.clone();
    far.boundingBox = mesh.boundingBox.clone();
    far.count = 0;
    mesh.add(far);
    const matrix = new THREE.Matrix4();
    const items = Array.from({ length: mesh.count }, (_, i) => {
      mesh.getMatrixAt(i, matrix);
      const pos = new THREE.Vector3().setFromMatrixPosition(matrix).applyMatrix4(mesh.matrixWorld);
      return { x: pos.x, z: pos.z, far: false, data: matrix.elements.slice() };
    });
    return (player, overview) => {
      let changed = false;
      for (const item of items) {
        const d2 = (player.x - item.x) ** 2 + (player.z - item.z) ** 2;
        const next = overview || d2 > (item.far ? nearSq : farSq);
        if (next !== item.far) changed = true;
        item.far = next;
      }
      if (!changed) return;
      mesh.count = far.count = 0;
      for (const item of items) {
        const target = item.far ? far : mesh;
        target.instanceMatrix.array.set(item.data, 16 * target.count++);
      }
      mesh.instanceMatrix.needsUpdate = far.instanceMatrix.needsUpdate = true;
    };
  });
}
