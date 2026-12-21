import { Matrix4, Sphere } from "three";

const transform = new Matrix4();
const batchSphere = new Sphere();
const cache = new WeakMap();

/** World-space bounds are refreshed only when the underlying batch changes. */
function bounds(mesh) {
  const attr = mesh.instanceMatrix, geo = mesh.geometry;
  let data = cache.get(mesh);
  if (!data || data.matrix !== attr || data.color !== mesh.instanceColor) {
    data = { matrix: attr, color: mesh.instanceColor, world: new Matrix4(),
      spheres: [], packed: attr.array.slice(), tints: mesh.instanceColor?.array.slice() };
    cache.set(mesh, data);
  }
  if (data.version !== attr.version || data.geo !== geo || data.count !== mesh.count ||
      !data.world.equals(mesh.matrixWorld) || data.positions !== geo.attributes.position?.version) {
    if (!geo.boundingSphere || data.geo === geo && data.positions !== geo.attributes.position?.version) geo.computeBoundingSphere();
    // Never let Three derive permanent bounds from a temporarily shortened list.
    if (!mesh.boundingSphere || data.version !== undefined && (data.version !== attr.version || data.count !== mesh.count)) mesh.computeBoundingSphere();
    data.world.copy(mesh.matrixWorld);
    data.version = attr.version;
    data.positions = geo.attributes.position?.version;
    data.count = mesh.count;
    data.geo = geo;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, transform);
      const s = data.spheres[i] ??= new Sphere();
      s.copy(geo.boundingSphere).applyMatrix4(transform).applyMatrix4(data.world);
      s.radius += 0.35; // wind and grass bending in vertex shaders
    }
  }
  return data;
}

function swap(attr, array, count) {
  const previous = attr.array;
  attr.array = array;
  attr.clearUpdateRanges();
  if (count) attr.addUpdateRange(0, count * attr.itemSize);
  attr.needsUpdate = true;
  return previous;
}

/** Leave logical indices and raycasts untouched outside the draw pass. */
export function filterInstances(mesh, view) {
  if (!mesh.count || mesh.userData?.skipInstanceFilter || mesh.morphTexture || mesh.geometry.isInstancedBufferGeometry) return;
  if (mesh.boundingSphere) {
    batchSphere.copy(mesh.boundingSphere).applyMatrix4(mesh.matrixWorld);
    if (!view.intersects(batchSphere)) return view.hide(mesh);
    if (view.containsBatch?.(batchSphere)) return;
  }
  const data = bounds(mesh);
  let n = 0, prefix = 0;
  for (let i = 0; i < mesh.count; i++) {
    if (!view.intersects(data.spheres[i])) continue;
    if (n === i) prefix++;
    else {
      for (let j = 0; j < 16; j++) data.packed[n * 16 + j] = data.matrix.array[i * 16 + j];
      if (data.color) for (let j = 0; j < 3; j++) data.tints[n * 3 + j] = data.color.array[i * 3 + j];
    }
    n++;
  }
  if (n === mesh.count) return;
  if (!n) return view.hide(mesh);
  // Copy the unchanged prefix only for a partially visible batch.
  data.packed.set(data.matrix.array.subarray(0, prefix * 16));
  if (data.color) data.tints.set(data.color.array.subarray(0, prefix * 3));
  data.original = swap(data.matrix, data.packed, n);
  if (data.color) data.originalColor = swap(data.color, data.tints, n);
  mesh.count = n;
  view.batches.push(mesh);
}

export function restoreInstances(mesh) {
  const data = cache.get(mesh);
  mesh.count = data.count;
  swap(data.matrix, data.original, 0);
  if (data.color) swap(data.color, data.originalColor, 0);
  data.version = data.matrix.version;
}
