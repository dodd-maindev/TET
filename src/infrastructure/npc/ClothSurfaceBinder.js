import { Vector3 } from "three";

const ROWS = 7, COLS = 7, COUNT = ROWS * COLS;
const vA = new Vector3(), tU = new Vector3(), tV = new Vector3(), tN = new Vector3();

/** Computes smooth proxy grid frames and binds/deforms compact cloth meshes in model-local space. */
export class ClothSurfaceBinder {
  /** Computes orthonormal tangent-U, tangent-V, and outward normal frames on a 7x7 position array. */
  static computeGridFrames(arr, outU, outV, outN) {
    for (let r = 0; r < ROWS; r++) {
      const r0 = r > 0 ? r - 1 : 0, r1 = r + 1 < ROWS ? r + 1 : ROWS - 1;
      for (let c = 0; c < COLS; c++) {
        const i = (r * COLS + c) * 3, c0 = c > 0 ? c - 1 : 0, c1 = c + 1 < COLS ? c + 1 : COLS - 1;
        const uA = (r * COLS + c0) * 3, uB = (r * COLS + c1) * 3, v0 = (r0 * COLS + c) * 3, v1 = (r1 * COLS + c) * 3;
        tU.set(arr[uB] - arr[uA], arr[uB + 1] - arr[uA + 1], arr[uB + 2] - arr[uA + 2]).normalize();
        tV.set(arr[v1] - arr[v0], arr[v1 + 1] - arr[v0 + 1], arr[v1 + 2] - arr[v0 + 2]);
        tV.addScaledVector(tU, -tV.dot(tU)).normalize(); tN.crossVectors(tV, tU).normalize();
        outU[i] = tU.x; outU[i + 1] = tU.y; outU[i + 2] = tU.z; outV[i] = tV.x; outV[i + 1] = tV.y; outV[i + 2] = tV.z; outN[i] = tN.x; outN[i + 1] = tN.y; outN[i + 2] = tN.z;
      }
    }
  }

  /** Binds every compact cloth vertex & rest normal to a bilinear proxy cell and tangent-normal offset. */
  static bindMesh(entry, flaps) {
    const n = entry.count, cell = new Uint8Array(n), uv = new Float32Array(n * 2), off = new Float32Array(n * 3), normOff = new Float32Array(n * 3), rn = entry.restNormal;
    for (let i = 0; i < n; i++) {
      const f = flaps[entry.flapIds[i]], x = entry.rest[i * 3], y = entry.rest[i * 3 + 1], z = entry.rest[i * 3 + 2];
      const [u, v] = f.uvOf(x, y, z), fc = Math.min(COLS - 1.0001, u * (COLS - 1)), fr = Math.min(ROWS - 1.0001, v * (ROWS - 1));
      const c = Math.floor(fc), r = Math.floor(fr), su = fc - c, sv = fr - r, k00 = (r * COLS + c) * 3, k10 = k00 + 3, k01 = k00 + COLS * 3, k11 = k01 + 3;
      const w00 = (1 - su) * (1 - sv), w10 = su * (1 - sv), w01 = (1 - su) * sv, w11 = su * sv;
      cell[i] = r * COLS + c; uv[i * 2] = su; uv[i * 2 + 1] = sv;
      const sx = f.rest[k00] * w00 + f.rest[k10] * w10 + f.rest[k01] * w01 + f.rest[k11] * w11, sy = f.rest[k00 + 1] * w00 + f.rest[k10 + 1] * w10 + f.rest[k01 + 1] * w01 + f.rest[k11 + 1] * w11, sz = f.rest[k00 + 2] * w00 + f.rest[k10 + 2] * w10 + f.rest[k01 + 2] * w01 + f.rest[k11 + 2] * w11;
      let ux = f.frameU[k00] * w00 + f.frameU[k10] * w10 + f.frameU[k01] * w01 + f.frameU[k11] * w11, uy = f.frameU[k00 + 1] * w00 + f.frameU[k10 + 1] * w10 + f.frameU[k01 + 1] * w01 + f.frameU[k11 + 1] * w11, uz = f.frameU[k00 + 2] * w00 + f.frameU[k10 + 2] * w10 + f.frameU[k01 + 2] * w01 + f.frameU[k11 + 2] * w11;
      const ul = 1 / (Math.hypot(ux, uy, uz) || 1); ux *= ul; uy *= ul; uz *= ul;
      let vx = f.frameV[k00] * w00 + f.frameV[k10] * w10 + f.frameV[k01] * w01 + f.frameV[k11] * w11, vy = f.frameV[k00 + 1] * w00 + f.frameV[k10 + 1] * w10 + f.frameV[k01 + 1] * w01 + f.frameV[k11 + 1] * w11, vz = f.frameV[k00 + 2] * w00 + f.frameV[k10 + 2] * w10 + f.frameV[k01 + 2] * w01 + f.frameV[k11 + 2] * w11;
      const d = vx * ux + vy * uy + vz * uz; vx -= d * ux; vy -= d * uy; vz -= d * uz; const vl = 1 / (Math.hypot(vx, vy, vz) || 1); vx *= vl; vy *= vl; vz *= vl;
      const nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux, dx = x - sx, dy = y - sy, dz = z - sz;
      off[i * 3] = dx * ux + dy * uy + dz * uz; off[i * 3 + 1] = dx * vx + dy * vy + dz * vz; off[i * 3 + 2] = dx * nx + dy * ny + dz * nz;
      const rnx = rn[i * 3], rny = rn[i * 3 + 1], rnz = rn[i * 3 + 2];
      normOff[i * 3] = rnx * ux + rny * uy + rnz * uz; normOff[i * 3 + 1] = rnx * vx + rny * vy + rnz * vz; normOff[i * 3 + 2] = rnx * nx + rny * ny + rnz * nz;
    }
    entry.cell = cell; entry.uv = uv; entry.off = off; entry.normOff = normOff;
  }

