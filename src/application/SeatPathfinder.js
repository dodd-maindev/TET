import * as THREE from "three";

/**
 * Computes obstacle-free 2D shortest paths around rectangular furniture boxes using visibility-graph Dijkstra.
 */
export class SeatPathfinder {
  /** Returns true if segment (ax,az)->(bx,bz) intersects the axis-aligned rectangle [x0,x1,z0,z1]. */
  static segmentHitsRect(ax, az, bx, bz, x0, x1, z0, z1) {
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dz = bz - az;
    const clip = (p, q) => {
      if (Math.abs(p) < 1e-8) return q >= 0;
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
      else { if (r < t0) return false; if (r < t1) t1 = r; }
      return true;
    };
    return clip(-dx, ax - x0) && clip(dx, x1 - ax) && clip(-dz, az - z0) && clip(dz, z1 - az) && t0 <= t1;
  }

  /** Finds the shortest collision-free waypoint list from (px,pz) to (fx,fz) around box [minX,maxX,minZ,maxZ]. */
  static findPath(px, pz, fx, fz, y, box) {
    if (!box) return [new THREE.Vector3(fx, y, fz)];
    const [minX, maxX, minZ, maxZ] = box;
    const pad = 0.24, m = 0.42;
    const hx0 = minX - pad, hx1 = maxX + pad, hz0 = minZ - pad, hz1 = maxZ + pad;

    if (!this.segmentHitsRect(px, pz, fx, fz, hx0, hx1, hz0, hz1)) {
      return [new THREE.Vector3(fx, y, fz)];
    }

    const L = minX - m, R = maxX + m, T = minZ - m, B = maxZ + m;
    // If Start is slightly inside the obstacle box, step straight out to the nearest clear side first
    let sx = px, sz = pz;
    const prefix = [];
    if (px >= minX - 0.02 && px <= maxX + 0.02 && pz >= minZ - 0.02 && pz <= maxZ + 0.02) {
      const exits = [[L, pz, Math.abs(px - L)], [R, pz, Math.abs(px - R)], [px, T, Math.abs(pz - T)], [px, B, Math.abs(pz - B)]];
      exits.sort((a, b) => a[2] - b[2]);
      sx = exits[0][0]; sz = exits[0][1];
      prefix.push(new THREE.Vector3(sx, y, sz));
    }
    const nodes = [
      [sx, sz],
      [L, T], [R, T], [R, B], [L, B],
      [fx, fz],
    ];
    const n = nodes.length;
    const dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), used = Array(n).fill(false);
    dist[0] = 0;

    for (let step = 0; step < n; step += 1) {
      let u = -1;
      for (let i = 0; i < n; i += 1) if (!used[i] && (u === -1 || dist[i] < dist[u])) u = i;
      if (u === -1 || dist[u] === Infinity) break;
      used[u] = true;
      for (let v = 0; v < n; v += 1) {
        if (used[v] || u === v) continue;
        // Test against the exact furniture box (+0.02m) so corners (at +0.42m) stay clear while Start/End connect cleanly
        const hit = this.segmentHitsRect(nodes[u][0], nodes[u][1], nodes[v][0], nodes[v][1], minX - 0.02, maxX + 0.02, minZ - 0.02, maxZ + 0.02);
        if (hit) continue;
        const w = Math.hypot(nodes[u][0] - nodes[v][0], nodes[u][1] - nodes[v][1]);
        if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
      }
    }

    // Reconstruct path; if Start/End was slightly inside the padded zone, force routing via nearest corner
    if (prev[n - 1] === -1) {
      let bestC = 1, bestD = Infinity;
      for (let c = 1; c <= 4; c += 1) {
        const d = Math.hypot(px - nodes[c][0], pz - nodes[c][1]) + Math.hypot(fx - nodes[c][0], fz - nodes[c][1]);
        if (d < bestD) { bestD = d; bestC = c; }
      }
      return [new THREE.Vector3(nodes[bestC][0], y, nodes[bestC][1]), new THREE.Vector3(fx, y, fz)];
    }

    const path = [];
    for (let cur = n - 1; cur > 0; cur = prev[cur]) path.push(new THREE.Vector3(nodes[cur][0], y, nodes[cur][1]));
    return [...prefix, ...path.reverse()];
  }
}
