import * as THREE from "three";

const texLoader = new THREE.TextureLoader();
let cachedLanternTex = null, cachedBannerTex = null;
/** Loads and caches a sRGB texture once so all street props share GPU textures. */
function loadTex(url) { const t = texLoader.load(url); t.colorSpace = THREE.SRGBColorSpace; return t; }

/** Builds authentic Vietnamese Tet street props using painted textures and multi-part 3D geometry. */
export class TetStreetDecorFactory {
  /** Creates a detailed Hoi An silk lantern with painted ribs/lotus texture, gold collars, and crimson tassel. */
  static createSilkLantern(radius = 0.24) {
    if (!cachedLanternTex) cachedLanternTex = loadTex("/images/textures/tet-lantern-silk.jpg");
    const g = new THREE.Group();
    const silkMat = new THREE.MeshStandardMaterial({ map: cachedLanternTex, emissiveMap: cachedLanternTex, emissive: 0xffaa55, emissiveIntensity: 0.95, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.28 });
    const tasselMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.35, roughness: 0.6 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10), silkMat); body.scale.y = 1.24; g.add(body);
    const capGeo = new THREE.CylinderGeometry(radius * 0.46, radius * 0.52, radius * 0.22, 10);
    const topCap = new THREE.Mesh(capGeo, goldMat); topCap.position.y = radius * 1.18; g.add(topCap);
    const botCap = new THREE.Mesh(capGeo, goldMat); botCap.position.y = -radius * 1.18; g.add(botCap);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.14, 8, 6), goldMat); bead.position.y = -radius * 1.38; g.add(bead);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.14, radius * 0.85, 8), tasselMat); tassel.position.y = -radius * 1.85; g.add(tassel);
    return g;
  }

  /** Creates a glowing painted brocade New Year banner framed by gilded wooden scroll bars. */
  static createBanner() {
    if (!cachedBannerTex) cachedBannerTex = loadTex("/images/textures/tet-banner-newyear.jpg");
    const g = new THREE.Group();
    const faceMat = new THREE.MeshStandardMaterial({ map: cachedBannerTex, emissiveMap: cachedBannerTex, emissive: 0xffd28a, emissiveIntensity: 0.52, roughness: 0.42 });
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.6 });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.52, 0.06), [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat]));
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 });
    for (const sy of [0.78, -0.78]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.55, 8), goldMat);
      bar.rotation.z = Math.PI / 2; bar.position.y = sy; g.add(bar);
    }
    return g;
  }

  /** Creates a pair of bamboo poles spanning a sagging wire with alternating big/small silk lanterns & twinkle LEDs. */
  static createLanternArch(spanWidth, twinkleMats, swayTargets) {
    const g = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.8 });
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    const half = spanWidth / 2;
    for (const sx of [-half, half]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.8, 8), poleMat);
      pole.position.set(sx, 2.9, 0); g.add(pole);
    }
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-half, 5.2, 0), new THREE.Vector3(0, 4.45, 0), new THREE.Vector3(half, 5.2, 0));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.022, 6, false), wireMat));
    const bulbColors = [0xfef08a, 0xfb7185, 0xfbbf24, 0x38bdf8];
    for (let i = 1; i <= 11; i += 1) {
      const pt = curve.getPoint(i / 12);
      if (i % 2 === 0) {
        const lan = this.createSilkLantern(i === 6 ? 0.30 : 0.19);
        lan.position.set(pt.x, pt.y - (i === 6 ? 0.42 : 0.28), 0);
        g.add(lan); swayTargets?.push(lan);
      } else {
        const mat = new THREE.MeshStandardMaterial({ color: bulbColors[i % 4], emissive: bulbColors[i % 4], emissiveIntensity: 1.4 });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 6, 6), mat);
        bulb.position.set(pt.x, pt.y - 0.08, 0); g.add(bulb);
        twinkleMats.push({ mat, phase: i * 0.9 });
      }
    }
    return g;
  }

  /** Creates a tall traditional Vietnamese Cay Neu bamboo pole with red pennant, hoop & silk lantern. */
  static createCayNeu(swayTargets) {
    const g = new THREE.Group(), bambooMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.72 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.35, side: THREE.DoubleSide });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.10, 9.2, 8), bambooMat); pole.position.y = 4.6; g.add(pole);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.028, 6, 16), bambooMat); hoop.rotation.x = Math.PI / 2; hoop.position.y = 8.4; g.add(hoop);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 2.3), redMat); flag.position.set(0.42, 7.2, 0); g.add(flag); swayTargets?.push(flag);
    const topLan = this.createSilkLantern(0.24); topLan.position.set(0, 8.95, 0); g.add(topLan);
    return g;
  }

  /** Creates a sculpted Vietnamese Tet Marigold pot (Chau Cuc Mam Xoi) with 25 individual clustered blooms. */
  static createMarigoldPot() {
    const g = new THREE.Group();
    const potMat = new THREE.MeshStandardMaterial({ color: 0x9a2c1c, roughness: 0.52 }), goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.45, roughness: 0.35 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.27, 0.42, 14), potMat); pot.position.y = 0.21; g.add(pot);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.038, 8, 16), potMat); lip.rotation.x = Math.PI / 2; lip.position.y = 0.42; g.add(lip);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.018, 6, 16), goldMat); band.rotation.x = Math.PI / 2; band.position.y = 0.26; g.add(band);
    const leafGeo = new THREE.DodecahedronGeometry(0.14, 0), flowerGeo = new THREE.DodecahedronGeometry(0.115, 0);
    for (let i = 0; i < 10; i += 1) { const a = (i / 10) * Math.PI * 2, lf = new THREE.Mesh(leafGeo, leafMat); lf.scale.set(1.2, 0.6, 1.2); lf.position.set(Math.cos(a) * 0.36, 0.46, Math.sin(a) * 0.36); g.add(lf); }
    const bloomMats = [0xfacc15, 0xf59e0b, 0xfbbf24].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: 0x92400e, emissiveIntensity: 0.24, roughness: 0.65 }));
    let idx = 0;
    for (const [count, rad, y] of [[12, 0.34, 0.56], [8, 0.21, 0.68], [4, 0.09, 0.77], [1, 0, 0.81]]) {
      for (let i = 0; i < count; i += 1) { const a = (i / count) * Math.PI * 2 + y * 3, fl = new THREE.Mesh(flowerGeo, bloomMats[idx++ % 3]); fl.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); fl.rotation.set(a, y, idx); g.add(fl); }
    }
    return g;
  }
}
