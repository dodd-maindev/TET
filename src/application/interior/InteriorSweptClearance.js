function pointSegmentDistanceSq(x, z, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, lengthSq = dx * dx + dz * dz;
  const t = lengthSq > 0 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / lengthSq)) : 0;
  return (x - a.x - t * dx) ** 2 + (z - a.z - t * dz) ** 2;
}

function pointBoxDistanceSq(p, box) {
  const dx = Math.max(box.min.x - p.x, 0, p.x - box.max.x);
  const dz = Math.max(box.min.z - p.z, 0, p.z - box.max.z);
  return dx * dx + dz * dz;
}

function segmentCrossesBox(a, b, box) {
  let enter = 0, exit = 1;
  for (const axis of ["x", "z"]) {
    const delta = b[axis] - a[axis];
    const start = a[axis], min = box.min[axis], max = box.max[axis];
    if (Math.abs(delta) < 1e-10) {
      if (start < min || start > max) return false;
    } else {
      const near = ((delta > 0 ? min : max) - start) / delta;
      const far = ((delta > 0 ? max : min) - start) / delta;
      enter = Math.max(enter, near);
      exit = Math.min(exit, far);
      if (enter > exit) return false;
    }
  }
  return true;
}

/** Tests the whole swept disc so a path cannot skip a thin overlap near a furniture corner. */
export function sweptInteriorClear(boxes, a, b, radius, ignore) {
  const minX = Math.min(a.x, b.x) - radius, maxX = Math.max(a.x, b.x) + radius;
  const minZ = Math.min(a.z, b.z) - radius, maxZ = Math.max(a.z, b.z) + radius;
  const limit = radius * radius - 1e-8;
  for (const entry of boxes) {
    if (ignore?.has(entry)) continue;
    if (entry.circle) {
      const c = entry.circle;
      if (pointSegmentDistanceSq(c.x, c.z, a, b) < (radius + c.r - .00001) ** 2) return false;
      continue;
    }
    const box = entry.box;
    if (maxX < box.min.x || minX > box.max.x || maxZ < box.min.z || minZ > box.max.z) continue;
    if (segmentCrossesBox(a, b, box) || pointBoxDistanceSq(a, box) < limit || pointBoxDistanceSq(b, box) < limit) return false;
    if (pointSegmentDistanceSq(box.min.x, box.min.z, a, b) < limit
      || pointSegmentDistanceSq(box.max.x, box.min.z, a, b) < limit
      || pointSegmentDistanceSq(box.min.x, box.max.z, a, b) < limit
      || pointSegmentDistanceSq(box.max.x, box.max.z, a, b) < limit) return false;
  }
  return true;
}
