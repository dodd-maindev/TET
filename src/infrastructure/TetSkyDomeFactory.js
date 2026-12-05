import * as THREE from "three";

const SKY_VERT = `
varying vec3 vWorldDir;
void main() {
  vWorldDir = position;
  mat4 rotView = viewMatrix;
  rotView[3][0] = 0.0; rotView[3][1] = 0.0; rotView[3][2] = 0.0;
  vec4 clipPos = projectionMatrix * rotView * vec4(position, 1.0);
  gl_Position = clipPos.xyww;
}`;

const SKY_FRAG = `
uniform float uTime, uNightMix;
uniform vec3 uSunDir, uZenithColor, uMidColor, uHorizonColor, uGroundColor, uSunColor;
varying vec3 vWorldDir;
float hash3(vec3 p) {
  p = fract(p * 0.3183099 + 0.1); p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
void main() {
  vec3 dir = normalize(vWorldDir);
  float h = clamp(dir.y, 0.0, 1.0);
  vec3 lowSky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
  vec3 sky = mix(lowSky, uZenithColor, smoothstep(0.22, 0.88, h));
  sky = mix(uGroundColor, sky, smoothstep(-0.08, 0.04, dir.y));
  float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
  float halo = clamp(pow(sunDot, 16.0) * 0.22 + pow(sunDot, 280.0) * 0.65, 0.0, 0.90);
  sky += uSunColor * halo * (1.0 - 0.88 * uNightMix);
  float cloudBand = smoothstep(0.08, 0.52, h) * (1.0 - smoothstep(0.55, 0.90, h));
  float c1 = sin(dir.x * 5.0 + uTime * 0.025) * cos(dir.z * 4.4 - uTime * 0.018);
  float c2 = sin((dir.x + dir.z) * 8.5 - uTime * 0.015);
  float cloudMask = smoothstep(0.24, 0.88, c1 * 0.65 + c2 * 0.35) * cloudBand * (1.0 - 0.85 * uNightMix);
  sky = mix(sky, vec3(0.95, 0.96, 0.98), cloudMask * 0.32);
  if (uNightMix > 0.35 && dir.y > 0.05) {
    float starGrid = hash3(floor(dir * 135.0));
    float twinkle = 0.55 + 0.45 * sin(uTime * 2.4 + starGrid * 40.0);
    sky += vec3(0.95, 0.93, 1.0) * step(0.992, starGrid) * twinkle * smoothstep(0.35, 0.85, uNightMix) * smoothstep(0.05, 0.25, dir.y) * 1.1;
  }
  gl_FragColor = vec4(sky, 1.0);
}`;

const SKY_PALETTES = {
  day: { zenith: 0x1e5ca8, mid: 0x62a8de, horizon: 0xe6d6b5, ground: 0xc9b999, sun: 0xffeeb8, sunDir: [40, 44, 28], night: 0.0 },
  sunset: { zenith: 0x2b3c6e, mid: 0x8f5d78, horizon: 0xf09459, ground: 0xb57249, sun: 0xffb357, sunDir: [-32, 14, 46], night: 0.2 },
  night: { zenith: 0x060b1d, mid: 0x101a38, horizon: 0x1b2645, ground: 0x0b0f1d, sun: 0x8ea8de, sunDir: [-24, 38, -32], night: 0.95 },
};

/** Builds and animates an atmospheric 3-stop gradient Sky Dome invariant to far-plane culling. */
export class TetSkyDomeFactory {
  /** Creates and registers the Sky Dome mesh on scene.userData.skyDome. */
  static createSkyDome(scene) {
    const p = SKY_PALETTES.day;
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uNightMix: { value: p.night }, uSunDir: { value: new THREE.Vector3(...p.sunDir).normalize() },
        uZenithColor: { value: new THREE.Color(p.zenith) }, uMidColor: { value: new THREE.Color(p.mid) },
        uHorizonColor: { value: new THREE.Color(p.horizon) }, uGroundColor: { value: new THREE.Color(p.ground) },
        uSunColor: { value: new THREE.Color(p.sun) },
      },
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG,
      side: THREE.BackSide, depthWrite: false, depthTest: true, depthFunc: THREE.LessEqualDepth, fog: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), mat);
    dome.frustumCulled = false; dome.renderOrder = -100;
    if (scene) { scene.userData.skyDome = dome; scene.add(dome); }
    return dome;
  }
  /** Updates gentle cloud drift and night star twinkle time on the scene's sky dome. */
  static updateTime(scene, elapsed) {
    const u = scene?.userData?.skyDome?.material?.uniforms;
    if (u?.uTime) u.uTime.value = elapsed;
  }
  /** Transitions sky dome colors and sun position between Day, Golden Sunset, and Tet Night. */
  static applyAtmosphere(scene, mode = "day") {
    const u = scene?.userData?.skyDome?.material?.uniforms;
    if (!u) return;
    const p = SKY_PALETTES[mode] || SKY_PALETTES.day;
    u.uZenithColor.value.setHex(p.zenith); u.uMidColor.value.setHex(p.mid);
    u.uHorizonColor.value.setHex(p.horizon); u.uGroundColor.value.setHex(p.ground);
    u.uSunColor.value.setHex(p.sun); u.uSunDir.value.set(...p.sunDir).normalize(); u.uNightMix.value = p.night;
  }
}
