import * as THREE from "three";
import { SKY_VERT, SKY_FRAG } from "./TetSkyShader.js";
import { CelestialArcCalculator } from "./CelestialArcCalculator.js";

/**
 * Builds and animates an atmospheric Sky Dome with live time-of-day Sun/Moon celestial arcs,
 * cratered lunar disc, pinpoint twinkling stars, and perspective drifting fBM clouds.
 */
export class TetSkyDomeFactory {
  /** Creates and registers the Sky Dome mesh on scene.userData.skyDome. */
  static createSkyDome(scene) {
    const st = CelestialArcCalculator.computeCelestialState(null, "day");
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uNightMix: { value: st.nightMix },
        uSunDir: { value: new THREE.Vector3(...st.sunDir) },
        uMoonDir: { value: new THREE.Vector3(...st.moonDir) },
        uZenithColor: { value: new THREE.Color(st.zenith) },
        uMidColor: { value: new THREE.Color(st.mid) },
        uHorizonColor: { value: new THREE.Color(st.horizon) },
        uGroundColor: { value: new THREE.Color(st.ground) },
        uSunColor: { value: new THREE.Color(st.sunColor) },
      },
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG,
      side: THREE.BackSide, depthWrite: false, depthTest: true, depthFunc: THREE.LessEqualDepth, fog: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), mat);
    dome.frustumCulled = false; dome.renderOrder = -100; dome.userData.atmosphereMode = "day";
    if (scene) { scene.userData.skyDome = dome; scene.add(dome); }
    return dome;
  }

  /** Applies resolved celestial directions & palette uniforms onto the Sky Dome material. */
  static applyStateToUniforms(u, st) {
    u.uZenithColor.value.setHex(st.zenith); u.uMidColor.value.setHex(st.mid);
    u.uHorizonColor.value.setHex(st.horizon); u.uGroundColor.value.setHex(st.ground);
    u.uSunColor.value.setHex(st.sunColor); u.uNightMix.value = st.nightMix;
    u.uSunDir.value.set(...st.sunDir); u.uMoonDir.value.set(...st.moonDir);
  }

  /** Advances cloud drift / star twinkle time and syncs live Sun/Moon arcs when minute/mode changes. */
  static updateTime(scene, elapsed, minutesOfDay = null) {
    const dome = scene?.userData?.skyDome, u = dome?.material?.uniforms;
    if (!u) return;
    if (u.uTime) u.uTime.value = elapsed;
    const mode = dome.userData.atmosphereMode || "day";
    if (typeof minutesOfDay === "number" && (dome.userData.lastMin !== minutesOfDay || dome.userData.lastMode !== mode)) {
      dome.userData.lastMin = minutesOfDay; dome.userData.lastMode = mode;
      this.applyStateToUniforms(u, CelestialArcCalculator.computeCelestialState(minutesOfDay, mode));
    }
  }

  /** Transitions sky dome mode (day, sunset, night) and snaps Sun/Moon to the matching arc. */
  static applyAtmosphere(scene, mode = "day", minutesOfDay = null) {
    const dome = scene?.userData?.skyDome, u = dome?.material?.uniforms;
    if (!u) return;
    dome.userData.atmosphereMode = mode; dome.userData.lastMode = mode; dome.userData.lastMin = minutesOfDay;
    this.applyStateToUniforms(u, CelestialArcCalculator.computeCelestialState(minutesOfDay, mode));
  }
}
