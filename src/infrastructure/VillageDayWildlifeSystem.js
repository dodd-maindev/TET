import * as THREE from "three";
import { DAY_WILDLIFE_VS, DAY_WILDLIFE_FS } from "./VillageDayWildlifeShader.js";
import { WildlifeTextureFactory } from "./WildlifeTextureFactory.js";
import { WildlifeGeometryFactory } from "./WildlifeGeometryFactory.js";
import { WildlifeHabitatSpawner } from "./WildlifeHabitatSpawner.js";

/**
 * Renders 4 sculpted 3D instanced daytime wildlife species (Butterflies, Bees, Dragonflies, Swallows)
 * with mobile-lean instance budgets, GPU distance culling, and 0ms night culling.
 */
export class VillageDayWildlifeSystem {
  /** Builds the 4 species instanced meshes with altitude-safe anchors & mobile GPU distance culling. */
  constructor(scene) {
    const isMob = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches));
    const counts = isMob ? [48, 24, 24, 16] : [120, 65, 55, 32];
    this.isMob = isMob; this.speciesCounts = counts;
    this.count = counts.reduce((a, b) => a + b, 0);
    this.dayAlpha = 1.0; this.speciesMeshes = []; this.materials = []; this.baseDists = [];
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
      const maxD = isMob ? (s.sp === 3 ? 85 : 34) : (s.sp === 3 ? 150 : 75);
      const mat = new THREE.ShaderMaterial({
        vertexShader: DAY_WILDLIFE_VS, fragmentShader: DAY_WILDLIFE_FS,
        transparent: true, depthWrite: !isMob && (s.sp === 0 || s.sp === 3), side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 }, uDayAlpha: { value: 1 }, uSpecies: { value: s.sp }, uMinY: { value: s.minY },
          uMaxDist: { value: maxD }, uPlayerPos: { value: new THREE.Vector2() }, uTex: { value: s.tex },
          uFogColor: { value: new THREE.Color(0xe6e2d6) }, uFogDensity: { value: 0.0024 },
        },
      });
      const m = new THREE.Mesh(s.geo(attrs, s.n), mat);
      m.frustumCulled = false; m.userData.noCollide = true; m.userData.noBatch = true;
      this.materials.push(mat); this.baseDists.push(maxD); this.speciesMeshes.push(m); this.group.add(m);
    }
    scene.add(this.group);
  }

  /** Smoothly fades daytime wildlife in/out and updates GPU uniforms & player distance cull center. */
  update(dt, targetDayAlpha = 1.0, sceneFog = null, playerPose = null, isOverview = false) {
    if (this.dayAlpha < targetDayAlpha) this.dayAlpha = Math.min(targetDayAlpha, this.dayAlpha + dt * 1.2);
    else if (this.dayAlpha > targetDayAlpha) this.dayAlpha = Math.max(targetDayAlpha, this.dayAlpha - dt * 1.2);
    this.group.visible = this.dayAlpha > 0.01;
    if (!this.group.visible) return;
    for (let i = 0; i < this.materials.length; i += 1) {
      const u = this.materials[i].uniforms;
      u.uTime.value = (u.uTime.value + dt) % 6283.185; u.uDayAlpha.value = this.dayAlpha;
      u.uMaxDist.value = isOverview || !playerPose ? 0 : this.baseDists[i];
      if (playerPose) u.uPlayerPos.value.set(playerPose.x, playerPose.z);
      if (sceneFog) { u.uFogColor.value.copy(sceneFog.color); u.uFogDensity.value = sceneFog.density; }
    }
  }
}
