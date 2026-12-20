/** Shuffle once so smaller draw counts cover the entire meadow, including its far edge. */
export function distributeInstances(mesh) {
  let seed = 2026;
  const attributes = [mesh.instanceMatrix, mesh.instanceColor].filter(Boolean);
  for (let i = mesh.count - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    for (const { array, itemSize } of attributes) {
      for (let k = 0; k < itemSize; k++) {
        const a = i * itemSize + k, b = j * itemSize + k;
        const tmp = array[a];
        array[a] = array[b];
        array[b] = tmp;
      }
    }
  }
  for (const attr of attributes) attr.needsUpdate = true;
}
