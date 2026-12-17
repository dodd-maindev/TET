import * as THREE from "three";
import { NpcOutfitTextureFactory } from "./NpcOutfitTextureFactory.js";

/**
 * Caches shared materials and tuned low-poly BufferGeometries across all stylized Tet NPCs
 * so spawning 20+ villagers reuses GPU buffers and shaders instead of duplicating them.
 */
export class NpcAvatarResourceCache {
  /** Returns cached PBR materials tailored by NPC role. */
  static getMaterials(role) {
    this._mats ??= new Map();
    if (this._mats.has(role)) return this._mats.get(role);
    const isMale = role === "dad" || role === "grandpa" || role === "boatman", isElder = role === "grandpa" || role === "grandma" || role === "boatman";
    const isBoatman = role === "boatman";
    const sleeveHex = isBoatman ? 0x6d472c : role === "grandpa" ? 0x9c4e24 : role === "grandma" ? 0x7e339e : isMale ? 0x3b5275 : 0xc4213e;
    const mats = {
      skinMat: new THREE.MeshLambertMaterial({ color: isBoatman ? 0xe0ae86 : isMale ? 0xf2c9ac : 0xfae0cc }),
      hairMat: new THREE.MeshLambertMaterial({ color: isElder ? 0xcac1b8 : isMale ? 0x473637 : 0x573533 }),
      outfitMat: new THREE.MeshLambertMaterial({ map: NpcOutfitTextureFactory.getTexture(role), side: THREE.DoubleSide }),
      sleeveMat: new THREE.MeshLambertMaterial({ color: sleeveHex, side: THREE.DoubleSide }),
      pantsMat: new THREE.MeshLambertMaterial({ color: isBoatman ? 0x292524 : isMale ? 0x49536a : 0xf6f0e6 }),
      shoeMat: new THREE.MeshLambertMaterial({ color: isBoatman ? 0x362419 : isMale ? 0x3f2e26 : 0x5c2020 }),
      goldMat: new THREE.MeshLambertMaterial({ color: isBoatman ? 0xa87948 : 0xf5c563 }),
      collarMat: new THREE.MeshLambertMaterial({ color: isBoatman ? 0x6d472c : 0xf8fafc }),
      pearlMat: new THREE.MeshLambertMaterial({ color: 0xfef3c7 }),
      pinMat: new THREE.MeshLambertMaterial({ color: 0xfbbf24 }),
      frameMat: new THREE.MeshLambertMaterial({ color: 0x80512f }),
    };
    this._mats.set(role, mats);
    return mats;
  }

