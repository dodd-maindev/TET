import * as THREE from "three";
import { NpcMeshMerger } from "./npc/NpcMeshMerger.js";
import { GlbPropRegistryService } from "./GlbPropRegistryService.js";
import { LanternFactory } from "./LanternFactory.js";
import { TetFestivalPoleFactory } from "./TetFestivalPoleFactory.js";

const texLoader = new THREE.TextureLoader();
const SHARED = {};
/** Lazily creates shared MeshLambertMaterials, textures, 4 twinkle LED sets, and cached geometries. */
function getShared() {
  if (SHARED.ready) return SHARED;
  const lt = texLoader.load("/images/textures/tet-lantern-silk.jpg"); lt.colorSpace = THREE.SRGBColorSpace;
  const bt = texLoader.load("/images/textures/tet-banner-newyear.jpg"); bt.colorSpace = THREE.SRGBColorSpace;
  const potGeo = new THREE.CylinderGeometry(0.42, 0.27, 0.42, 12), lipGeo = new THREE.TorusGeometry(0.42, 0.038, 6, 14), bandGeo = new THREE.TorusGeometry(0.365, 0.018, 6, 14);
  const marigoldVesselGeo = NpcMeshMerger.mergeParts([
    { geo: potGeo, colorHex: 0x9a2c1c, pos: [0, 0.21, 0] },
    { geo: lipGeo, colorHex: 0x9a2c1c, pos: [0, 0.42, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: bandGeo, colorHex: 0xfbbf24, pos: [0, 0.26, 0], rot: [Math.PI / 2, 0, 0] },
  ]);
  potGeo.dispose(); lipGeo.dispose(); bandGeo.dispose();
  Object.assign(SHARED, {
    ready: true, lanGeos: new Map(), marigoldVesselGeo,
    silk: new THREE.MeshLambertMaterial({ map: lt, emissiveMap: lt, emissive: 0xffaa55, emissiveIntensity: 0.95 }),
    bannerFace: new THREE.MeshLambertMaterial({ map: bt, emissiveMap: bt, emissive: 0xffd28a, emissiveIntensity: 0.52 }),
    bannerEdge: new THREE.MeshLambertMaterial({ color: 0x7f1d1d }), gold: new THREE.MeshLambertMaterial({ color: 0xfbbf24 }),
    pole: new THREE.MeshLambertMaterial({ color: 0x5c3a1e }), wire: new THREE.MeshBasicMaterial({ color: 0x1e293b }),
    bamboo: new THREE.MeshLambertMaterial({ color: 0x65a30d }),
    flag: new THREE.MeshLambertMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.35, side: THREE.DoubleSide }),
    leaf: new THREE.MeshLambertMaterial({ color: 0x166534 }),
    bloom: new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x92400e, emissiveIntensity: 0.24 }),
    leafGeo: new THREE.DodecahedronGeometry(0.14, 0), flowerGeo: new THREE.DodecahedronGeometry(0.115, 0),
    bulbGeo: new THREE.SphereGeometry(0.058, 6, 6),
    twinkleList: [0xfef08a, 0xfb7185, 0xfbbf24, 0x38bdf8].map((hex, i) => ({
      mat: new THREE.MeshLambertMaterial({ color: hex, emissive: hex, emissiveIntensity: 1.4 }), phase: i * 1.4,
    })),
  });
  return SHARED;
}

/** Builds optimized Vietnamese Tet street props using shared Lambert materials and merged/instanced meshes. */
export class TetStreetDecorFactory {
  /** Creates a 2-draw-call silk lantern (or hanging GLB lantern with braided cord tied to its top ring). */
  static createSilkLantern(radius = 0.24, cordLen = 0.26) {
    const glb = GlbPropRegistryService.createClone("tet_lantern", radius / 0.30);
    if (glb) {
      const wrap = new THREE.Group(); wrap.add(glb); wrap.userData.isGlbLantern = true;
      wrap.userData.lanternGlow = { scale: radius / 0.30, poolY: 0.075 };
      LanternFactory.attachHangingCord(wrap, 0.355 * (radius / 0.30), cordLen, true);
      return wrap;
    }
    const m = getShared(), rKey = radius.toFixed(2), g = new THREE.Group();
    if (!m.lanGeos.has(rKey)) {
      const capGeo = new THREE.CylinderGeometry(radius * 0.46, radius * 0.52, radius * 0.22, 8);
      const beadGeo = new THREE.SphereGeometry(radius * 0.14, 6, 6);
      const tasselGeo = new THREE.ConeGeometry(radius * 0.14, radius * 0.85, 6);
      const trimGeo = NpcMeshMerger.mergeParts([
        { geo: capGeo, colorHex: 0xfbbf24, pos: [0, radius * 1.18, 0] },
        { geo: capGeo, colorHex: 0xfbbf24, pos: [0, -radius * 1.18, 0] },
        { geo: beadGeo, colorHex: 0xfbbf24, pos: [0, -radius * 1.38, 0] },
        { geo: tasselGeo, colorHex: 0xdc2626, pos: [0, -radius * 1.85, 0] },
      ]);
      capGeo.dispose(); beadGeo.dispose(); tasselGeo.dispose();
      m.lanGeos.set(rKey, { bodyGeo: new THREE.SphereGeometry(radius, 12, 8), trimGeo });
    }
    const { bodyGeo, trimGeo } = m.lanGeos.get(rKey);
    const body = new THREE.Mesh(bodyGeo, m.silk); body.scale.y = 1.24; g.add(body);
    g.add(new THREE.Mesh(trimGeo, NpcMeshMerger.getVertexLambert()));
    g.userData.lanternGlow = { scale: radius / 0.30, poolY: 0.075 };
    return g;
  }

