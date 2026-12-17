import { BufferAttribute, BufferGeometry, Mesh, Vector3 } from "three";
import { ClothSurfaceBinder } from "./ClothSurfaceBinder.js";

const ROWS = 7, COLS = 7, COUNT = ROWS * COLS;

/** Splits SkinnedMeshes into body + compact cloth meshes and builds dual 7x7 Ao Dai proxy grids. */
export class ClothGridBuilder {
  /** Builds compact cloth meshes, proxy flaps, rest bone inverses, and surface vertex bindings. */
  static build(model) {
    const sources = [], bones = {}, boneRestInv = {};
    model.traverse((m) => { if (m.isSkinnedMesh) sources.push(m); });
    for (const name of ["hips", "panelFront", "hemFront", "panelBack", "hemBack"]) {
      const bone = model.getObjectByName(name);
      if (bone) { bones[name] = bone; boneRestInv[name] = bone.matrixWorld.clone().invert(); }
    }
    const meshes = [], silkSamples = [[], []];
    for (const source of sources) { const ex = this.extractClothMesh(model, source, silkSamples); if (ex) meshes.push(ex); }
    if (!meshes.length || !silkSamples[0].length || !silkSamples[1].length) return { flaps: [], meshes: [], bones, boneRestInv };
    const flaps = [this.buildFlap(0, 1, silkSamples[0]), this.buildFlap(1, -1, silkSamples[1])];
    for (const entry of meshes) ClothSurfaceBinder.bindMesh(entry, flaps);
    return { flaps, meshes, bones, boneRestInv };
  }

