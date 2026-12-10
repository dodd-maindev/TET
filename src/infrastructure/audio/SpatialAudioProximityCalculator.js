const RIVER_BANK = [[82, 26], [64, 38], [48, 46], [42, 55], [34, 65], [22, 74], [6, 95]];
const BIRD_HABITATS = [[-54, -40], [-48, 48], [52, -44], [-15.5, -58.5], [-3, 51.5]];
const POND_CENTER = [-3, 51.5];

/**
 * Computes distance falloff and camera-relative stereo panning for spatial village audio habitats.
 */
export class SpatialAudioProximityCalculator {
  /** Returns normalized proximity [0..1] using smooth inverse-distance power curve. */
  static falloff(dist, nearDist, farDist, power = 1.6) {
    if (dist >= farDist) return 0;
    if (dist <= nearDist) return 1;
    return Math.pow(1 - (dist - nearDist) / (farDist - nearDist), power);
  }

  /** Computes camera-relative stereo pan [-0.85..0.85] toward world source (sx, sz). */
  static computePan(px, pz, sx, sz, listenerYaw = 0) {
    const dx = sx - px, dz = sz - pz, dist = Math.hypot(dx, dz);
    if (dist < 0.35) return 0;
    const rx = Math.cos(listenerYaw), rz = -Math.sin(listenerYaw);
    const dot = (dx * rx + dz * rz) / dist;
    return Math.max(-0.85, Math.min(0.85, dot * 0.85));
  }

  /** Finds the closest point & distance from (px, pz) to an array of [x, z] waypoints. */
  static nearestPoint(px, pz, points) {
    let bestD = Infinity, bx = points[0][0], bz = points[0][1];
    for (const [x, z] of points) {
      const d = Math.hypot(px - x, pz - z);
      if (d < bestD) { bestD = d; bx = x; bz = z; }
    }
    return { dist: bestD, x: bx, z: bz };
  }

  /** Computes exact shortest distance & pan to the winding countryside river channel. */
  static getRiverSpatial(pose, listenerYaw = 0) {
    let bestD = Infinity, bx = RIVER_BANK[0][0], bz = RIVER_BANK[0][1];
    for (let i = 0; i < RIVER_BANK.length - 1; i += 1) {
      const [ax, az] = RIVER_BANK[i], [cx, cz] = RIVER_BANK[i + 1];
      const vx = cx - ax, vz = cz - az, l2 = vx * vx + vz * vz;
      const t = l2 > 0 ? Math.max(0, Math.min(1, ((pose.x - ax) * vx + (pose.z - az) * vz) / l2)) : 0;
      const qx = ax + vx * t, qz = az + vz * t, d = Math.hypot(pose.x - qx, pose.z - qz);
      if (d < bestD) { bestD = d; bx = qx; bz = qz; }
    }
    return { dist: bestD, proximity: this.falloff(bestD, 4, 56, 1.65), pan: this.computePan(pose.x, pose.z, bx, bz, listenerYaw), x: bx, z: bz };
  }

  /** Computes distance, proximity, and stereo pan to the Carp Pond water & frogs. */
  static getPondSpatial(pose, listenerYaw = 0) {
    const dist = Math.hypot(pose.x - POND_CENTER[0], pose.z - POND_CENTER[1]);
    return { dist, proximity: this.falloff(dist, 6, 38, 1.5), pan: this.computePan(pose.x, pose.z, POND_CENTER[0], POND_CENTER[1], listenerYaw) };
  }

  /** Computes distance, proximity, and pan to the nearest dense village bird habitat. */
  static getBirdSpatial(pose, listenerYaw = 0) {
    const near = this.nearestPoint(pose.x, pose.z, BIRD_HABITATS);
    return { dist: near.dist, proximity: this.falloff(near.dist, 10, 54, 1.45), pan: this.computePan(pose.x, pose.z, near.x, near.z, listenerYaw) };
  }

  /** Computes proximity & pan to wet grass/water frog, nhai, and cricket habitats. */
  static getChorusSpatial(pose, listenerYaw = 0, riverSpatial = null) {
    const rv = riverSpatial || this.getRiverSpatial(pose, listenerYaw);
    const near = this.nearestPoint(pose.x, pose.z, [POND_CENTER, [rv.x, rv.z], [-48, 48], [-54, -40]]);
    return { dist: near.dist, proximity: this.falloff(near.dist, 9, 48, 1.4), pan: this.computePan(pose.x, pose.z, near.x, near.z, listenerYaw) };
  }

  /** Computes proximity & pan to spinning Tet courtyard pinwheels. */
  static getPinwheelSpatial(pose, listenerYaw = 0, hasPinwheel = false) {
    const pts = hasPinwheel ? [[-20.5, -20.5], [-2.5, -8.1]] : [[-20.5, -20.5]];
    const near = this.nearestPoint(pose.x, pose.z, pts);
    return { dist: near.dist, proximity: this.falloff(near.dist, 1.5, 11, 1.5), pan: this.computePan(pose.x, pose.z, near.x, near.z, listenerYaw) };
  }
}