  /** Updates compact cloth vertices in model-local space, preserving welded waist positions & normals. */
  static applyDeformedFlaps(flaps, meshes, modelWorldInv, localLegs = null, isSeated = false, hipsLocalDelta = null) {
    for (let fi = 0; fi < flaps.length; fi++) {
      const f = flaps[fi];
      for (let i = 0; i < COUNT; i++) { vA.fromArray(f.pos, i * 3).applyMatrix4(modelWorldInv); f.localPos[i * 3] = vA.x; f.localPos[i * 3 + 1] = vA.y; f.localPos[i * 3 + 2] = vA.z; }
      this.computeGridFrames(f.localPos, f.frameU, f.frameV, f.frameN);
    }
    for (let mi = 0; mi < meshes.length; mi++) {
      const entry = meshes[mi], attr = entry.mesh.geometry.attributes.position, arr = attr.array, normAttr = entry.mesh.geometry.attributes.normal, normArr = normAttr.array;
      const { cell, uv, off, normOff, flapIds, waistPin, rest, restNormal, count, isTrim } = entry, pad = isTrim ? 0.0035 : 0;
      for (let i = 0; i < count; i++) {
        if (waistPin[i]) {
          vA.fromArray(rest, i * 3); if (hipsLocalDelta) vA.applyMatrix4(hipsLocalDelta);
          arr[i * 3] = vA.x; arr[i * 3 + 1] = vA.y; arr[i * 3 + 2] = vA.z;
          vA.fromArray(restNormal, i * 3); if (hipsLocalDelta) vA.transformDirection(hipsLocalDelta);
          normArr[i * 3] = vA.x; normArr[i * 3 + 1] = vA.y; normArr[i * 3 + 2] = vA.z; continue;
        }
        const f = flaps[flapIds[i]], lp = f.localPos, fU = f.frameU, fV = f.frameV, zSign = flapIds[i] === 0 ? 1 : -1;
        const k00 = cell[i] * 3, k10 = k00 + 3, k01 = k00 + COLS * 3, k11 = k01 + 3;
        const su = uv[i * 2], sv = uv[i * 2 + 1], w00 = (1 - su) * (1 - sv), w10 = su * (1 - sv), w01 = (1 - su) * sv, w11 = su * sv;
        let ux = fU[k00] * w00 + fU[k10] * w10 + fU[k01] * w01 + fU[k11] * w11, uy = fU[k00 + 1] * w00 + fU[k10 + 1] * w10 + fU[k01 + 1] * w01 + fU[k11 + 1] * w11, uz = fU[k00 + 2] * w00 + fU[k10 + 2] * w10 + fU[k01 + 2] * w01 + fU[k11 + 2] * w11;
        const ul = 1 / (Math.hypot(ux, uy, uz) || 1); ux *= ul; uy *= ul; uz *= ul;
        let vx = fV[k00] * w00 + fV[k10] * w10 + fV[k01] * w01 + fV[k11] * w11, vy = fV[k00 + 1] * w00 + fV[k10 + 1] * w10 + fV[k01 + 1] * w01 + fV[k11 + 1] * w11, vz = fV[k00 + 2] * w00 + fV[k10 + 2] * w10 + fV[k01 + 2] * w01 + fV[k11 + 2] * w11;
        const d = vx * ux + vy * uy + vz * uz; vx -= d * ux; vy -= d * uy; vz -= d * uz; const vl = 1 / (Math.hypot(vx, vy, vz) || 1); vx *= vl; vy *= vl; vz *= vl;
        const nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux, oU = off[i * 3], oV = off[i * 3 + 1], oN = off[i * 3 + 2];
        let px = lp[k00] * w00 + lp[k10] * w10 + lp[k01] * w01 + lp[k11] * w11 + ux * oU + vx * oV + nx * oN;
        let py = lp[k00 + 1] * w00 + lp[k10 + 1] * w10 + lp[k01 + 1] * w01 + lp[k11 + 1] * w11 + uy * oU + vy * oV + ny * oN;
        let pz = lp[k00 + 2] * w00 + lp[k10 + 2] * w10 + lp[k01 + 2] * w01 + lp[k11 + 2] * w11 + uz * oU + vz * oV + nz * oN;
        const nU = normOff[i * 3], nV = normOff[i * 3 + 1], nN = normOff[i * 3 + 2];
        const rxn = ux * nU + vx * nV + nx * nN, ryn = uy * nU + vy * nV + ny * nN, rzn = uz * nU + vz * nV + nz * nN, rInv = 1 / (Math.hypot(rxn, ryn, rzn) || 1);
        normArr[i * 3] = rxn * rInv; normArr[i * 3 + 1] = ryn * rInv; normArr[i * 3 + 2] = rzn * rInv;
        const legMask = Math.max(0, Math.min(1, Math.max((0.835 - py) / 0.085, isSeated && zSign > 0 ? (pz - 0.11) / 0.08 : 0)));
        if (localLegs && legMask > 0) for (let li = 0; li < localLegs.length; li++) {
          const c = localLegs[li], ax = c.b.x - c.a.x, ay = c.b.y - c.a.y, az = c.b.z - c.a.z, l2 = ax * ax + ay * ay + az * az;
          const t = l2 > 1e-8 ? Math.max(0, Math.min(1, ((px - c.a.x) * ax + (py - c.a.y) * ay + (pz - c.a.z) * az) / l2)) : 0;
          const cx = c.a.x + ax * t, cy = c.a.y + ay * t, cz = c.a.z + az * t, dx = px - cx, dy = py - cy, dz = pz - cz, r = c.rA + (c.rB - c.rA) * t + pad;
          const horiz = isSeated && zSign > 0 && ay * ay < 0.25 * l2;
          if (horiz && t > 0.02 && t < 0.98 && dy < 0 && dx * dx + dz * dz < r * r) {
            py += (cy + Math.sqrt(Math.max(0, r * r - dx * dx - dz * dz)) - py) * legMask;
          } else if (!horiz && t > 0.02 && t < 0.98 && dz * zSign < 0 && dx * dx + dy * dy < r * r) {
            pz += (cz + zSign * Math.sqrt(Math.max(0, r * r - dx * dx - dy * dy)) - pz) * legMask;
          } else if (dx * dx + dy * dy + dz * dz < r * r) {
            const dist = Math.hypot(dx, dy, dz);
            let rx = dist > 1e-5 ? dx / dist : 0, ry = dist > 1e-5 ? dy / dist : (horiz ? 0.3 : 0), rz = dist > 1e-5 ? dz / dist : zSign;
            if (horiz) { if (ry < 0.25) ry = 0.25; } else if (rz * zSign < 0.25) rz = zSign * 0.35;
            const inv = 1 / (Math.hypot(rx, ry, rz) || 1);
            px += (cx + rx * inv * r - px) * legMask; py += (cy + ry * inv * r - py) * legMask; pz += (cz + rz * inv * r - pz) * legMask;
          }
        }
        arr[i * 3] = px; arr[i * 3 + 1] = py; arr[i * 3 + 2] = pz;
      }
      attr.needsUpdate = true; normAttr.needsUpdate = true;
    }
  }
}
