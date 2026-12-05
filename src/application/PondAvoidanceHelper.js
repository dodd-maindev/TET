/**
 * Computes predictive early avoidance and lateral maritime swerve vectors so swimming Koi,
 * pond frogs, and lotus pads gracefully steer clear of each other before colliding.
 */
export class PondAvoidanceHelper {
  /** Evaluates look-ahead and radial distances to obstacles and returns an avoidance steer vector. */
  static computeAvoidanceVector(pos, yaw, obstacles, lookAhead = 0.85) {
    const fwdX = Math.sin(yaw), fwdZ = Math.cos(yaw);
    const rightX = fwdZ, rightZ = -fwdX;
    const lx = pos.x + fwdX * lookAhead, lz = pos.z + fwdZ * lookAhead;
    let sx = 0, sz = 0, urgency = 0;
    for (const ob of obstacles) {
      if (!ob) continue;
      const rx = ob.x - pos.x, rz = ob.z - pos.z;
      const dNow = Math.hypot(rx, rz);
      const dAhead = Math.hypot(ob.x - lx, ob.z - lz);
      const d = Math.min(dNow, dAhead);
      if (d >= ob.guard) continue;
      const u = ((ob.guard - d) / Math.max(ob.guard, 0.1)) ** 2 * (ob.weight || 5.0);
      urgency = Math.max(urgency, (ob.guard - d) / Math.max(ob.guard, 0.1));
      const inv = 1 / Math.max(dNow, 1e-4);
      sx -= rx * inv * u; sz -= rz * inv * u;
      const ahead = rx * fwdX + rz * fwdZ;
      if (ahead > -0.25) {
        const side = rx * rightX + rz * rightZ;
        const swerve = Math.abs(side) < 0.25 ? 1 : (side > 0 ? -1 : 1);
        sx += rightX * swerve * u * 1.35;
        sz += rightZ * swerve * u * 1.35;
      }
    }
    return { sx, sz, urgency };
  }

  /** Builds predictive obstacle list for swimming frogs against Koi, sibling frogs, lotus pads/flowers, and pavilion. */
  static buildFrogObstacles(i, targetPadIdx, frogs, lotusPads, carpList, b) {
    const obs = [{ x: b.pavX, z: b.pavZ, guard: b.pavR + 1.2, weight: 7.5 }];
    for (const c of carpList) obs.push({ x: c.position.x, z: c.position.z, guard: 2.2, weight: 7.5 });
    frogs.forEach((f, j) => { if (j !== i && Math.abs(f.position.y - 0.195) <= 0.05) obs.push({ x: f.position.x, z: f.position.z, guard: 1.9, weight: 6.5 }); });
    lotusPads.forEach((p, idx) => {
      if (idx === targetPadIdx) return;
      if (p.hasFlower) obs.push({ x: p.flowerX, z: p.flowerZ, guard: 0.95, weight: 6.0 });
      obs.push({ x: p.x, z: p.z, guard: (p.radius || 0.7) + 0.75, weight: 5.0 });
    });
    return obs;
  }

  /** Picks a random open-water exploration goal far across the entire pond clear of pavilion & lotus pads. */
  static pickRandomPondGoal(fromX, fromZ, b, lotusPads = [], minDist = 7.5) {
    for (let k = 0; k < 18; k++) {
      const a = Math.random() * Math.PI * 2, r = 0.25 + Math.sqrt(Math.random()) * 0.62;
      const gx = b.cx + Math.cos(a) * b.rx * r, gz = b.cz + Math.sin(a) * b.rz * r;
      if (Math.hypot(gx - b.pavX, gz - b.pavZ) < b.pavR + 1.25) continue;
      if (lotusPads.some((p) => Math.hypot(gx - p.x, gz - p.z) < (p.radius || 0.7) + 0.7)) continue;
      if (Math.hypot(gx - fromX, gz - fromZ) >= minDist || k === 17) return { x: gx, z: gz };
    }
    const opp = Math.atan2(fromZ - b.cz, fromX - b.cx) + Math.PI + (Math.random() - 0.5) * 1.1;
    return { x: b.cx + Math.cos(opp) * b.rx * 0.68, z: b.cz + Math.sin(opp) * b.rz * 0.68 };
  }
}
