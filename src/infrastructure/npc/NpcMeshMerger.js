import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Merges rigid same-joint stylized NPC parts with baked vertex colors into cached BufferGeometries
 * so each villager draws in ~12-14 draw calls instead of 40+.
 */
export class NpcMeshMerger {
  static _mats = new Map();
  static _roleCache = new Map();

  /** Returns a cached vertex-colored MeshLambertMaterial for merged NPC body/head parts. */
  static getVertexLambert(side = THREE.FrontSide) {
    if (!this._mats.has(side)) this._mats.set(side, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side }));
    return this._mats.get(side);
  }

  /** Ensures geometry carries an index buffer so merged NPC & lantern meshes stay compact. */
  static ensureIndexed(geo) {
    if (geo.index) return geo;
    const count = geo.attributes.position?.count || 0;
    const idx = count > 65535 ? new Uint32Array(count) : new Uint16Array(count);
    for (let i = 0; i < count; i += 1) idx[i] = i;
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    return geo;
  }

  /** Merges part specs [{ geo, mat, colorHex, pos, rot, scale }] into one indexed vertex-colored geometry. */
  static mergeParts(parts) {
    const mtx = new THREE.Matrix4(), posV = new THREE.Vector3(), quat = new THREE.Quaternion(), sclV = new THREE.Vector3(), eul = new THREE.Euler();
    const geos = [];
    for (const p of parts) {
      if (!p?.geo) continue;
      const g = this.ensureIndexed(p.geo.clone());
      if (!g.attributes.normal) g.computeVertexNormals();
      for (const attr of Object.keys(g.attributes)) if (attr !== "position" && attr !== "normal") g.deleteAttribute(attr);
      const col = p.mat?.color ?? new THREE.Color(p.colorHex ?? 0xffffff);
      const count = g.attributes.position.count, arr = new Float32Array(count * 3);
      for (let i = 0; i < arr.length; i += 3) { arr[i] = col.r; arr[i + 1] = col.g; arr[i + 2] = col.b; }
      g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
      const [px, py, pz] = p.pos || [0, 0, 0], [rx, ry, rz] = p.rot || [0, 0, 0], [sx, sy, sz] = p.scale || [1, 1, 1];
      mtx.compose(posV.set(px, py, pz), quat.setFromEuler(eul.set(rx, ry, rz)), sclV.set(sx, sy, sz));
      g.applyMatrix4(mtx);
      geos.push(g);
    }
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    merged.computeBoundingBox(); merged.computeBoundingSphere();
    return merged;
  }

  /** Builds or returns cached merged body, arm, lower-leg, and head geometries for an NPC role. */
  static getRoleGeometries(role, mats, bodyGeos, headGeos) {
    if (this._roleCache.has(role)) return this._roleCache.get(role);
    const isMale = role === "dad" || role === "grandpa" || role === "boatman";
    const r = isMale ? 0.075 : 0.067, lowerLen = 0.37;
    const bodyTrimParts = [
      { geo: bodyGeos.pelvis, mat: isMale ? mats.pantsMat : mats.sleeveMat, pos: [0, 0.775, 0], scale: [1, 1, 0.67] },
      { geo: bodyGeos.neck, mat: mats.skinMat, pos: [0, 1.35, 0] },
      ...(isMale
        ? [{ geo: bodyGeos.collar, mat: mats.collarMat, pos: [0, 1.332, 0] }, { geo: bodyGeos.belt, mat: mats.shoeMat, pos: [0, 0.82, 0], rot: [Math.PI / 2, 0, 0], scale: [1.04, 0.7, 1] }, { geo: bodyGeos.buckle, mat: mats.goldMat, pos: [0, 0.82, 0.112] }]
        : [{ geo: bodyGeos.collar, mat: mats.sleeveMat, pos: [0, 1.335, 0] }, { geo: bodyGeos.trim, mat: mats.goldMat, pos: [0, 1.356, 0], rot: [Math.PI / 2, 0, 0] }, { geo: bodyGeos.sash, mat: mats.goldMat, pos: [0, 0.90, 0], rot: [Math.PI / 2, 0, 0], scale: [0.96, 0.74, 1] }]),
    ];
    const armParts = [
      { geo: bodyGeos.shoulder, mat: mats.sleeveMat },
      { geo: bodyGeos.sleeve, mat: mats.sleeveMat, pos: [0, -0.112, 0] },
    ];
    const forearmParts = [
      { geo: bodyGeos.shoulder, mat: mats.sleeveMat, scale: [0.84, 0.84, 0.84] },
      { geo: bodyGeos.forearm, mat: mats.sleeveMat, pos: [0, -0.095, 0] },
      { geo: bodyGeos.cuff, mat: mats.goldMat, pos: [0, -0.18, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: bodyGeos.hand, mat: mats.skinMat, pos: [0, -0.225, 0], scale: [0.8, 1.45, 1] },
      { geo: bodyGeos.hand, mat: mats.skinMat, pos: [0, -0.222, 0.031], scale: [0.48, 0.77, 0.48] },
    ];
    const lowerLegParts = [
      { geo: bodyGeos.knee, mat: mats.pantsMat },
      { geo: bodyGeos.shin, mat: mats.pantsMat, pos: [0, -lowerLen * 0.5, 0] },
      { geo: bodyGeos.shoe, mat: mats.shoeMat, pos: [0, -0.355, r * 0.58], rot: [Math.PI / 2, 0, 0], scale: [1.52, 1, 0.91] },
    ];
    const headParts = this.buildHair(role, mats, headGeos, isMale);
    const cached = { bodyTrimGeo: this.mergeParts(bodyTrimParts), armGeo: this.mergeParts(armParts), forearmGeo: this.mergeParts(forearmParts), lowerLegGeo: this.mergeParts(lowerLegParts), headGeo: this.mergeParts(headParts) };
    this._roleCache.set(role, cached);
    return cached;
  }
  // Vary the cap boundary by longitude to keep the forehead open and wrap the nape.
  static buildHair(role, mats, g, male) {
    const elder = ["grandpa", "grandma", "boatman"].includes(role);
    const cap = new THREE.SphereGeometry(1, 40, 14);
    const { position, uv } = cap.attributes;
    for (let i = 0; i < position.count; i++) {
      const a = uv.getX(i) * Math.PI * 2;
      const front = Math.sin(a);
      const edge = THREE.MathUtils.smoothstep(front, 0.33, 0.89);
      const length = (male ? 2.04 : 2.28) - edge * (male ? 1.04 : 1.25);
      // Tuck the final ring inside the head so the hairline has a closed edge.
      const rim = uv.getY(i) < 0.01;
      const t = (1 - uv.getY(i)) * (length - (elder ? 0.14 : 0)) * 1.0769;
      const radius = rim ? 0.114 : 0.139 + 0.0016 * Math.cos(17 * a + t * 3) * Math.sin(t) * uv.getY(i);
      position.setXYZ(i, -radius * Math.cos(a) * Math.sin(t), 0.145 * Math.cos(t),
        radius * front * Math.sin(t) - 0.003);
    }
    cap.computeVertexNormals();
    const parts = [{ geo: cap, mat: mats.hairMat }];
    const curl = (pos, scale, angle, light = 1) => parts.push({
      geo: g.tuft, pos, scale, rot: [0, 0, angle],
      colorHex: mats.hairMat.color.clone().multiplyScalar(light).getHex(),
    });
    for (const side of [-1, 1]) {
      parts.push({ geo: g.ear, mat: mats.skinMat, pos: [side * 0.126, -0.014, 0], scale: [0.65, 1, 0.76] });
      if (!male) {
        parts.push({ geo: g.earring, mat: mats.pearlMat, pos: [side * 0.135, -0.041, 0.009] });
        curl([side * 0.115, 0.016, 0.05], [0.018, elder ? 0.05 : 0.078, 0.023], side * 0.16);
      }
      if (role === "grandpa") {
        parts.push({ geo: g.rim, mat: mats.frameMat, pos: [side * 0.044, -0.008, 0.136], rot: [0, side * 0.2, 0] });
        curl([side * 0.015, -0.046, 0.124], [0.023, 0.008, 0.008], -side * 0.29, 1.22);
      }
    }
    if (role === "grandpa") parts.push({ geo: g.bridge, mat: mats.frameMat, pos: [0, -0.004, 0.144] });
    if (!male) {
      curl([0, elder ? 0.102 : 0.008, -0.114], [0.077, 0.074, 0.069], 0, 0.85);
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4;
        parts.push({ geo: g.earring, mat: mats.pearlMat, pos: [0.108 + 0.014 * Math.cos(a), 0.064 + 0.014 * Math.sin(a), 0.079] });
      }
      parts.push({ geo: g.earring, mat: mats.goldMat, pos: [0.108, 0.064, 0.086] });
    }
    if (role === "grandpa") {
      curl([-0.041, 0.105, 0.067], [0.074, 0.021, 0.033], 0.29, 1.17);
      curl([0.064, 0.094, 0.066], [0.052, 0.021, 0.031], -0.52);
      return parts;
    }
    const y = elder ? 0.092 : 0.077;
    curl([-0.044, y, 0.083], [0.084, 0.032, 0.033], 0.48);
    curl([-0.029, y + 0.019, 0.073], [0.078, 0.031, 0.04], 0.34, 1.14);
    curl([0.075, y, 0.074], [0.058, 0.03, 0.033], -0.72);
    if (!elder) {
      curl([-0.059, 0.065, 0.092], [0.073, 0.017, 0.019], 0.52, 1.22);
      curl([0.078, 0.061, 0.085], [0.054, 0.018, 0.021], -0.78, 1.15);
    }
    if (role === "dad") curl([-0.007, 0.115, 0.052], [0.087, 0.041, 0.06], 0.21, 1.12);
    return parts;
  }
}
