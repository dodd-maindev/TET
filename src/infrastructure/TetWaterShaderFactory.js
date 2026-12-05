import * as THREE from "three";
import { WATER_BED_VERT, WATER_BED_FRAG, WATER_SURF_VERT, WATER_SURF_FRAG } from "./TetWaterShaders.js";

const PALETTES = {
  day: { sand: 0x998055, moss: 0x2d6f64, deepBed: 0x072b32, caustic: 0xffefc2, shallowTint: 0x5ab8ac, deepTint: 0x104c54, sky: 0x7cb6de, fog: 0xe6e2d6, fogD: 0.0024, night: 0.0 },
  sunset: { sand: 0x8f6b47, moss: 0x26544d, deepBed: 0x09242b, caustic: 0xffc680, shallowTint: 0x6ba69d, deepTint: 0x14414a, sky: 0xe39b68, fog: 0xf2ba86, fogD: 0.0030, night: 0.22 },
  night: { sand: 0x2e312d, moss: 0x10292d, deepBed: 0x041219, caustic: 0x7aa2cf, shallowTint: 0x1c4657, deepTint: 0x071a26, sky: 0x1c2847, fog: 0x111526, fogD: 0.0042, night: 0.9 },
};

/** Builds and animates 2-layer crystal-clear GLSL water (underwater bed + translucent surface). */
export class TetWaterShaderFactory {
  /** Builds the underwater basin shader (wet golden rim -> emerald moss -> deep jade + organic caustics). */
  static createBedMaterial({ center = [0, 0], radius = 12 } = {}) {
    const p = PALETTES.day;
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uCenter: { value: new THREE.Vector2(...center) }, uRadius: { value: radius },
        uSandColor: { value: new THREE.Color(p.sand) }, uMossColor: { value: new THREE.Color(p.moss) },
        uDeepBedColor: { value: new THREE.Color(p.deepBed) }, uCausticColor: { value: new THREE.Color(p.caustic) },
        uFogColor: { value: new THREE.Color(p.fog) }, uFogDensity: { value: p.fogD }, uNightMix: { value: p.night },
      },
      vertexShader: WATER_BED_VERT, fragmentShader: WATER_BED_FRAG, transparent: true, depthWrite: true,
    });
  }

  /** Builds the translucent glassy water surface shader with Fresnel sky reflection and shore ripples. */
  static createSurfaceMaterial({ center = [0, 0], radius = 12 } = {}) {
    const p = PALETTES.day;
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uCenter: { value: new THREE.Vector2(...center) }, uRadius: { value: radius },
        uSunDir: { value: new THREE.Vector3(40, 44, 28).normalize() }, uShallowTint: { value: new THREE.Color(p.shallowTint) },
        uDeepTint: { value: new THREE.Color(p.deepTint) }, uSkyColor: { value: new THREE.Color(p.sky) },
        uFogColor: { value: new THREE.Color(p.fog) }, uFogDensity: { value: p.fogD }, uNightMix: { value: p.night },
      },
      vertexShader: WATER_SURF_VERT, fragmentShader: WATER_SURF_FRAG, transparent: true, depthWrite: false,
    });
  }

  /** Registers a bed or water surface mesh (with optional tag) on the scene. */
  static registerWaterMesh(scene, mesh, tag = "water") {
    if (!scene || !mesh) return;
    (scene.userData.waterMeshes ||= []).push(mesh);
    mesh.userData.waterTag = tag;
  }

  /** Preserved no-op wake hook (geometric V-wakes replaced by soft real-path PondSwimVfxController). */
  static updateWakes() {}

  /** Advances the shader clock across all registered bed and surface meshes. */
  static updateTime(scene, elapsed) {
    for (const mesh of scene?.userData?.waterMeshes || []) { if (mesh?.material?.uniforms?.uTime) mesh.material.uniforms.uTime.value = elapsed; }
  }

  /** Transitions all registered bed and surface shaders between Day, Sunset, and Night palettes. */
  static applyAtmosphere(scene, mode = "day") {
    const p = PALETTES[mode] || PALETTES.day;
    for (const mesh of scene?.userData?.waterMeshes || []) {
      const u = mesh?.material?.uniforms; if (!u) continue;
      if (u.uSandColor) { u.uSandColor.value.setHex(p.sand); u.uMossColor.value.setHex(p.moss); u.uDeepBedColor.value.setHex(p.deepBed); u.uCausticColor.value.setHex(p.caustic); }
      if (u.uShallowTint) { u.uShallowTint.value.setHex(p.shallowTint); u.uDeepTint.value.setHex(p.deepTint); u.uSkyColor.value.setHex(p.sky); }
      u.uFogColor.value.setHex(p.fog); u.uFogDensity.value = p.fogD; u.uNightMix.value = p.night;
    }
  }
}
