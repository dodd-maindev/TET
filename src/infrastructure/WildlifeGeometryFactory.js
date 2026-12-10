import * as THREE from "three";

/**
 * Builds sculpted 3D instanced geometries (body, cambered hinged wings, swallow V-tail)
 * for Butterflies, Honeybees, Dragonflies, and Vietnamese Spring Swallows.
 */
export class WildlifeGeometryFactory {
  /** Allocates indexed position/uv/part buffers and per-instance flight attributes. */
  static pack(b, attrs, count, radius = 135) {
    const g = new THREE.InstancedBufferGeometry();
    g.instanceCount = count;
    g.setAttribute("position", new THREE.Float32BufferAttribute(b.v, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
    g.setAttribute("aPart", new THREE.Float32BufferAttribute(b.p, 1));
    g.setIndex(b.idx);
    [["aAnchor", attrs.anc, 3], ["aOrbit", attrs.orb, 3], ["aColor", attrs.col, 3], ["aPhase", attrs.ph, 1]].forEach(([k, arr, n]) =>
      g.setAttribute(k, new THREE.InstancedBufferAttribute(arr, n))
    );
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 7, 0), radius);
    return g;
  }

  /** Creates a mesh buffer builder with triangle, quad, and 4-sided tapered prism helpers. */
  static builder() {
    const v = [], uv = [], p = [], idx = [];
    const pushV = (pt, u, w, part) => { const k = v.length / 3; v.push(...pt); uv.push(u, w); p.push(part); return k; };
    const tri = (a, b, c, part, ua = [0.5, 0.5], ub = [0.5, 0.5], uc = [0.5, 0.5]) => {
      idx.push(pushV(a, ua[0], ua[1], part), pushV(b, ub[0], ub[1], part), pushV(c, uc[0], uc[1], part));
    };
    const quad = (a, b, c, d, part, ua, ub, uc, ud) => { tri(a, b, c, part, ua, ub, uc); tri(a, c, d, part, ua, uc, ud); };
    const lathe = (rings, part) => {
      for (let r = 0; r < rings.length - 1; r += 1) {
        const [z0, rx0, ry0] = rings[r], [z1, rx1, ry1] = rings[r + 1];
        const pts0 = [[0, ry0, z0], [rx0, 0, z0], [0, -ry0, z0], [-rx0, 0, z0]];
        const pts1 = [[0, ry1, z1], [rx1, 0, z1], [0, -ry1, z1], [-rx1, 0, z1]];
        for (let s = 0; s < 4; s += 1) {
          const ns = (s + 1) % 4;
          quad(pts0[s], pts0[ns], pts1[ns], pts1[s], part, [0.5, 0.5], [0.5, 0.5], [0.5, 0.5], [0.5, 0.5]);
        }
      }
    };
    const camberedWing = (side, x0, xMid, xOut, yMid, zFront, zBack, tiltZ = 0, yOff = 0) => {
      const part = side < 0 ? 1 : 2;
      quad([side * x0, yOff, zFront], [side * xMid, yOff + yMid, zFront + tiltZ * 0.5], [side * xMid, yOff + yMid, zBack + tiltZ * 0.5], [side * x0, yOff, zBack], part, [0, 1], [0.55, 1], [0.55, 0], [0, 0]);
      quad([side * xMid, yOff + yMid, zFront + tiltZ * 0.5], [side * xOut, yOff, zFront + tiltZ], [side * xOut, yOff, zBack + tiltZ], [side * xMid, yOff + yMid, zBack + tiltZ * 0.5], part, [0.55, 1], [1, 1], [1, 0], [0.55, 0]);
    };
    return { v, uv, p, idx, tri, quad, lathe, camberedWing };
  }

  /** Builds sculpted Butterfly (slender body + antennae + cambered scalloped wings). */
  static createButterfly(attrs, count) {
    const b = this.builder();
    b.lathe([[-0.038, 0.001, 0.001], [-0.015, 0.004, 0.004], [0.006, 0.006, 0.006], [0.026, 0.005, 0.005], [0.036, 0.001, 0.001]], 0);
    for (const s of [-1, 1]) {
      b.tri([s * 0.002, 0.004, 0.032], [s * 0.012, 0.011, 0.052], [s * 0.005, 0.004, 0.034], 0);
      b.camberedWing(s, 0.003, 0.052, 0.094, 0.006, 0.070, -0.072);
    }
    return this.pack(b, attrs, count);
  }

  /** Builds Spring Swallow (streamlined body + white belly + forked V-tail + swept crescent wings). */
  static createSwallow(attrs, count) {
    const b = this.builder();
    b.lathe([[-0.18, 0.008, 0.006], [-0.08, 0.032, 0.028], [0.04, 0.044, 0.038], [0.13, 0.030, 0.028], [0.18, 0.022, 0.022], [0.23, 0.002, 0.002]], 0);
    for (const s of [-1, 1]) {
      b.tri([s * 0.006, 0.004, -0.15], [s * 0.095, 0.012, -0.34], [s * 0.042, 0.006, -0.25], 3);
      b.camberedWing(s, 0.026, 0.22, 0.44, 0.022, 0.10, -0.13, -0.04, 0.01);
    }
    return this.pack(b, attrs, count);
  }

  /** Builds slender iridescent Dragonfly with 4 finely veined gauze wings. */
  static createDragonfly(attrs, count) {
    const b = this.builder();
    b.lathe([[-0.135, 0.002, 0.002], [-0.03, 0.004, 0.004], [0.035, 0.011, 0.010], [0.062, 0.010, 0.010], [0.078, 0.002, 0.002]], 0);
    for (const s of [-1, 1]) {
      b.camberedWing(s, 0.007, 0.056, 0.105, 0.004, 0.062, 0.024, 0.014, 0.008);
      b.camberedWing(s, 0.007, 0.052, 0.096, 0.002, 0.034, -0.006, -0.012, 0.006);
    }
    return this.pack(b, attrs, count);
  }

  /** Builds plump golden-black striped Honeybee with delicate translucent wings. */
  static createBee(attrs, count) {
    const b = this.builder();
    b.lathe([[-0.038, 0.002, 0.002], [-0.022, 0.013, 0.012], [0.002, 0.016, 0.014], [0.020, 0.013, 0.012], [0.032, 0.002, 0.002]], 0);
    for (const s of [-1, 1]) b.camberedWing(s, 0.008, 0.028, 0.052, 0.003, 0.024, -0.014, -0.006, 0.010);
    return this.pack(b, attrs, count);
  }
}
