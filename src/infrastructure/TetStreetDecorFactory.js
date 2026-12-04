import * as THREE from "three";

const texLoader = new THREE.TextureLoader();
const SHARED = {};
/** Lazily creates and caches shared materials & textures so all street props share GPU state. */
function getShared() {
  if (SHARED.ready) return SHARED;
  const lt = texLoader.load("/images/textures/tet-lantern-silk.jpg"); lt.colorSpace = THREE.SRGBColorSpace;
  const bt = texLoader.load("/images/textures/tet-banner-newyear.jpg"); bt.colorSpace = THREE.SRGBColorSpace;
  Object.assign(SHARED, {
    ready: true,
    silk: new THREE.MeshStandardMaterial({ map: lt, emissiveMap: lt, emissive: 0xffaa55, emissiveIntensity: 0.95, roughness: 0.45 }),
    bannerFace: new THREE.MeshStandardMaterial({ map: bt, emissiveMap: bt, emissive: 0xffd28a, emissiveIntensity: 0.52, roughness: 0.42 }),
    bannerEdge: new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.6 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.62, roughness: 0.28 }),
    tassel: new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.35, roughness: 0.6 }),
    pole: new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.8 }),
    wire: new THREE.MeshBasicMaterial({ color: 0x1e293b }),
    bamboo: new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.72 }),
    flag: new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.35, side: THREE.DoubleSide }),
    pot: new THREE.MeshStandardMaterial({ color: 0x9a2c1c, roughness: 0.52 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 }),
    bloom: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x92400e, emissiveIntensity: 0.24, roughness: 0.65 }),
    leafGeo: new THREE.DodecahedronGeometry(0.14, 0),
    flowerGeo: new THREE.DodecahedronGeometry(0.115, 0),
  });
  return SHARED;
}

/** Builds optimized Vietnamese Tet street props using shared GPU materials and InstancedMesh blooms. */
export class TetStreetDecorFactory {
  /** Creates a detailed Hoi An silk lantern with painted ribs/lotus texture, gold collars, and crimson tassel. */
  static createSilkLantern(radius = 0.24) {
    const m = getShared(), g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 8), m.silk); body.scale.y = 1.24; g.add(body);
    const capGeo = new THREE.CylinderGeometry(radius * 0.46, radius * 0.52, radius * 0.22, 8);
    const topCap = new THREE.Mesh(capGeo, m.gold); topCap.position.y = radius * 1.18; g.add(topCap);
    const botCap = new THREE.Mesh(capGeo, m.gold); botCap.position.y = -radius * 1.18; g.add(botCap);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.14, 6, 6), m.gold); bead.position.y = -radius * 1.38; g.add(bead);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.14, radius * 0.85, 6), m.tassel); tassel.position.y = -radius * 1.85; g.add(tassel);
    return g;
  }

  /** Creates a glowing painted brocade New Year banner framed by gilded wooden scroll bars. */
  static createBanner() {
    const m = getShared(), g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.52, 0.06), [m.bannerEdge, m.bannerEdge, m.bannerEdge, m.bannerEdge, m.bannerFace, m.bannerFace]));
    for (const sy of [0.78, -0.78]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.55, 8), m.gold);
      bar.rotation.z = Math.PI / 2; bar.position.y = sy; g.add(bar);
    }
    return g;
  }

  /** Creates a pair of bamboo poles spanning a sagging wire with alternating big/small silk lanterns & twinkle LEDs. */
  static createLanternArch(spanWidth, twinkleMats, swayTargets) {
    const m = getShared(), g = new THREE.Group(), half = spanWidth / 2;
    for (const sx of [-half, half]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.8, 8), m.pole); pole.position.set(sx, 2.9, 0); g.add(pole);
    }
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-half, 5.2, 0), new THREE.Vector3(0, 4.45, 0), new THREE.Vector3(half, 5.2, 0));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.022, 6, false), m.wire));
    const bulbColors = [0xfef08a, 0xfb7185, 0xfbbf24, 0x38bdf8];
    for (let i = 1; i <= 11; i += 1) {
      const pt = curve.getPoint(i / 12);
      if (i % 2 === 0) {
        const lan = this.createSilkLantern(i === 6 ? 0.30 : 0.19);
        lan.position.set(pt.x, pt.y - (i === 6 ? 0.42 : 0.28), 0); g.add(lan); swayTargets?.push(lan);
      } else {
        const mat = new THREE.MeshStandardMaterial({ color: bulbColors[i % 4], emissive: bulbColors[i % 4], emissiveIntensity: 1.4 });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 6, 6), mat); bulb.position.set(pt.x, pt.y - 0.08, 0); g.add(bulb);
        twinkleMats.push({ mat, phase: i * 0.9 });
      }
    }
    return g;
  }

  /** Creates a tall traditional Vietnamese Cay Neu bamboo pole with red pennant, hoop & silk lantern. */
  static createCayNeu(swayTargets) {
    const m = getShared(), g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.10, 9.2, 8), m.bamboo); pole.position.y = 4.6; g.add(pole);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.028, 6, 14), m.bamboo); hoop.rotation.x = Math.PI / 2; hoop.position.y = 8.4; g.add(hoop);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 2.3), m.flag); flag.position.set(0.42, 7.2, 0); g.add(flag); swayTargets?.push(flag);
    const topLan = this.createSilkLantern(0.24); topLan.position.set(0, 8.95, 0); g.add(topLan);
    return g;
  }

  /** Creates a sculpted Vietnamese Marigold pot using InstancedMesh (5 draw calls instead of 38). */
  static createMarigoldPot() {
    const m = getShared(), g = new THREE.Group(), dummy = new THREE.Object3D();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.27, 0.42, 12), m.pot); pot.position.y = 0.21; g.add(pot);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.038, 6, 14), m.pot); lip.rotation.x = Math.PI / 2; lip.position.y = 0.42; g.add(lip);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.018, 6, 14), m.gold); band.rotation.x = Math.PI / 2; band.position.y = 0.26; g.add(band);
    const leaves = new THREE.InstancedMesh(m.leafGeo, m.leaf, 10);
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2; dummy.position.set(Math.cos(a) * 0.36, 0.46, Math.sin(a) * 0.36); dummy.scale.set(1.2, 0.6, 1.2); dummy.rotation.set(0, a, 0); dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);
    }
    g.add(leaves);
    const blooms = new THREE.InstancedMesh(m.flowerGeo, m.bloom, 25), palette = [new THREE.Color(0xfacc15), new THREE.Color(0xf59e0b), new THREE.Color(0xfbbf24)];
    let idx = 0;
    for (const [count, rad, y] of [[12, 0.34, 0.56], [8, 0.21, 0.68], [4, 0.09, 0.77], [1, 0, 0.81]]) {
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * Math.PI * 2 + y * 3; dummy.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); dummy.scale.setScalar(1); dummy.rotation.set(a, y, idx); dummy.updateMatrix();
        blooms.setMatrixAt(idx, dummy.matrix); blooms.setColorAt(idx, palette[idx % 3]); idx += 1;
      }
    }
    g.add(blooms); return g;
  }
}
