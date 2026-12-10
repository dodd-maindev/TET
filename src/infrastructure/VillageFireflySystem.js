import * as THREE from "three";
import { FIREFLY_BODY_VS, FIREFLY_BODY_FS, FIREFLY_VS, FIREFLY_FS } from "./VillageFireflyShader.js";
import { MeadowBoundaryMask } from "./MeadowBoundaryMask.js";
import { FamilyHomeDefinition } from "../domain/FamilyHomeDefinition.js";

/**
 * Renders 420 miniature 3D winged Vietnamese fireflies flying nose-first with pulsing lantern tails
 * and pinpoint aura sparks strictly around grass meadows, shade trees, Banyans, and blossoms.
 */
export class VillageFireflySystem {
  /** Builds the 3D insect InstancedBufferGeometry mesh + pinpoint tail halo Points inside a Group. */
  constructor(scene, treeCoords = []) {
    const isMob = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches));
    this.count = isMob ? 260 : 420; this.nightAlpha = 0; this.meadowAnchors = []; this.treeAnchors = []; this.zoneCounts = [0, 0, 0, 0];
    const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1;
    this.sharedUniforms = { uTime: { value: 0 }, uNightAlpha: { value: 0 }, uPixelRatio: { value: dpr }, uPlayerPos: { value: new THREE.Vector2(0, 0) }, uFogDensity: { value: 0.0042 } };
    const attrs = this.sampleAttributes(treeCoords);

    this.bodyMat = new THREE.ShaderMaterial({ vertexShader: FIREFLY_BODY_VS, fragmentShader: FIREFLY_BODY_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.sharedUniforms });
    this.bodyMesh = new THREE.Mesh(this.buildInsectGeometry(attrs), this.bodyMat);
    this.mat = new THREE.ShaderMaterial({ vertexShader: FIREFLY_VS, fragmentShader: FIREFLY_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.sharedUniforms });
    this.points = new THREE.Points(this.buildPointsGeometry(attrs), this.mat);

    this.group = new THREE.Group(); this.group.visible = false; this.group.userData.noCollide = true;
    for (const m of [this.bodyMesh, this.points]) { m.frustumCulled = false; m.renderOrder = 3; m.userData.noCollide = true; this.group.add(m); }
    scene.add(this.group);
  }

  /** Samples deterministic meadow & tree-canopy anchor points plus orbital shader attributes. */
  sampleAttributes(treeCoords) {
    const pos = new Float32Array(this.count * 3), phase = new Float32Array(this.count);
    const orbit = new Float32Array(this.count * 3), size = new Float32Array(this.count), hue = new Float32Array(this.count);
    let seed = 8842; const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const meadowN = Math.round(this.count * 0.58), boxes = MeadowBoundaryMask.getZoneBoxes();
    const shares = [0.36, 0.20, 0.22, 0.22];
    let idx = 0;
    for (let z = 0; z < 4; z += 1) {
      const zoneTarget = z === 3 ? meadowN : idx + Math.round(meadowN * shares[z]), [minX, maxX, minZ, maxZ] = boxes[z];
      for (let t = 0; t < (zoneTarget - idx + 20) * 18 && idx < zoneTarget; t += 1) {
        const x = minX + rand() * (maxX - minX), pz = minZ + rand() * (maxZ - minZ);
        if (MeadowBoundaryMask.getZoneIndex(x, pz, 0.25) !== z) continue;
        this.writeSlot(idx++, x, 0.42 + rand() * 1.63, pz, rand, pos, phase, orbit, size, hue, false);
        this.meadowAnchors.push([x, pz]); this.zoneCounts[z] += 1;
      }
    }
    const woods = [
      ...treeCoords.map(([x, z]) => [x, z, 0.8, 3.4, 0.85, 4.5]), [-15.5, -58.5, 1.2, 5.5, 1.0, 5.2], [54.1, -60.2, 1.2, 5.5, 1.0, 5.2],
      [-5.1, -3.2, 0.7, 2.6, 0.8, 3.2], [5.1, -3.0, 0.7, 2.6, 0.8, 3.2],
      ...FamilyHomeDefinition.getAllHomes().map((h) => { const lx = h.w / 2 + 0.5, lz = 2.2, c = Math.cos(h.rotY), s = Math.sin(h.rotY); return [h.x + lx * c + lz * s, h.z - lx * s + lz * c, 0.7, 2.6, 0.8, 3.2]; }),
    ];
    while (idx < this.count) {
      const [tx, tz, rMin, rMax, yMin, yMax] = woods[(idx - meadowN) % woods.length];
      const a = rand() * Math.PI * 2, r = rMin + rand() * (rMax - rMin), x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r;
      this.writeSlot(idx++, x, yMin + rand() * (yMax - yMin), z, rand, pos, phase, orbit, size, hue, rMax > 5.0); this.treeAnchors.push([x, z]);
    }
    return { pos, phase, orbit, size, hue };
  }

  /** Builds a slender 3D firefly beetle geometry (head/elytra=0, pronotum=0.35, hindwings=1, tail=2). */
  buildInsectGeometry(attrs) {
    const v = [], part = [], idx = [], pushTri = (a, b, c, p) => { const base = v.length / 3; v.push(...a, ...b, ...c); part.push(p, p, p); idx.push(base, base + 1, base + 2); };
    pushTri([-0.008, 0.002, 0.032], [0.008, 0.002, 0.032], [0, 0.005, 0.048], 0);
    pushTri([-0.011, 0.003, 0.016], [0.011, 0.003, 0.016], [0, 0.007, 0.034], 0.35);
    pushTri([-0.011, 0.004, 0.018], [0.011, 0.004, 0.018], [0, 0.002, -0.028], 0);
    pushTri([-0.012, -0.001, 0.004], [0.012, -0.001, 0.004], [0, -0.005, -0.044], 2);
    pushTri([0, 0.004, 0.004], [0, -0.006, 0.004], [0, -0.005, -0.044], 2);
    for (const s of [-1, 1]) pushTri([s * 0.008, 0.005, 0.014], [s * 0.038, 0.007, -0.010], [s * 0.014, 0.003, -0.024], 1);

    const g = new THREE.InstancedBufferGeometry(); g.instanceCount = this.count;
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("aPart", new THREE.Float32BufferAttribute(part, 1)); g.setIndex(idx);
    [["aAnchor", attrs.pos, 3], ["aPhase", attrs.phase, 1], ["aOrbit", attrs.orbit, 3], ["aHue", attrs.hue, 1]].forEach(([k, arr, n]) => g.setAttribute(k, new THREE.InstancedBufferAttribute(arr, n)));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), 120); return g;
  }

  /** Builds the pinpoint tail spark THREE.Points geometry sharing anchor/orbit buffers. */
  buildPointsGeometry(attrs) {
    const g = new THREE.BufferGeometry();
    [["position", attrs.pos, 3], ["aPhase", attrs.phase, 1], ["aOrbit", attrs.orbit, 3], ["aSize", attrs.size, 1], ["aHue", attrs.hue, 1]].forEach(([k, arr, n]) => g.setAttribute(k, new THREE.BufferAttribute(arr, n)));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), 120); return g;
  }

  /** Writes initial anchor and random orbit/pulse parameters for one firefly slot. */
  writeSlot(i, x, y, z, rand, pos, phase, orbit, size, hue, isBanyan) {
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; phase[i] = rand() * Math.PI * 2;
    orbit[i * 3] = (isBanyan ? 0.65 : 0.45) + rand() * 0.95; orbit[i * 3 + 1] = 0.22 + rand() * 0.42; orbit[i * 3 + 2] = 0.48 + rand() * 0.62;
    size[i] = 95 + rand() * 55; hue[i] = rand();
  }

  /** Smoothly fades fireflies in at dusk/night and updates GPU time/player scatter uniforms. */
  update(dt, playerPose = null, targetNightAlpha = 0, sceneFog = null) {
    if (this.nightAlpha < targetNightAlpha) this.nightAlpha = Math.min(targetNightAlpha, this.nightAlpha + dt * 1.4);
    else if (this.nightAlpha > targetNightAlpha) this.nightAlpha = Math.max(targetNightAlpha, this.nightAlpha - dt * 1.4);
    this.group.visible = this.nightAlpha > 0.01;
    if (!this.group.visible) return;
    this.sharedUniforms.uTime.value += dt; this.sharedUniforms.uNightAlpha.value = this.nightAlpha;
    if (playerPose) this.sharedUniforms.uPlayerPos.value.set(playerPose.x, playerPose.z);
    if (sceneFog) this.sharedUniforms.uFogDensity.value = sceneFog.density;
    if (typeof window !== "undefined") this.sharedUniforms.uPixelRatio.value = Math.min(2, window.devicePixelRatio || 1);
  }
}
