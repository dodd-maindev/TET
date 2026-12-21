import * as THREE from "three";
import { WATER_VERT, WATER_BED_VERT, WATER_BED_FRAG, OBJECT_RIPPLE_VERT, OBJECT_RIPPLE_FRAG } from "./TetWaterShaders.js";
import { WATER_SURFACE_FRAG } from "./TetWaterSurfaceShader.js";
import { WATER_PALETTES } from "./water/WaterPalettes.js";

const RIPPLE_SLOTS = 8;

/** Builds and animates the depth-aware pond/river water, its ripple buffers, and object rings. */
export class TetWaterShaderFactory {
  /** Creates a shared live-ripple ring buffer for one water body (bed + surface share it). */
  static createRippleBuffer(scene, tag) {
    const buffer = { slots: Array.from({ length: RIPPLE_SLOTS }, () => new THREE.Vector4(0, 0, -100, 0)), next: 0 };
    if (scene) (scene.userData.waterRipples ||= {})[tag] = buffer;
    return buffer;
  }

  /** Emits a physical ripple at world (x, z) on the tagged water body using the shared water clock. */
  static pushRipple(scene, tag, x, z, strength = 1) {
    const buffer = scene?.userData?.waterRipples?.[tag];
    if (!buffer) return;
    buffer.slots[buffer.next].set(x, z, scene.userData.waterClock || 0, strength);
    buffer.next = (buffer.next + 1) % RIPPLE_SLOTS;
  }

  /** Builds uniforms shared by bed and surface (shore field, depth, flow, ripples, fog). */
  static commonUniforms({ shoreField, maxDepth = 1.1, rampWidth = 3.5, surfaceY = 0.22, flowDir = [0.8, 0.6], ripples }) {
    const p = WATER_PALETTES.day;
    return {
      uTime: { value: 0 }, uShoreTex: { value: shoreField.texture }, uBoxMin: { value: shoreField.boxMin },
      uBoxSize: { value: shoreField.boxSize }, uShoreMax: { value: shoreField.maxDistance },
      uMaxDepth: { value: maxDepth }, uRampWidth: { value: rampWidth }, uSurfaceY: { value: surfaceY }, uFlowDir: { value: new THREE.Vector2(...flowDir).normalize() },
      uRipples: { value: ripples?.slots || Array.from({ length: RIPPLE_SLOTS }, () => new THREE.Vector4(0, 0, -100, 0)) },
      uFogColor: { value: new THREE.Color(p.fog) }, uFogDensity: { value: p.fogD }, uFogNear: { value: 56 }, uFogFar: { value: 135 }, uNightMix: { value: p.night },
    };
  }

  /** Builds the refracted natural bed shader (sand, mud, moss, pebbles, caustics). */
  static createBedMaterial(options) {
    const p = WATER_PALETTES.day;
    const uniforms = { ...this.commonUniforms(options),
      uBedShallow: { value: new THREE.Color(p.bedShallow) }, uBedMoss: { value: new THREE.Color(p.bedMoss) },
      uBedDeep: { value: new THREE.Color(p.bedDeep) }, uCausticColor: { value: new THREE.Color(p.caustic) } };
    return new THREE.ShaderMaterial({ uniforms, vertexShader: WATER_BED_VERT, fragmentShader: WATER_BED_FRAG });
  }

  /** Builds the translucent Fresnel / Beer-Lambert water surface shader. */
  static createSurfaceMaterial(options) {
    const p = WATER_PALETTES.day;
    const uniforms = { ...this.commonUniforms(options), uAbsorb: { value: options.absorb ?? 1.15 }, uSkyBoost: { value: p.skyBoost },
      uSunDir: { value: new THREE.Vector3(40, 44, 28).normalize() }, uSunColor: { value: new THREE.Color(p.sunColor) },
      uScatterShallow: { value: new THREE.Color(p.scatterShallow) }, uScatterDeep: { value: new THREE.Color(p.scatterDeep) },
      uSkyZenith: { value: new THREE.Color(p.skyZenith) }, uSkyHorizon: { value: new THREE.Color(p.skyHorizon) },
      uShoreReflect: { value: new THREE.Color(p.shoreReflect) } };
    return new THREE.ShaderMaterial({ uniforms, vertexShader: WATER_VERT, fragmentShader: WATER_SURFACE_FRAG, transparent: true, depthWrite: false });
  }

  /** Builds a faint concentric ring material for water lapping around rocks and the sampan. */
  static createObjectRippleMaterial({ seed = 0, opacity = 0.3 } = {}) {
    return new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uOpacity: { value: opacity }, uNightMix: { value: 0.0 } },
      vertexShader: OBJECT_RIPPLE_VERT, fragmentShader: OBJECT_RIPPLE_FRAG, transparent: true, depthWrite: false,
    });
  }

  /** Registers a bed, surface, ripple halo, or animated aquatic mesh on the scene. */
  static registerWaterMesh(scene, mesh, tag = "water") {
    if (!scene || !mesh) return;
    (scene.userData.waterMeshes ||= []).push(mesh); mesh.userData.waterTag = tag;
  }
  /** Preserved no-op wake hook (ripples now flow through pushRipple). */
  static updateWakes() {}
  /** Advances the shared water clock, every water uniform, and keeps the boat ring & shadow synced. */
  static updateTime(scene, elapsed) {
    if (scene) scene.userData.waterClock = elapsed;
    for (const mesh of scene?.userData?.waterMeshes || []) {
      if (mesh?.material?.uniforms?.uTime) mesh.material.uniforms.uTime.value = elapsed;
      if (mesh?.userData?.uTimeUniform) mesh.userData.uTimeUniform.value = elapsed;
    }
    const boat = scene?.userData?.riverBoat, ring = boat?.userData?.rippleMesh, bShad = boat?.userData?.shadowMesh;
    if (boat && ring) { ring.position.set(boat.position.x, 0.212, boat.position.z); ring.rotation.y = boat.rotation.y; }
    if (boat && bShad) {
      const riverBed = scene.userData.waterBodies?.river?.sampleBedY;
      bShad.position.set(boat.position.x, (riverBed ? riverBed(boat.position.x, boat.position.z) : 0.03) + 0.03, boat.position.z);
      bShad.rotation.y = boat.rotation.y;
    }
  }
  /** Switches every water shader between the Day, Sunset, and Night palettes. */
  static applyAtmosphere(scene, mode = "day") {
    const p = WATER_PALETTES[mode] || WATER_PALETTES.day;
    const map = { uBedShallow: "bedShallow", uBedMoss: "bedMoss", uBedDeep: "bedDeep", uCausticColor: "caustic", uScatterShallow: "scatterShallow",
      uScatterDeep: "scatterDeep", uSkyZenith: "skyZenith", uSkyHorizon: "skyHorizon", uShoreReflect: "shoreReflect", uSunColor: "sunColor", uFogColor: "fog" };
    for (const mesh of scene?.userData?.waterMeshes || []) {
      const u = mesh?.material?.uniforms; if (!u) continue;
      for (const [name, key] of Object.entries(map)) if (u[name]) u[name].value.setHex(p[key]);
      if (u.uFogDensity) u.uFogDensity.value = p.fogD;
      if (u.uNightMix) u.uNightMix.value = p.night;
      if (u.uSkyBoost) u.uSkyBoost.value = p.skyBoost;
    }
  }
}
