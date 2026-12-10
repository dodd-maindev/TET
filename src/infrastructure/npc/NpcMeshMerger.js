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
    const armLen = isMale ? 0.47 : 0.44, r = isMale ? 0.058 : 0.049, lowerLen = 0.37;
    const bodyTrimParts = [
      { geo: bodyGeos.pelvis, mat: isMale ? mats.pantsMat : mats.sleeveMat, pos: [0, 0.77, 0], scale: [1, 0.68, 0.7] },
      { geo: bodyGeos.neck, mat: mats.skinMat, pos: [0, 1.35, 0] },
      ...(isMale
        ? [{ geo: bodyGeos.collar, mat: mats.collarMat, pos: [0, 1.332, 0] }, { geo: bodyGeos.belt, mat: mats.shoeMat, pos: [0, 0.82, 0], rot: [Math.PI / 2, 0, 0], scale: [1.04, 0.7, 1] }, { geo: bodyGeos.buckle, mat: mats.goldMat, pos: [0, 0.82, 0.112] }]
        : [{ geo: bodyGeos.collar, mat: mats.sleeveMat, pos: [0, 1.335, 0] }, { geo: bodyGeos.trim, mat: mats.goldMat, pos: [0, 1.356, 0], rot: [Math.PI / 2, 0, 0] }, { geo: bodyGeos.sash, mat: mats.goldMat, pos: [0, 0.90, 0], rot: [Math.PI / 2, 0, 0], scale: [0.96, 0.74, 1] }]),
    ];
    const armParts = [
      { geo: bodyGeos.shoulder, mat: mats.sleeveMat },
      { geo: bodyGeos.sleeve, mat: mats.sleeveMat, pos: [0, -armLen * 0.44, 0] },
      { geo: bodyGeos.cuff, mat: mats.goldMat, pos: [0, -armLen * 0.86, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: bodyGeos.hand, mat: mats.skinMat, pos: [0, -armLen * 0.96, 0], scale: [0.86, 1.16, 0.7] },
    ];
    const lowerLegParts = [
      { geo: bodyGeos.knee, mat: mats.pantsMat },
      { geo: bodyGeos.shin, mat: mats.pantsMat, pos: [0, -lowerLen * 0.5, 0] },
      { geo: bodyGeos.shoe, mat: mats.shoeMat, pos: [0, -lowerLen, r * 0.58], rot: [Math.PI / 2, 0, 0], scale: [1.05, 1, 0.72] },
    ];
    const headParts = [
      { geo: headGeos.skull, mat: mats.skinMat, scale: [isMale ? 0.92 : 0.88, isMale ? 1.04 : 1.01, isMale ? 0.94 : 0.9] },
      ...[-1, 1].map((sx) => ({ geo: headGeos.ear, mat: mats.skinMat, pos: [sx * 0.118, -0.008, -0.006], scale: [0.5, 1.15, 0.8] })),
      { geo: headGeos.crown, mat: mats.hairMat, pos: [0, 0.016, -0.008], scale: [0.95, 1.04, 0.99] },
      { geo: headGeos.backHair, mat: mats.hairMat, pos: [0, 0, -0.01], rot: [0, Math.PI / 2, 0], scale: [0.96, 1.04, 0.99] },
      ...[[-1, headGeos.waveL, 0.25], [1, headGeos.waveR, -0.18]].map(([sx, g, ry]) => ({ geo: g, mat: mats.hairMat, pos: [sx * 0.046, 0.086, 0.092], rot: [0.18, ry, sx * -0.22], scale: [1.25, 0.42, 0.55] })),
      ...(!isMale
        ? [...[-1, 1].map((sx) => ({ geo: headGeos.lock, mat: mats.hairMat, pos: [sx * 0.102, -0.008, 0.034], rot: [0, 0, sx * 0.18] })), ...[-1, 1].map((sx) => ({ geo: headGeos.earring, mat: mats.pearlMat, pos: [sx * 0.116, -0.034, -0.004] })), { geo: headGeos.bun, mat: mats.hairMat, pos: [0, -0.005, -0.142], scale: [1.06, 0.92, 0.86] }, { geo: headGeos.pin, mat: mats.pinMat, pos: [0, 0.012, -0.145], rot: [0, 0, 0.55] }]
        : role !== "boatman"
          ? [...[-0.038, 0.038].map((sx) => ({ geo: headGeos.rim, mat: mats.frameMat, pos: [sx, 0.004, 0.13] })), { geo: headGeos.bridge, mat: mats.frameMat, pos: [0, 0.008, 0.131] }]
          : []),
    ];
    const cached = { bodyTrimGeo: this.mergeParts(bodyTrimParts), armGeo: this.mergeParts(armParts), lowerLegGeo: this.mergeParts(lowerLegParts), headGeo: this.mergeParts(headParts) };
    this._roleCache.set(role, cached);
    return cached;
  }
}
