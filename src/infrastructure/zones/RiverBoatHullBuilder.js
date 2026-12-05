import * as THREE from "three";

const STATIONS = 20, Z_MIN = -2.55, Z_MAX = 2.65, Z_MID = 0.05, Z_HALF = 2.60;

/**
 * Sculpts a watertight curved-sheer Vietnamese wooden sampan hull (xuong ba la, zero canopy),
 * hull-fitted decks/ribs, teak plank texture, and a traditional bamboo scoop hand-net.
 */
export class RiverBoatHullBuilder {
  /** Returns normalized station parameter u in [-1, 1] from world-local Z. */
  static getU(z) { return Math.max(-1, Math.min(1, (z - Z_MID) / Z_HALF)); }
  /** Returns crescent upward sheer curve y-offset at station u. */
  static getSheer(u) { return 0.38 * u * u; }
  /** Returns exact hull half-beam at u, tapering cleanly to 0 at bow (+1) and stern (-1). */
  static getBeam(u) {
    const c = Math.max(0, Math.cos(Math.min(1, Math.max(-1, u)) * Math.PI * 0.5));
    return c < 1e-6 ? 0 : 0.82 * Math.pow(c, 0.68);
  }

  /** Paints warm lacquered teak plank texture with tarred horizontal seams. */
  static createWoodPlankTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#6e3f20"; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) { ctx.fillStyle = y % 64 === 0 ? "#7a4624" : "#64381c"; ctx.fillRect(0, y, 256, 30); ctx.fillStyle = "#2c1709"; ctx.fillRect(0, y + 30, 256, 2); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 2); return tex;
  }

  /** Builds a hull-fitted flat deck mesh between zMin..zMax strictly inside hull width. */
  static buildFittedDeck(zMin, zMax, y, widthRatio, mat, thickness = 0.045) {
    const segs = 6, pos = [], idx = [];
    for (let i = 0; i <= segs; i += 1) {
      const z = zMin + (zMax - zMin) * (i / segs), hw = this.getBeam(this.getU(z)) * widthRatio;
      pos.push(-hw, y, z, hw, y, z, hw, y - thickness, z, -hw, y - thickness, z);
    }
    for (let i = 0; i < segs; i += 1) {
      for (let j = 0; j < 4; j += 1) { const nj = (j + 1) % 4, a = i * 4 + j, b = (i + 1) * 4 + j, c = (i + 1) * 4 + nj, d = i * 4 + nj; idx.push(a, b, d, b, c, d); }
    }
    idx.push(0, 2, 1, 0, 3, 2);
    const k = segs * 4; idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m;
  }

  /** Builds a watertight pointed-end curved timber hull, closed gunwale loop & interior ribs. */
  static buildCurvedHull(woodMat, darkMat, trimMat) {
    const hullGroup = new THREE.Group(), pos = [], uvs = [], idx = [];
    for (let i = 0; i <= STATIONS; i += 1) {
      const t = i / STATIONS, u = t * 2 - 1, z = Z_MIN + t * (Z_MAX - Z_MIN), s = this.getSheer(u), w = this.getBeam(u), cw = w * 0.68;
      [[-w, 0.38 + s], [-cw, 0.01 + s * 0.55], [0, -0.06 + s * 0.45], [cw, 0.01 + s * 0.55], [w, 0.38 + s]].forEach(([rx, ry], j) => { pos.push(rx, ry, z); uvs.push(t * 2, j / 4); });
    }
    for (let i = 0; i < STATIONS; i += 1) for (let j = 0; j < 4; j += 1) { const a = i * 5 + j, b = (i + 1) * 5 + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const shell = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: this.createWoodPlankTexture(), roughness: 0.72, side: THREE.DoubleSide }));
    shell.castShadow = true; shell.receiveShadow = true; hullGroup.add(shell);

    const loopPts = [];
    for (let i = 0; i <= STATIONS; i += 1) { const t = i / STATIONS, u = t * 2 - 1; loopPts.push(new THREE.Vector3(this.getBeam(u), 0.40 + this.getSheer(u), Z_MIN + t * (Z_MAX - Z_MIN))); }
    for (let i = STATIONS - 1; i >= 1; i -= 1) { const t = i / STATIONS, u = t * 2 - 1; loopPts.push(new THREE.Vector3(-this.getBeam(u), 0.40 + this.getSheer(u), Z_MIN + t * (Z_MAX - Z_MIN))); }
    hullGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loopPts, true), 44, 0.040, 7, true), trimMat));
    for (const [sz, rx] of [[Z_MIN + 0.03, -0.45], [Z_MAX - 0.03, 0.45]]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.042, 0.50, 8), darkMat);
      cap.position.set(0, 0.57, sz); cap.rotation.x = rx; hullGroup.add(cap);
    }
    for (const z of [-1.75, -1.15, -0.55, 0.05, 0.65, 1.25, 1.85]) {
      const u = this.getU(z), rw = this.getBeam(u) * 0.78, sy = 0.09 + this.getSheer(u) * 0.55;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(rw * 2, 0.04, 0.055), darkMat); rib.position.set(0, sy, z); hullGroup.add(rib);
    }
    hullGroup.add(this.buildFittedDeck(-1.85, 1.88, 0.09, 0.58, woodMat, 0.035));
    return hullGroup;
  }

  /** Builds a traditional woven bamboo river scoop net (vot tre) held by the player at the bow. */
  static createBambooScoopNet() {
    const net = new THREE.Group(), cane = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.75 });
    const meshMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.9, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 1.05, 8), cane); shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.45; net.add(shaft);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.016, 7, 18), cane); hoop.rotation.x = Math.PI / 2; hoop.position.z = 1.12; net.add(hoop);
    const pocket = new THREE.Mesh(new THREE.ConeGeometry(0.175, 0.24, 14, 1, true), meshMat); pocket.position.set(0, -0.11, 1.12); pocket.rotation.x = Math.PI; net.add(pocket);
    return net;
  }
}
