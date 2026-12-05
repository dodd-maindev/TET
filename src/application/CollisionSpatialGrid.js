/**
 * Uniform 2D spatial hash grid indexing static OBB colliders by XZ grid cells
 * for O(1) broad-phase neighbor lookup without per-frame allocations.
 */
export class CollisionSpatialGrid {
  /** Creates a spatial grid with the given world-space cell size in meters. */
  constructor(cellSize = 10) {
    this.cellSize = cellSize;
    this.cells = new Map();
    this._stamp = 0;
  }

  /** Clears all indexed grid cells and resets query stamps. */
  clear() {
    this.cells.clear();
    this._stamp = 0;
  }

  /** Registers an OBB collider across every XZ grid cell overlapped by its bounding radius. */
  insert(collider) {
    const s = this.cellSize, r = collider.boundRadius + 1.0;
    const minGx = Math.floor((collider.cx - r) / s), maxGx = Math.floor((collider.cx + r) / s);
    const minGz = Math.floor((collider.cz - r) / s), maxGz = Math.floor((collider.cz + r) / s);
    for (let gx = minGx; gx <= maxGx; gx += 1) {
      for (let gz = minGz; gz <= maxGz; gz += 1) {
        const key = `${gx},${gz}`;
        let bucket = this.cells.get(key);
        if (!bucket) { bucket = []; this.cells.set(key, bucket); }
        bucket.push(collider);
      }
    }
  }

  /** Populates and returns `out` with unique colliders overlapping the circle at (x, z). */
  query(x, z, radius, out) {
    out.length = 0;
    const stamp = ++this._stamp, s = this.cellSize, pad = radius + 0.25;
    const minGx = Math.floor((x - pad) / s), maxGx = Math.floor((x + pad) / s);
    const minGz = Math.floor((z - pad) / s), maxGz = Math.floor((z + pad) / s);
    for (let gx = minGx; gx <= maxGx; gx += 1) {
      for (let gz = minGz; gz <= maxGz; gz += 1) {
        const bucket = this.cells.get(`${gx},${gz}`);
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i += 1) {
          const col = bucket[i];
          if (col._qStamp === stamp) continue;
          col._qStamp = stamp;
          out.push(col);
        }
      }
    }
    return out;
  }
}