  /** Creates a glowing painted brocade New Year banner framed by gilded wooden scroll bars. */
  static createBanner() {
    const m = getShared(), g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.52, 0.06), [m.bannerEdge, m.bannerEdge, m.bannerEdge, m.bannerEdge, m.bannerFace, m.bannerFace]));
    for (const sy of [0.78, -0.78]) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.55, 8), m.gold); bar.rotation.z = Math.PI / 2; bar.position.y = sy; g.add(bar); }
    return g;
  }

  /** Creates a festive crimson-lacquer & stone festival lantern arch with batchable LED bulbs. */
  static createLanternArch(spanWidth, twinkleMats, swayTargets) {
    const m = getShared(), g = new THREE.Group(), half = spanWidth / 2;
    for (const sx of [-half, half]) { const pillar = TetFestivalPoleFactory.createLanternArchPillar(sx < 0 ? 1 : -1); pillar.position.set(sx, 0, 0); g.add(pillar); }
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-half + 0.18, 5.2, 0), new THREE.Vector3(0, 4.45, 0), new THREE.Vector3(half - 0.18, 5.2, 0));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.022, 6, false), m.wire));
    for (const entry of m.twinkleList) if (!twinkleMats.includes(entry)) twinkleMats.push(entry);
    for (let i = 1; i <= 11; i += 1) {
      const pt = curve.getPoint(i / 12);
      if (i % 2 === 0) {
        const r = i === 6 ? 0.30 : 0.19, drop = i === 6 ? 0.66 : 0.46, cordLen = drop - 0.355 * (r / 0.30);
        const lan = this.createSilkLantern(r, cordLen); lan.position.set(pt.x, pt.y - drop, 0); g.add(lan); if (!lan.userData?.isGlbLantern) swayTargets?.push(lan);
      } else { const bulb = new THREE.Mesh(m.bulbGeo, m.twinkleList[i % 4].mat); bulb.position.set(pt.x, pt.y - 0.08, 0); g.add(bulb); }
    }
    return g;
  }

  /** Creates a tall traditional Vietnamese Cay Neu bamboo pole with leaf crown, khanh chimes & Chu Nom banner. */
  static createCayNeu(swayTargets) {
    return TetFestivalPoleFactory.createTraditionalCayNeu(swayTargets, () => this.createSilkLantern(0.24, 0.26));
  }

  /** Creates a sculpted Vietnamese Marigold pot in 3 draw calls (merged vessel + 2 InstancedMeshes). */
  static createMarigoldPot() {
    const glb = GlbPropRegistryService.createClone("marigold_pot");
    if (glb) return glb;
    const m = getShared(), g = new THREE.Group(), dummy = new THREE.Object3D();
    g.add(new THREE.Mesh(m.marigoldVesselGeo, NpcMeshMerger.getVertexLambert()));
    const leaves = new THREE.InstancedMesh(m.leafGeo, m.leaf, 10);
    for (let i = 0; i < 10; i += 1) { const a = (i / 10) * Math.PI * 2; dummy.position.set(Math.cos(a) * 0.36, 0.46, Math.sin(a) * 0.36); dummy.scale.set(1.2, 0.6, 1.2); dummy.rotation.set(0, a, 0); dummy.updateMatrix(); leaves.setMatrixAt(i, dummy.matrix); }
    const blooms = new THREE.InstancedMesh(m.flowerGeo, m.bloom, 25), palette = [new THREE.Color(0xfacc15), new THREE.Color(0xf59e0b), new THREE.Color(0xfbbf24)];
    let idx = 0;
    for (const [count, rad, y] of [[12, 0.34, 0.56], [8, 0.21, 0.68], [4, 0.09, 0.77], [1, 0, 0.81]]) {
      for (let i = 0; i < count; i += 1) { const a = (i / count) * Math.PI * 2 + y * 3; dummy.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); dummy.scale.setScalar(1); dummy.rotation.set(a, y, idx); dummy.updateMatrix(); blooms.setMatrixAt(idx, dummy.matrix); blooms.setColorAt(idx, palette[idx % 3]); idx += 1; }
    }
    g.add(leaves, blooms); return g;
  }
}
