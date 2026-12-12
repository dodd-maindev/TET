export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Computes signed inside flag, edge distance, and unit inward normal for a closed XZ polygon. */
export function polyMetric(x, z, poly) {
  let inside = false, minD2 = Infinity, cx = x, cz = z;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[j], [bx, bz] = poly[i];
    if (((az > z) !== (bz > z)) && (x < ((bx - ax) * (z - az)) / ((bz - az) || 1e-6) + ax)) inside = !inside;
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
    const px = ax + dx * t, pz = az + dz * t, d2 = (x - px) ** 2 + (z - pz) ** 2;
    if (d2 < minD2) { minD2 = d2; cx = px; cz = pz; }
  }
  const dist = Math.sqrt(minD2) || 0.001, s = inside ? 1 : -1;
  return { inside, dist, nx: ((x - cx) / dist) * s, nz: ((z - cz) / dist) * s };
}

/** Accumulates smooth radial + consistent-tangent avoidance around circular obstacles. */
export function steerObstacles(x, z, obs, margin, dir, v) {
  for (const [ox, oz, orad] of obs) {
    const rx = x - ox, rz = z - oz, d = Math.hypot(rx, rz) || 0.01;
    if (d < orad + margin) {
      const t = (orad + margin - d) / margin, w = t * t * 5.2, nx = rx / d, nz = rz / d;
      v.x += (nx + dir * (-nz) * 1.15) * w;
      v.z += (nz + dir * nx * 1.15) * w;
    }
  }
}

/** Integrates smoothed angular velocity & forward step with player scatter boost. */
export function stepFishMotion(fish, st, yaw, dart, burstSpeed, dt, angScale = 2.4) {
  st.speed += ((dart ? burstSpeed : st.baseSpeed) - st.speed) * Math.min(1, dt * 3.0);
  const targetW = clamp(wrapAngle(yaw - fish.rotation.y) * angScale, -1.35, 1.35);
  st.angVel += (targetW - st.angVel) * Math.min(1, dt * 6.0);
  fish.rotation.y += clamp(st.angVel * dt, -0.025, 0.025);
  fish.position.x += Math.sin(fish.rotation.y) * st.speed * dt;
  fish.position.z += Math.cos(fish.rotation.y) * st.speed * dt;
}
