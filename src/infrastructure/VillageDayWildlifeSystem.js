import * as THREE from "three";
import { DAY_WILDLIFE_VS, DAY_WILDLIFE_FS } from "./VillageDayWildlifeShader.js";
import { WildlifeTextureFactory } from "./WildlifeTextureFactory.js";
import { WildlifeGeometryFactory } from "./WildlifeGeometryFactory.js";
import { WildlifeHabitatSpawner } from "./WildlifeHabitatSpawner.js";

/**
 * Renders 4 sculpted 3D instanced daytime wildlife species (Butterflies, Bees, Dragonflies, Swallows)
 * with Bezier cutout wing textures, strict ground-clearance floors, and 0ms night culling.
 */
export class VillageDayWildlifeSystem {
  /** Builds the 4 species instanced meshes with altitude-safe anchors inside a single Group. */
  constructor(scene) {
    const isMob = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches));
    const counts = isMob ? [75, 40, 35, 20] : [120, 65, 55, 32];
    this.speciesCounts = counts;
    this.count = counts.reduce((a, b) => a + b, 0);
    this.dayAlpha = 1.0; this.speciesMeshes = []; this.materials = [];
    this.group = new THREE.Group(); this.group.userData.noCollide = true; this.group.userData.noBatch = true;
    this.mesh = this.group;

    let seed = 4077;
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const specs = [
      { n: counts[0], sp: 0, minY: 0.72, tex: WildlifeTextureFactory.createButterflyWingTexture(), geo: (a, c) => WildlifeGeometryFactory.createButterfly(a, c), fill: (a) => WildlifeHabitatSpawner.fillButterflies(a, counts[0], rand) },
      { n: counts[1], sp: 1, minY: 0.78, tex: WildlifeTextureFactory.createGauzeWingTexture(), geo: (a, c) => WildlifeGeometryFactory.createBee(a, c), fill: (a) => WildlifeHabitatSpawner.fillBees(a, counts[1], rand) },
      { n: counts[2], sp: 2, minY: 0.65, tex: WildlifeTextureFactory.createGauzeWingTexture(), geo: (a, c) => WildlifeGeometryFactory.createDragonfly(a, c), fill: (a) => WildlifeHabitatSpawner.fillDragonflies(a, counts[2], rand) },
      { n: counts[3], sp: 3, minY: 7.00, tex: WildlifeTextureFactory.createSwallowWingTexture(), geo: (a, c) => WildlifeGeometryFactory.createSwallow(a, c), fill: (a) => WildlifeHabitatSpawner.fillSwallows(a, counts[3], rand) },
    ];
    for (const s of specs) {
      const attrs = WildlifeHabitatSpawner.allocAttrs(s.n); s.fill(attrs);
      const mat = new THREE.ShaderMaterial({
        vertexShader: DAY_WILDLIFE_VS, fragmentShader: DAY_WILDLIFE_FS,
        transparent: true, depthWrite: s.sp === 0 || s.sp === 3, side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uDayAlpha: { value: 1 }, uSpecies: { value: s.sp }, uMinY: { value: s.minY }, uTex: { value: s.tex }, uFogColor: { value: new THREE.Color(0xe6e2d6) }, uFogDensity: { value: 0.0024 } },
      });
      const m = new THREE.Mesh(s.geo(attrs, s.n), mat);
      m.frustumCulled = false; m.userData.noCollide = true; m.userData.noBatch = true;
      this.materials.push(mat); this.speciesMeshes.push(m); this.group.add(m);
    }
    scene.add(this.group);
  }

  /** Smoothly fades daytime wildlife in/out and updates GPU uniforms (0ms night cost). */
  update(dt, targetDayAlpha = 1.0, sceneFog = null) {
    if (this.dayAlpha < targetDayAlpha) this.dayAlpha = Math.min(targetDayAlpha, this.dayAlpha + dt * 1.2);
    else if (this.dayAlpha > targetDayAlpha) this.dayAlpha = Math.max(targetDayAlpha, this.dayAlpha - dt * 1.2);
    this.group.visible = this.dayAlpha > 0.01;
    if (!this.group.visible) return;
    for (const mat of this.materials) {
      mat.uniforms.uTime.value += dt; mat.uniforms.uDayAlpha.value = this.dayAlpha;
      if (sceneFog) { mat.uniforms.uFogColor.value.copy(sceneFog.color); mat.uniforms.uFogDensity.value = sceneFog.density; }
    }
  }
}
