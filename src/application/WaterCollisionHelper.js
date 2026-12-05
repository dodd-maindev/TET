/**
 * Enforces realistic shoreline collision blocking against ponds and rivers while allowing
 * free walking across wooden bridges, pavilions, and piers.
 */
export class WaterCollisionHelper {
  /** Transforms world (x, z) into the local XZ frame of a rotated horizontal OBB. */
  static toLocalXZ(x, z, obb) {
    const dx = x - obb.cx, dz = z - obb.cz, c = Math.cos(obb.yaw || 0), s = Math.sin(obb.yaw || 0);
    return { lx: dx * c - dz * s, lz: dx * s + dz * c };
  }

  /** Returns true if world (x, z) lies within a walkable bridge/pier OBB expanded by margin. */
  static isInsideWalkableObb(x, z, obb, margin = 0) {
    const { lx, lz } = this.toLocalXZ(x, z, obb);
    return Math.abs(lx) <= obb.hx + margin && Math.abs(lz) <= obb.hz + margin;
  }

  /** Smoothly clamps world position inside a walkable OBB deck with edge inset. */
  static clampToWalkableObb(pos, obb, inset = 0.22) {
    const { lx, lz } = this.toLocalXZ(pos.x, pos.z, obb);
    const clx = Math.max(-(obb.hx - inset), Math.min(obb.hx - inset, lx));
    const clz = Math.max(-(obb.hz - inset), Math.min(obb.hz - inset, lz));
    const c = Math.cos(obb.yaw || 0), s = Math.sin(obb.yaw || 0);
    pos.x = obb.cx + clx * c + clz * s;
    pos.z = obb.cz - clx * s + clz * c;
  }

  /** Standard even-odd ray-casting point-in-polygon test on XZ. */
  static pointInPolygon(x, z, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], zi = pts[i][1], xj = pts[j][0], zj = pts[j][1];
      if (((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / ((zj - zi) || 1e-9) + xi)) inside = !inside;
    }
    return inside;
  }

  /** Finds closest perimeter point on a closed XZ polygon and squared distance to (x, z). */
  static closestPolygonPoint(x, z, pts) {
    let bestX = pts[0][0], bestZ = pts[0][1], minDistSq = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], az = pts[j][1], vx = pts[i][0] - ax, vz = pts[i][1] - az;
      const lenSq = vx * vx + vz * vz || 1e-9;
      const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / lenSq));
      const qx = ax + vx * t, qz = az + vz * t, dSq = (x - qx) ** 2 + (z - qz) ** 2;
      if (dSq < minDistSq) { minDistSq = dSq; bestX = qx; bestZ = qz; }
    }
    return { qx: bestX, qz: bestZ, dist: Math.sqrt(minDistSq) };
  }

  /** Prevents the player from entering water bodies while keeping bridges, pavilions, and piers walkable. */
  static resolveWaterZones(position, playerRadius, waterZones) {
    if (!waterZones?.length) return;
    for (const z of waterZones) {
      if (z.walkableObbs?.some((o) => this.isInsideWalkableObb(position.x, position.z, o, 0))) continue;
      let hit = false, targetX = position.x, targetZ = position.z;
      if (z.type === "ellipse") {
        const dx = position.x - z.cx, dz = position.z - z.cz, rx = z.rx + playerRadius, rz = z.rz + playerRadius;
        const n = Math.hypot(dx / rx, dz / rz);
        if (n < 1.0) { hit = true; const inv = 1.0 / Math.max(n, 1e-4); targetX = z.cx + dx * inv; targetZ = z.cz + dz * inv; }
      } else if (z.type === "polygon" && z.points?.length >= 3) {
        const inside = this.pointInPolygon(position.x, position.z, z.points);
        const { qx, qz, dist } = this.closestPolygonPoint(position.x, position.z, z.points);
        if (inside || dist < playerRadius) {
          hit = true;
          const vx = inside ? qx - position.x : position.x - qx, vz = inside ? qz - position.z : position.z - qz;
          const vLen = Math.hypot(vx, vz) || 1;
          targetX = qx + (vx / vLen) * playerRadius; targetZ = qz + (vz / vLen) * playerRadius;
        }
      }
      if (!hit) continue;
      const nearbyDeck = position.y >= 0.25 && z.walkableObbs?.find((o) => this.isInsideWalkableObb(position.x, position.z, o, playerRadius + 0.65));
      if (nearbyDeck) this.clampToWalkableObb(position, nearbyDeck, 0.22);
      else { position.x = targetX; position.z = targetZ; }
    }
  }
}
