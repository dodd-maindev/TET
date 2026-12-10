import * as THREE from "three";
import { SKY_VERT, SKY_FRAG } from "../TetSkyShader.js";
import { TetSkyDomeFactory } from "../TetSkyDomeFactory.js";

const PAL = {
  day: { zenith: 0x1b5eb0, mid: 0x62a8e2, horizon: 0xead8b5, ground: 0xcab998, sun: 0xffefc0, night: 0.0 },
  sunset: { zenith: 0x2a3b6e, mid: 0x8f5d78, horizon: 0xf09459, ground: 0xb57249, sun: 0xffb357, night: 0.22 },
  night: { zenith: 0x050a1b, mid: 0x0e1836, horizon: 0x1a2645, ground: 0x0a0e1b, sun: 0x9bb5e8, night: 0.96 },
};

/**
 * Animates the indoor bedroom window vista across Day, Sunset, and Night: real Sky Dome
 * (Sun + clouds by day, golden cratered Moon + stars by night), falling leaves/petals & fireflies.
 */
export class WindowExteriorAtmosphereController {
  /** Builds the exterior Sky Dome, 36 falling petals/leaves, and 10 night fireflies inside scene. */
  constructor(scene, refs) {
    this.scene = scene; this.refs = refs; this.elapsed = 0; this.lastMode = null; this.dummy = new THREE.Object3D();
    this.skyDome = this.createSkyDome(scene); this.leafInst = this.createFallingLeaves(scene); this.fireflyInst = this.createFireflies(scene);
    this.update(0, { mode: "night", minutesOfDay: 1155 });
  }
  /** Creates a dedicated interior-scene Sky Dome sharing TetSkyShader's Sun, Moon, stars & fBM clouds. */
  createSkyDome(scene) {
    const p = PAL.night, mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uNightMix: { value: p.night }, uSunDir: { value: new THREE.Vector3(-0.83, 0.30, 0.46).normalize() }, uMoonDir: { value: new THREE.Vector3(-0.83, 0.30, 0.46).normalize() },
        uZenithColor: { value: new THREE.Color(p.zenith) }, uMidColor: { value: new THREE.Color(p.mid) }, uHorizonColor: { value: new THREE.Color(p.horizon) },
        uGroundColor: { value: new THREE.Color(p.ground) }, uSunColor: { value: new THREE.Color(p.sun) },
      },
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: true, depthFunc: THREE.LessEqualDepth, fog: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(42, 28, 20), mat);
    dome.frustumCulled = false; dome.renderOrder = -100; scene.add(dome); return dome;
  }

  /** Builds 36 gently falling cupped peach petals and fresh spring green leaves outside the window. */
  createFallingLeaves(scene) {
    const geo = new THREE.PlaneGeometry(0.065, 0.048, 2, 2), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) pos.setZ(i, (pos.getX(i) * pos.getX(i) + pos.getY(i) * pos.getY(i)) * 4.5);
    geo.computeVertexNormals();
    const count = 36, inst = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), count);
    const cols = [0xf472b6, 0xfbcfe8, 0x65a30d, 0x84cc16], data = [];
    for (let i = 0; i < count; i += 1) {
      inst.setColorAt(i, new THREE.Color(cols[i % cols.length]));
      data.push({ x: -15.2 + Math.random() * 3.2, y: 0.2 + Math.random() * 3.6, z: -2.6 + Math.random() * 4.4, sp: 0.24 + Math.random() * 0.22, ph: Math.random() * 6.28 });
    }
    inst.instanceColor.needsUpdate = true; inst.frustumCulled = false; inst.userData.data = data; scene.add(inst); return inst;
  }

  /** Builds 10 soft warm-gold fireflies bobbing gently beside the outdoor peach tree at dusk/night. */
  createFireflies(scene) {
    const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 6, 5), new THREE.MeshBasicMaterial({ color: 0xfde047 }), 10);
    inst.userData.data = Array.from({ length: 10 }, (_, i) => ({ x: -14.8 + (i % 4) * 0.75, y: 0.9 + (i % 3) * 0.65, z: -1.8 + Math.random() * 3.0, ph: i * 0.9 }));
    inst.frustumCulled = false; scene.add(inst); return inst;
  }

  /** Syncs sky dome palette/Sun/Moon visibility & exterior courtyard props for day, sunset, or night. */
  applyAtmosphere(mode = "day", minutesOfDay = null) {
    this.lastMode = mode;
    const p = PAL[mode] || PAL.day, u = this.skyDome.material.uniforms, isDark = mode === "night" || mode === "sunset";
    const frac = typeof minutesOfDay === "number" ? THREE.MathUtils.clamp(((minutesOfDay % 1440) - 420) / 660, 0, 1) : 0.4;
    const sunElev = mode === "sunset" ? 0.16 : 0.32 - 0.08 * Math.abs(frac - 0.5);
    const sunDir = mode === "night" ? [0.6, -0.45, -0.5] : [-0.88, sunElev, 0.44];
    const moonDir = mode === "night" ? [-0.83, 0.30, 0.46] : mode === "sunset" ? [-0.72, 0.08, 0.68] : [0.5, -0.5, -0.5];
    TetSkyDomeFactory.applyStateToUniforms(u, { ...p, sunColor: p.sun, nightMix: p.night, sunDir: new THREE.Vector3(...sunDir).normalize().toArray(), moonDir: new THREE.Vector3(...moonDir).normalize().toArray() });
    this.fireflyInst.visible = isDark;
    this.refs.warmWin?.material.color.setHex(mode === "night" ? 0xfde68a : mode === "sunset" ? 0xfdba74 : 0x451a03);
    for (const l of (this.refs.lanterns || [])) l.material.color.setHex(mode === "night" ? 0xff6b35 : mode === "sunset" ? 0xd94826 : 0x991b1b);
    this.refs.ground?.material.color.setHex(mode === "night" ? 0x1d2b18 : mode === "sunset" ? 0x4b5c28 : 0x5c8c38);
    this.refs.brickWall?.material.color.setHex(mode === "night" ? 0x6b2710 : 0x9a3412);
    this.refs.pane?.material.color.setHex(mode === "night" ? 0x93c5fd : 0xe0f2fe);
  }

  /** Advances falling leaves/petals, gentle tree breeze sway, sky drift, and night fireflies. */
  update(dt, { mode = "day", minutesOfDay = null } = {}) {
    this.elapsed += dt; this.skyDome.material.uniforms.uTime.value = this.elapsed;
    if (mode !== this.lastMode || (mode === "day" && Math.floor(this.elapsed * 2) !== Math.floor((this.elapsed - dt) * 2))) this.applyAtmosphere(mode, minutesOfDay);
    for (const [i, t] of (this.refs.trees || []).entries()) t.rotation.z = Math.sin(this.elapsed * 1.1 + i) * 0.014;
    for (const [i, d] of this.leafInst.userData.data.entries()) {
      d.y -= dt * d.sp; if (d.y < 0.12) d.y = 3.8;
      this.dummy.position.set(d.x + Math.sin(this.elapsed * 1.4 + d.ph) * 0.22, d.y, d.z + Math.cos(this.elapsed * 1.1 + d.ph) * 0.28);
      this.dummy.rotation.set(this.elapsed * 1.3 + d.ph, this.elapsed * 0.9, Math.sin(this.elapsed + d.ph) * 0.7);
      this.dummy.updateMatrix(); this.leafInst.setMatrixAt(i, this.dummy.matrix);
    }
    this.leafInst.instanceMatrix.needsUpdate = true;
    if (!this.fireflyInst.visible) return;
    for (const [i, d] of this.fireflyInst.userData.data.entries()) {
      this.dummy.position.set(d.x + Math.sin(this.elapsed * 0.8 + d.ph) * 0.45, d.y + Math.sin(this.elapsed * 1.2 + d.ph) * 0.25, d.z + Math.cos(this.elapsed * 0.7 + d.ph) * 0.45);
      this.dummy.rotation.set(0, 0, 0); this.dummy.updateMatrix(); this.fireflyInst.setMatrixAt(i, this.dummy.matrix);
    }
    this.fireflyInst.instanceMatrix.needsUpdate = true;
  }
}