  /** Returns cached male or female body geometries with optimized segment counts. */
  static getBodyGeometries(isMale) {
    this._body ??= new Map();
    if (this._body.has(isMale)) return this._body.get(isMale);
    const legR = isMale ? 0.079 : 0.069, armR = isMale ? 0.057 : 0.049;
    const torsoPts = (isMale ? [[0.01, 0], [0.155, 0.02], [0.160, 0.12], [0.155, 0.24], [0.185, 0.40], [0.204, 0.49], [0.130, 0.55], [0.056, 0.57]] : [[0.01, 0], [0.144, 0.02], [0.132, 0.11], [0.121, 0.22], [0.146, 0.36], [0.165, 0.47], [0.092, 0.54], [0.046, 0.57]]).map(([x, y]) => new THREE.Vector2(x, y));
    const hemPts = [[0.21, -0.32], [0.176, -0.02], [0.151, 0.12], [0.148, 0.19]].map(([x, y]) => new THREE.Vector2(x, y));
    this._lapGeo ??= this.buildSeatedLapFlapGeo();
    const geos = {
      pelvis: new THREE.CylinderGeometry(0.156, 0.152, 0.084, 24), torso: new THREE.LatheGeometry(torsoPts, 24),
      neck: new THREE.CylinderGeometry(isMale ? 0.042 : 0.035, isMale ? 0.050 : 0.042, 0.115, 8),
      collar: isMale ? new THREE.CylinderGeometry(0.054, 0.062, 0.040, 10) : new THREE.CylinderGeometry(0.046, 0.052, 0.045, 10),
      trim: new THREE.TorusGeometry(0.047, 0.0045, 6, 12), sash: new THREE.TorusGeometry(0.149, 0.006, 6, 14),
      belt: new THREE.TorusGeometry(0.156, 0.011, 6, 14), buckle: new THREE.BoxGeometry(0.032, 0.022, 0.015),
      hem: isMale ? null : new THREE.LatheGeometry(hemPts, 24), lapFlap: isMale ? null : this._lapGeo,
      thigh: new THREE.CylinderGeometry(legR * 1.08, legR * 0.92, 0.42, 8), knee: new THREE.SphereGeometry(legR * 0.94, 8, 6),
      shin: new THREE.CylinderGeometry(legR * 0.92, legR * 0.83, 0.37, 8), shoe: new THREE.CapsuleGeometry(legR * 0.65, legR * 1.68, 5, 12),
      shoulder: new THREE.SphereGeometry(armR, 12, 8), sleeve: new THREE.CylinderGeometry(armR, armR * 0.83, 0.224, 12),
      forearm: new THREE.CylinderGeometry(armR * 0.83, armR * 0.72, 0.19, 12),
      cuff: new THREE.TorusGeometry(armR * 0.72, 0.0038, 5, 10), hand: new THREE.SphereGeometry(0.039, 8, 6),
    };
    this._body.set(isMale, geos);
    return geos;
  }

  /** Returns cached optimized head and hair geometries shared across all NPCs. */
  static getHeadGeometries() {
    if (this._head) return this._head;
    // One continuous face surface. Map the front arc onto the portrait canvas.
    const facePlate = new THREE.SphereGeometry(0.13, 36, 24);
    const { position, uv } = facePlate.attributes;
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i);
      const jaw = Math.max(0, -y / 0.13);
      position.setX(i, position.getX(i) * (1 - 0.21 * jaw * jaw));
      uv.setXY(i, (uv.getX(i) - 0.25) * 2.55 + 0.5, y / 0.211 + 0.54);
    }
    facePlate.computeVertexNormals();
    this._head = {
      facePlate,
      ear: new THREE.SphereGeometry(0.024, 10, 8),
      tuft: new THREE.SphereGeometry(1, 16, 10),
      lock: new THREE.CapsuleGeometry(0.019, 0.088, 4, 6), earring: new THREE.SphereGeometry(0.009, 6, 5),
      bun: new THREE.SphereGeometry(0.060, 10, 8), pin: new THREE.CylinderGeometry(0.0045, 0.0045, 0.15, 6),
      rim: new THREE.TorusGeometry(0.037, 0.0025, 6, 24), bridge: new THREE.BoxGeometry(0.026, 0.0035, 0.0035),
    };
    return this._head;
  }

  /** Builds a lightweight arched Ao Dai front flap geometry for seated female NPCs. */
  static buildSeatedLapFlapGeo() {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.880, 0.055), new THREE.Vector3(0, 0.862, 0.185), new THREE.Vector3(0, 0.856, 0.335), new THREE.Vector3(0, 0.838, 0.428), new THREE.Vector3(0, 0.768, 0.452), new THREE.Vector3(0, 0.635, 0.456)]);
    const rows = 8, cols = 6, pos = [], uvs = [], idx = [];
    for (let r = 0; r <= rows; r++) {
      const v = r / rows, pt = curve.getPoint(v), halfW = 0.152 + v * 0.022;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols, s = (u - 0.5) * 2, edge = Math.pow(Math.abs(s), 4.0);
        pos.push(s * halfW, pt.y - edge * (v < 0.65 ? 0.095 : 0.040), pt.z - edge * 0.012);
        uvs.push(0.22 + u * 0.28, 1 - v * 0.55);
      }
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = r * (cols + 1) + c, d = a + cols + 1; idx.push(a, d, a + 1, a + 1, d, d + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    return geo;
  }
}
