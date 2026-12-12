import * as THREE from "three";

/**
 * Bakes a low-resolution "distance to shoreline" field for an organic water outline so the
 * shaders know real local depth (deep channel centre, shallow banks) instead of a radial guess.
 */
export class WaterShoreFieldBuilder {
  /** Returns the same smoothed world-space polygon used by CurvedPathBuilder.createOrganicPatch. */
  static buildWorldPolygon(outlineLocal, offsetX, offsetZ, samples = 48) {
    const curve = new THREE.SplineCurve(outlineLocal.map(([x, z]) => new THREE.Vector2(x, -z)));
    return curve.getPoints(samples).map((p) => [p.x + offsetX, -p.y + offsetZ]);
  }

  /** Bakes a DataTexture holding normalised inside-distance to the nearest shore edge. */
  static bake(polygon, resolution = 96, maxDistance = 8) {
    let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
    for (const [x, z] of polygon) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    const pad = 1.0, sizeX = maxX - minX + pad * 2, sizeZ = maxZ - minZ + pad * 2;
    const data = new Uint8Array(resolution * resolution * 4);
    for (let j = 0; j < resolution; j += 1) {
      for (let i = 0; i < resolution; i += 1) {
        const x = minX - pad + ((i + 0.5) / resolution) * sizeX, z = minZ - pad + ((j + 0.5) / resolution) * sizeZ;
        const inside = this.pointInPolygon(x, z, polygon);
        const d = inside ? Math.min(1, this.edgeDistance(x, z, polygon) / maxDistance) : 0;
        const k = (j * resolution + i) * 4, v = Math.round(d * 255);
        data[k] = v; data[k + 1] = inside ? 255 : 0; data[k + 2] = 0; data[k + 3] = 255;
      }
    }
    const texture = new THREE.DataTexture(data, resolution, resolution, THREE.RGBAFormat);
    texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearFilter;
    texture.wrapS = THREE.ClampToEdgeWrapping; texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;
    return {
      texture, maxDistance, data, resolution,
      boxMin: new THREE.Vector2(minX - pad, minZ - pad), boxSize: new THREE.Vector2(sizeX, sizeZ),
    };
  }

  /** Bilinearly samples the baked field in JS: returns shore distance (m) and inside factor (0..1). */
  static sample(field, x, z) {
    const r = field.resolution, fx = ((x - field.boxMin.x) / field.boxSize.x) * r - 0.5, fz = ((z - field.boxMin.y) / field.boxSize.y) * r - 0.5;
    const i0 = Math.max(0, Math.min(r - 1, Math.floor(fx))), j0 = Math.max(0, Math.min(r - 1, Math.floor(fz)));
    const i1 = Math.min(r - 1, i0 + 1), j1 = Math.min(r - 1, j0 + 1), tx = Math.max(0, Math.min(1, fx - i0)), tz = Math.max(0, Math.min(1, fz - j0));
    const at = (i, j, c) => field.data[(j * r + i) * 4 + c] / 255;
    const lerp2 = (c) => (at(i0, j0, c) * (1 - tx) + at(i1, j0, c) * tx) * (1 - tz) + (at(i0, j1, c) * (1 - tx) + at(i1, j1, c) * tx) * tz;
    return { sd: lerp2(0) * field.maxDistance, inside: lerp2(1) };
  }

  /** Even-odd ray casting point-in-polygon test in the XZ plane. */
  static pointInPolygon(x, z, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
      const [xi, zi] = poly[i], [xj, zj] = poly[j];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }

  /** Shortest distance from (x, z) to any polygon edge segment. */
  static edgeDistance(x, z, poly) {
    let best = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
      const [ax, az] = poly[j], [bx, bz] = poly[i], ex = bx - ax, ez = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez + 1e-9)));
      best = Math.min(best, Math.hypot(x - (ax + ex * t), z - (az + ez * t)));
    }
    return best;
  }
}