  /** Extracts skirt-bone triangles into a compact BufferGeometry without morph targets. */
  static extractClothMesh(model, source, silkSamples) {
    const g = source.geometry, skin = g.attributes.skinIndex, weights = g.attributes.skinWeight;
    if (!skin || !g.index) return null;
    const fW = new Float32Array(skin.count), bW = new Float32Array(skin.count); let hasHem = false;
    for (let i = 0; i < skin.count; i++) for (let j = 0; j < 4; j++) {
      const n = source.skeleton.bones[skin.getComponent(i, j)]?.name, w = weights.getComponent(i, j);
      if (w > 0.01 && (n === "hemFront" || n === "hemBack")) hasHem = true;
      if (n === "panelFront" || n === "hemFront") fW[i] += w; else if (n === "panelBack" || n === "hemBack") bW[i] += w;
    }
    if (!hasHem) return null;
    const cloth = [], body = [], used = [], remap = new Int32Array(skin.count).fill(-1);
    for (let i = 0; i < g.index.count; i += 3) {
      const tri = [g.index.getX(i), g.index.getX(i + 1), g.index.getX(i + 2)];
      if (tri.some((v) => fW[v] + bW[v] > 0.01)) { for (const v of tri) { if (remap[v] < 0) { remap[v] = used.length; used.push(v); } cloth.push(remap[v]); } }
      else body.push(...tri);
    }
    if (!cloth.length) return null;
    source.geometry = g.clone(); source.geometry.setIndex(body);
    const geo = new BufferGeometry(), rest = new Float32Array(used.length * 3), flapIds = new Uint8Array(used.length), waistPin = new Uint8Array(used.length);
    for (const key of Object.keys(g.attributes)) {
      if (key === "skinIndex" || key === "skinWeight") continue;
      const src = g.attributes[key], itemSize = src.itemSize, arr = new Float32Array(used.length * itemSize);
      for (let i = 0; i < used.length; i++) for (let k = 0; k < itemSize; k++) arr[i * itemSize + k] = src.array[used[i] * itemSize + k];
      geo.setAttribute(key, new BufferAttribute(arr, itemSize, src.normalized));
    }
    geo.setIndex(cloth); if (!geo.attributes.normal) geo.computeVertexNormals();
    const pos = geo.attributes.position.array, restNormal = new Float32Array(geo.attributes.normal.array), isSilk = source.material?.name === "silk";
    for (let i = 0; i < used.length; i++) {
      const sid = used[i], x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], isWaist = fW[sid] + bW[sid] <= 0.01;
      rest[i * 3] = x; rest[i * 3 + 1] = y; rest[i * 3 + 2] = z; waistPin[i] = isWaist ? 1 : 0; flapIds[i] = (isWaist ? z >= 0 : fW[sid] >= bW[sid]) ? 0 : 1;
      if (isSilk) {
        const boneW = {};
        for (let j = 0; j < 4; j++) { const n = source.skeleton.bones[skin.getComponent(sid, j)]?.name, w = weights.getComponent(sid, j); if (n && w > 1e-4) boneW[n] = (boneW[n] || 0) + w; }
        if (!isWaist || z >= -0.001) silkSamples[isWaist ? 0 : flapIds[i]].push({ x, y, z, boneW });
        if (isWaist && z <= 0.001) silkSamples[1].push({ x, y, z, boneW });
      }
    }
    const mesh = new Mesh(geo, source.material); mesh.castShadow = source.castShadow; mesh.receiveShadow = source.receiveShadow; mesh.frustumCulled = false;
    mesh.name = source.name + "_cloth"; model.add(mesh);
    return { mesh, rest, restNormal, waistPin, flapIds, count: used.length, isTrim: !isSilk };
  }

  /** Builds a 7x7 proxy grid, rest frames, and structural/shear/bend XPBD constraints. */
  static buildFlap(id, sideSign, samples) {
    let yMin = Infinity, yMax = -Infinity, topA0 = Infinity, topA1 = -Infinity, botA0 = Infinity, botA1 = -Infinity;
    for (const s of samples) { yMin = Math.min(yMin, s.y); yMax = Math.max(yMax, s.y); s.ang = Math.atan2(s.x, sideSign * s.z); }
    const spanY = Math.max(0.05, yMax - yMin);
    for (const s of samples) { const v = (yMax - s.y) / spanY; if (v <= 0.14) { topA0 = Math.min(topA0, s.ang); topA1 = Math.max(topA1, s.ang); } if (v >= 0.86) { botA0 = Math.min(botA0, s.ang); botA1 = Math.max(botA1, s.ang); } }
    const uvOf = (x, y, z) => { const v = Math.max(0, Math.min(1, (yMax - y) / spanY)), a0 = topA0 + (botA0 - topA0) * v, a1 = topA1 + (botA1 - topA1) * v; return [Math.max(0, Math.min(1, (Math.atan2(x, sideSign * z) - a0) / Math.max(0.1, a1 - a0))), v]; };
    for (const s of samples) { [s.u, s.v] = uvOf(s.x, s.y, s.z); }
    const rest = new Float32Array(COUNT * 3), pos = new Float32Array(COUNT * 3), prev = new Float32Array(COUNT * 3), localPos = new Float32Array(COUNT * 3);
    const target = new Float32Array(COUNT * 3), mass = new Float32Array(COUNT), boneWeights = [];
    const frameU = new Float32Array(COUNT * 3), frameV = new Float32Array(COUNT * 3), frameN = new Float32Array(COUNT * 3);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const idx = r * COLS + c, u = c / (COLS - 1), v = r / (ROWS - 1);
      const nearest = samples.map((s) => ({ s, d: Math.hypot(s.u - u, s.v - v) })).sort((a, b) => a.d - b.d).slice(0, 3);
      let wSum = 0; const bw = {};
      for (const { s, d } of nearest) { const w = 1 / (d * d + 1e-5); wSum += w; rest[idx * 3] += s.x * w; rest[idx * 3 + 1] += s.y * w; rest[idx * 3 + 2] += s.z * w; for (const [bn, bv] of Object.entries(s.boneW)) bw[bn] = (bw[bn] || 0) + bv * w; }
      rest[idx * 3] /= wSum; rest[idx * 3 + 1] /= wSum; rest[idx * 3 + 2] /= wSum;
      boneWeights.push(Object.entries(bw).map(([bn, bv]) => [bn, bv / wSum])); mass[idx] = r === 0 ? 0 : r === 1 ? 0.35 : 1.0;
    }
    ClothSurfaceBinder.computeGridFrames(rest, frameU, frameV, frameN);
    const edges = [], addEdge = (a, b, comp) => edges.push({ a, b, comp, len: Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]) });
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      if (c + 1 < COLS) addEdge(i, i + 1, 0); if (r + 1 < ROWS) addEdge(i, i + COLS, 0);
      if (c + 1 < COLS && r + 1 < ROWS) { addEdge(i, i + COLS + 1, 0.00001); addEdge(i + 1, i + COLS, 0.00001); }
      if (c + 2 < COLS) addEdge(i, i + 2, 0.00028); if (r + 2 < ROWS) addEdge(i, i + 2 * COLS, 0.00028);
    }
    const nodes = Array.from({ length: COUNT }, (_, i) => ({ id: i, p: new Vector3(), target: new Vector3(), mass: mass[i] }));
    return { id, sideSign, rows: ROWS, cols: COLS, uvOf, rest, pos, prev, localPos, target, mass, boneWeights, frameU, frameV, frameN, edges, nodes, ready: false };
  }
}
