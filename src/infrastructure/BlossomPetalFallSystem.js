import * as THREE from "three";

const PEACH_PAL = [0xfbcfe8, 0xf9a8d4, 0xf472b6], APRICOT_PAL = [0xfef08a, 0xfde047, 0xfacc15];
const VS = `uniform float uTime; uniform vec3 uPlayer; uniform float uOverview; uniform float uCullSq;
attribute vec3 aOrigin; attribute vec4 aMeta; attribute vec3 aColor;
varying vec3 vColor; varying float vAlpha; varying float vFogDist; varying float vShade;
void main() {
  float fallH = aMeta.x, prog = fract(uTime * aMeta.y + aMeta.z), ph = aMeta.w * 6.283;
  float y = max(0.06, aOrigin.y - prog * fallH);
  float flutter = sin(uTime * 1.65 + ph + prog * 7.5), sway = cos(uTime * 1.15 + ph);
  vec3 worldC = vec3(aOrigin.x + flutter * (0.28 + prog * 0.45), y, aOrigin.z + sway * (0.24 + prog * 0.40));
  float t1 = uTime * 2.1 + ph, t2 = uTime * 1.45 + ph * 1.3;
  vec3 lp = position * (0.85 + 0.5 * fract(aMeta.z * 13.7));
  float c1 = cos(t1), s1 = sin(t1), c2 = cos(t2), s2 = sin(t2);
  lp.yz = vec2(lp.y * c1 - lp.z * s1, lp.y * s1 + lp.z * c1);
  lp.xz = vec2(lp.x * c2 - lp.z * s2, lp.x * s2 + lp.z * c2);
  vec3 wp = worldC + lp;
  vec2 dp = wp.xz - uPlayer.xz; float dFade = uOverview > 0.5 ? 1.0 : 1.0 - smoothstep(uCullSq * 0.55, uCullSq, dot(dp, dp));
  float edge = smoothstep(0.0, 0.14, prog) * (1.0 - smoothstep(0.84, 1.0, prog));
  vAlpha = edge * dFade; vColor = aColor; vShade = 0.84 + 0.16 * abs(c1);
  vec4 mv = viewMatrix * vec4(wp, 1.0); vFogDist = -mv.z; gl_Position = projectionMatrix * mv;
}`;
const FS = `uniform vec3 uFogColor; uniform float uFogDensity; uniform float uLightGain;
varying vec3 vColor; varying float vAlpha; varying float vFogDist; varying float vShade;
void main() {
  if (vAlpha < 0.02) discard;
  vec3 col = vColor * vShade * uLightGain;
  float fogF = 1.0 - exp(-uFogDensity * uFogDensity * vFogDist * vFogDist);
  gl_FragColor = vec4(mix(col, uFogColor, clamp(fogF, 0.0, 1.0)), vAlpha * 0.92);
}`;

/** Renders gentle falling peach & apricot blossom petals around all blossom trees in a single GPU draw call. */
export class BlossomPetalFallSystem {
  /** Scans the village scene for blossomEmit trees and builds 1 shared instanced GPU petal mesh. */
  constructor(scene) {
    this.mesh = null;
    this.treeCount = 0;
    this.petalCount = 0;
    const emits = [], wp = new THREE.Vector3();
    scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (o.userData?.blossomEmit) { o.getWorldPosition(wp); emits.push({ ...o.userData.blossomEmit, x: wp.x, y: wp.y, z: wp.z }); } });
    if (emits.length === 0) return;
    this.treeCount = emits.length;
    const origins = [], metas = [], colors = [], c = new THREE.Color();
    let s = 1337; const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (const t of emits) {
      const n = t.isPeach ? 28 : 16, pal = t.isPeach ? PEACH_PAL : APRICOT_PAL, sc = t.scale || 1;
      for (let i = 0; i < n; i += 1) {
        const a = rand() * Math.PI * 2, r = (0.45 + Math.sqrt(rand()) * 1.65) * sc, yTop = t.y + (2.15 + rand() * 1.55) * sc;
        origins.push(t.x + Math.cos(a) * r, yTop, t.z + Math.sin(a) * r);
        metas.push(Math.max(1.2, yTop - 0.08), 0.11 + rand() * 0.08, rand(), rand());
        c.setHex(pal[Math.floor(rand() * pal.length)]);
        colors.push(c.r, c.g, c.b);
      }
    }
    this.petalCount = origins.length / 3;
    const base = this.createCuppedPetalGeometry(), geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index; geo.attributes.position = base.attributes.position; geo.instanceCount = this.petalCount;
    geo.setAttribute("aOrigin", new THREE.InstancedBufferAttribute(new Float32Array(origins), 3));
    geo.setAttribute("aMeta", new THREE.InstancedBufferAttribute(new Float32Array(metas), 4));
    geo.setAttribute("aColor", new THREE.InstancedBufferAttribute(new Float32Array(colors), 3));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPlayer: { value: new THREE.Vector3() }, uOverview: { value: 0 }, uCullSq: { value: 66 * 66 }, uFogColor: { value: new THREE.Color(0xe6e2d6) }, uFogDensity: { value: 0.0024 }, uLightGain: { value: 1.0 } },
      vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    this.mat = mat;
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false; this.mesh.userData.noCollide = true; this.mesh.userData.noBatch = true;
    scene.add(this.mesh);
  }

  /** Builds a cupped 6-vertex teardrop blossom petal (~0.095m). */
  createCuppedPetalGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([
      0, -0.044, 0.006, -0.034, -0.006, 0, 0.034, -0.006, 0, -0.028, 0.028, 0.006, 0.028, 0.028, 0.006, 0, 0.050, 0.015,
    ], 3));
    g.setIndex([0, 2, 1, 1, 2, 4, 1, 4, 3, 3, 4, 5]);
    return g;
  }

  /** Updates petal drift time, distance culling, and Day/Sunset/Night brightness cleanly on GPU. */
  update(elapsed, playerPose, isOverview, isNight, isSunset, fog) {
    if (!this.mat) return;
    const u = this.mat.uniforms;
    u.uTime.value = elapsed; u.uOverview.value = isOverview || !playerPose ? 1.0 : 0.0;
    if (playerPose) u.uPlayer.value.set(playerPose.x, 0, playerPose.z);
    u.uLightGain.value = isNight ? 0.42 : isSunset ? 0.88 : 1.05;
    if (fog) { u.uFogColor.value.copy(fog.color); u.uFogDensity.value = fog.density ?? 0.0024; }
  }
}
