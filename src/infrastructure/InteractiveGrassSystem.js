import * as THREE from "three";
import { MeadowBoundaryMask } from "./MeadowBoundaryMask.js";
import { InteractiveGrassMaterialFactory } from "./InteractiveGrassMaterialFactory.js";
import { MeadowGeometryFactory } from "./MeadowGeometryFactory.js";

const TURF_COLORS = [0x6b9440, 0x5c823a, 0x56803c, 0x628f3d];
const FLOWER_COLORS = [[0xf472b6, 0xfacc15], [0xfef3c7, 0xfde047], [0xf8fafc, 0xe2e8f0], [0xfef08a, 0xffffff]];
const MAX_TURF = 16500;
const MAX_FLOWERS = 1800;

/** Renders dense hole-free stratified 3D turf + wildflowers with border taper and snug footstep bending. */
export class InteractiveGrassSystem {
  /** Builds stratified 9-blade turf tufts & zone wildflowers inside all 4 curved meadow zones. */
  constructor(scene) {
    const isMob = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches));
    const turfBuilt = InteractiveGrassMaterialFactory.createMaterial({ isFlower: false });
    const flwBuilt = InteractiveGrassMaterialFactory.createMaterial({ isFlower: true });
    this.turfUni = turfBuilt.uniforms; this.flowerUni = flwBuilt.uniforms;
    this.trails = this.turfUni.uTrails.value; this.flowerUni.uTrails = this.turfUni.uTrails;
    this.trailIdx = 4; this._lastStampX = Infinity; this._lastStampZ = Infinity;

    this.turfMesh = new THREE.InstancedMesh(MeadowGeometryFactory.createTurfGeometry(), turfBuilt.material, MAX_TURF);
    this.flowerMesh = new THREE.InstancedMesh(MeadowGeometryFactory.createFlowerGeometry(), flwBuilt.material, MAX_FLOWERS);
    for (const m of [this.turfMesh, this.flowerMesh]) { m.receiveShadow = true; m.frustumCulled = false; m.userData.noCollide = true; }

    this.placedPoints = []; this.zoneCounts = [0, 0, 0, 0]; this.flowerCount = 0;
    this.scatterMeadows(isMob ? 0.76 : 0.66);
    scene.add(this.turfMesh, this.flowerMesh);
  }

  /** Populates stratified jittered grid tufts with shorter border taper + wildflower clusters. */
  scatterMeadows(step) {
    const dummy = new THREE.Object3D(), col = new THREE.Color();
    let tIdx = 0, fIdx = 0, seed = 2026;
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (const [minX, maxX, minZ, maxZ, zId] of MeadowBoundaryMask.getZoneBoxes()) {
      for (let gx = minX; gx <= maxX && tIdx < MAX_TURF; gx += step) {
        for (let gz = minZ; gz <= maxZ && tIdx < MAX_TURF; gz += step) {
          const x = gx + (rand() - 0.5) * step * 0.84, z = gz + (rand() - 0.5) * step * 0.84;
          if (MeadowBoundaryMask.getZoneIndex(x, z, 0.12) !== zId) continue;
          const nearEdge = MeadowBoundaryMask.isNearBorder(x, z, zId);
          dummy.position.set(x, 0.02, z); dummy.rotation.set(0, rand() * Math.PI * 2, 0);
          const s = 0.88 + rand() * 0.44, hMul = nearEdge ? 0.52 + rand() * 0.20 : 0.78 + rand() * 0.42;
          dummy.scale.set(s, s * hMul, s); dummy.updateMatrix();
          this.turfMesh.setMatrixAt(tIdx, dummy.matrix);
          col.setHex(TURF_COLORS[zId]).offsetHSL((rand() - 0.5) * 0.03, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.07);
          this.turfMesh.setColorAt(tIdx++, col);
          this.zoneCounts[zId] += 1; this.placedPoints.push([x, z]);
          if (fIdx < MAX_FLOWERS && !nearEdge && Math.sin(x * 0.21) * Math.cos(z * 0.19) > 0.02 && rand() < 0.14) {
            dummy.scale.setScalar(0.85 + rand() * 0.35); dummy.updateMatrix();
            this.flowerMesh.setMatrixAt(fIdx, dummy.matrix);
            const pal = FLOWER_COLORS[zId]; col.setHex(pal[fIdx % pal.length]); this.flowerMesh.setColorAt(fIdx++, col);
          }
        }
      }
    }
    this.turfMesh.count = tIdx; this.flowerMesh.count = fIdx; this.flowerCount = fIdx;
    this.turfMesh.instanceMatrix.needsUpdate = true; this.flowerMesh.instanceMatrix.needsUpdate = true;
    if (this.turfMesh.instanceColor) this.turfMesh.instanceColor.needsUpdate = true;
    if (this.flowerMesh.instanceColor) this.flowerMesh.instanceColor.needsUpdate = true;
  }

  /** Advances wind, GPU distance culling, and tight boot-accurate player/NPC parting trails. */
  update(dt, playerPose = null, isOverview = false, npcs = null) {
    this.turfUni.uTime.value += dt; this.flowerUni.uTime.value = this.turfUni.uTime.value;
    const fs = isOverview ? 115.0 : 34.0, fe = isOverview ? 155.0 : 50.0;
    this.turfUni.uFadeStart.value = fs; this.flowerUni.uFadeStart.value = fs;
    this.turfUni.uFadeEnd.value = fe; this.flowerUni.uFadeEnd.value = fe;
    for (let i = 4; i < 16; i += 1) if (this.trails[i].w > 0) this.trails[i].w = Math.max(0, this.trails[i].w - dt * 0.75);
    if (!playerPose) { for (let i = 0; i < 4; i += 1) this.trails[i].w = 0; return; }
    this.turfUni.uPlayerPos.value.set(playerPose.x, playerPose.z); this.flowerUni.uPlayerPos.value.copy(this.turfUni.uPlayerPos.value);
    this.trails[0].set(playerPose.x, playerPose.z, 0.82, 1.0);
    let slot = 1;
    if (Array.isArray(npcs)) {
      for (let i = 0; i < npcs.length && slot < 4; i += 1) {
        const g = npcs[i]?.group; if (!g || g.visible === false) continue;
        const dx = g.position.x - playerPose.x, dz = g.position.z - playerPose.z;
        if (dx * dx + dz * dz < 784) this.trails[slot++].set(g.position.x, g.position.z, 0.72, 0.85);
      }
    }
    while (slot < 4) this.trails[slot++].w = 0;
    if (Math.hypot(playerPose.x - this._lastStampX, playerPose.z - this._lastStampZ) >= 0.18) {
      this._lastStampX = playerPose.x; this._lastStampZ = playerPose.z;
      this.trails[this.trailIdx].set(playerPose.x, playerPose.z, 0.58, 1.0);
      this.trailIdx = 4 + ((this.trailIdx - 3) % 12);
    }
  }
}
