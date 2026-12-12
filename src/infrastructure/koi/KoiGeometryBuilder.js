import * as THREE from "three";

const radX = (s) => s === 0 ? 0.003 : (s <= 0.24
  ? 0.018 + 0.114 * Math.pow(Math.sin((s / 0.24) * Math.PI * 0.5), 0.52)
  : 0.022 + 0.110 * Math.pow(Math.cos(((s - 0.24) / 0.76) * Math.PI * 0.5), 1.48));

const radY = (s) => s === 0 ? 0.003 : (s <= 0.28
  ? 0.015 + 0.079 * Math.pow(Math.sin((s / 0.28) * Math.PI * 0.5), 0.58)
  : 0.026 + 0.068 * Math.pow(Math.cos(((s - 0.28) / 0.72) * Math.PI * 0.5), 1.38));

const centerY = (s) => 0.012 * Math.sin(s * Math.PI) * (1 - 0.4 * s);

function pushVertex(acc, x, y, z, u, v, t, part, fin) {
  acc.pos.push(x, y, z); acc.uv.push(u, v);
  acc.aT.push(t); acc.aPart.push(part); acc.aFin.push(fin);
  return acc.next++;
}

function addGrid(acc, nu, nv, fn, flip = false) {
  const rows = Array.from({ length: nv + 1 }, (_, i) => Array.from({ length: nu + 1 }, (_, j) => fn(j / nu, i / nv)));
  for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) {
    const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j + 1], d = rows[i + 1][j];
    if (flip) acc.idx.push(a, d, b, b, d, c); else acc.idx.push(a, b, d, b, c, d);
  }
}

function addBarbel(acc, side) {
  const bx = side * 0.026, by = -0.012, bz = 0.312;
  const b0 = pushVertex(acc, bx, by + 0.004, bz, 0.09, 0.04, 0.03, 0, 0), b1 = pushVertex(acc, bx + side * 0.005, by - 0.004, bz, 0.09, 0.04, 0.03, 0, 0);
  const b2 = pushVertex(acc, bx - side * 0.004, by - 0.004, bz, 0.09, 0.04, 0.03, 0, 0), tip = pushVertex(acc, side * 0.056, -0.030, 0.346, 0.1, 0.02, 0.01, 0, 0);
  acc.idx.push(b0, b1, tip, b1, b2, tip, b2, b0, tip);
}

function addEyeSphere(acc, cx, cy, cz, r) {
  addGrid(acc, 8, 6, (u, v) => {
    const phi = v * Math.PI, th = u * Math.PI * 2;
    return pushVertex(acc, cx + r * Math.sin(phi) * Math.cos(th), cy + r * Math.cos(phi), cz + r * Math.sin(phi) * Math.sin(th), u, v, 0.12, 2, 0);
  }, true);
}

/** Builds sculpted 3D Koi geometry with U-snout, butterfly pectorals, dorsal crest, forked tail, and 3D eyes. */
export class KoiGeometryBuilder {
  /** Constructs the shared BufferGeometry: body (group 0), silky fins (group 1), and glossy eyes (group 2). */
  static build() {
    const acc = { pos: [], uv: [], aT: [], aPart: [], aFin: [], idx: [], next: 0 };
    addGrid(acc, 20, 24, (u, v) => {
      const th = u * Math.PI * 2, rx = radX(v), ry = radY(v), cy = centerY(v);
      const y = cy + ry * Math.sin(th) * (Math.sin(th) > 0 ? 1.0 : 0.88);
      return pushVertex(acc, rx * Math.cos(th), y, 0.34 - v * 0.68, u, v, v, 0, 0);
    }, true);
    addBarbel(acc, 1); addBarbel(acc, -1);
    const bodyCount = acc.idx.length;
    for (const sgn of [1, -1]) {
      addGrid(acc, 6, 4, (u, v) => {
        const s = 0.18 + u * 0.17, rx = radX(s) * 0.90;
        const flare = Math.pow(Math.sin(u * Math.PI * 0.90), 0.62) * 0.22 * v;
        const x = sgn * (rx + flare), y = 0.006 - 0.020 * v * (0.3 + 0.7 * u);
        return pushVertex(acc, x, y, 0.34 - s * 0.68 - (0.03 + 0.20 * u) * v, u, v, s, 1, sgn);
      });
      addGrid(acc, 3, 2, (u, v) => {
        const s = 0.50 + u * 0.08, x = sgn * (radX(s) * 0.5 + 0.070 * v);
        return pushVertex(acc, x, -0.044 - 0.026 * v, 0.34 - s * 0.68 - 0.08 * v, u, v, s, 1, 0.5);
      });
    }
    addGrid(acc, 8, 3, (u, v) => {
      const s = 0.28 + u * 0.40, baseY = centerY(s) + radY(s) - 0.008;
      const arch = Math.sin(u * Math.PI) * 0.028 + u * 0.010;
      return pushVertex(acc, 0.003 * v * Math.sin(u * 5), baseY + arch * v, 0.34 - s * 0.68 - 0.035 * v, u, v, s, 1, 0.5);
    });
    addGrid(acc, 10, 6, (u, v) => {
      const side = (u - 0.5) * 2, absS = Math.abs(side);
      const lobe = 0.16 + 0.22 * Math.sin(Math.min(1, absS * 1.15) * Math.PI * 0.62);
      const y = side * (0.020 + 0.066 * v), x = side * (0.015 + 0.068 * v);
      return pushVertex(acc, x, y, -0.33 - lobe * v, u, v, 1 + (lobe / 0.38) * v * 0.45, 1, 2);
    });
    const finCount = acc.idx.length - bodyCount;
    addEyeSphere(acc, 0.064, 0.028, 0.248, 0.0145);
    addEyeSphere(acc, -0.064, 0.028, 0.248, 0.0145);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(acc.pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(acc.uv, 2));
    g.setAttribute("aT", new THREE.Float32BufferAttribute(acc.aT, 1));
    g.setAttribute("aPart", new THREE.Float32BufferAttribute(acc.aPart, 1));
    g.setAttribute("aFin", new THREE.Float32BufferAttribute(acc.aFin, 1));
    g.setIndex(acc.idx);
    g.addGroup(0, bodyCount, 0); g.addGroup(bodyCount, finCount, 1); g.addGroup(bodyCount + finCount, acc.idx.length - bodyCount - finCount, 2);
    g.computeVertexNormals(); return g;
  }
}
