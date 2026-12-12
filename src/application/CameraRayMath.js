/**
 * Zero-allocation ray-vs-OBB and ray-vs-elliptical-cylinder intersection helpers
 * used by CameraCollisionResolver in collider local space.
 */
export class CameraRayMath {
  /** Intersects a ray with an AABB in collider local space while guarding grazing edge exits. */
  static intersectRayObb(o, d, b, maxT, insideTol = 0.16) {
    let tEnter = -Infinity;
    let tExit = Infinity;
    for (let a = 0; a < 3; a += 1) {
      const origin = a === 0 ? o.x : a === 1 ? o.y : o.z;
      const dir = a === 0 ? d.x : a === 1 ? d.y : d.z;
      const bMin = a === 0 ? b.minX : a === 1 ? b.minY : b.minZ;
      const bMax = a === 0 ? b.maxX : a === 1 ? b.maxY : b.maxZ;
      if (Math.abs(dir) < 1e-6) {
        if (origin < bMin || origin > bMax) return null;
      } else {
        let t1 = (bMin - origin) / dir;
        let t2 = (bMax - origin) / dir;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tEnter = Math.max(tEnter, t1);
        tExit = Math.min(tExit, t2);
        if (tEnter > tExit) return null;
      }
    }
    if (tExit < 0.01 || tEnter > maxT) return null;
    if (tEnter > 0.01) return tEnter;
    return (tExit >= maxT || tExit > insideTol) ? 0.01 : null;
  }

  /** Intersects a ray with a capped vertical elliptical cylinder in collider local space. */
  static intersectRayEllipticalCylinder(o, d, c, maxT, insideTol = 0.18) {
    let tY0 = -Infinity;
    let tY1 = Infinity;
    if (Math.abs(d.y) < 1e-6) {
      if (o.y < c.minY || o.y > c.maxY) return null;
    } else {
      tY0 = (c.minY - o.y) / d.y;
      tY1 = (c.maxY - o.y) / d.y;
      if (tY0 > tY1) { const tmp = tY0; tY0 = tY1; tY1 = tmp; }
    }

    const lx = c.lx ?? c.cx;
    const lz = c.lz ?? c.cz;
    const ox = (o.x - lx) / c.rx;
    const oz = (o.z - lz) / c.rz;
    const dx = d.x / c.rx;
    const dz = d.z / c.rz;
    const a = dx * dx + dz * dz;
    let tS0 = -Infinity;
    let tS1 = Infinity;
    if (a < 1e-8) {
      if (ox * ox + oz * oz > 1) return null;
    } else {
      const b = ox * dx + oz * dz;
      const q = ox * ox + oz * oz - 1;
      const disc = b * b - a * q;
      if (disc < 0) return null;
      const sq = Math.sqrt(disc);
      tS0 = (-b - sq) / a;
      tS1 = (-b + sq) / a;
    }

    const tEnter = Math.max(tY0, tS0);
    const tExit = Math.min(tY1, tS1);
    if (tEnter > tExit || tExit < 0.01 || tEnter > maxT) return null;
    if (tEnter > 0.01) return tEnter;
    return (tExit >= maxT || tExit > insideTol) ? 0.01 : null;
  }
}
