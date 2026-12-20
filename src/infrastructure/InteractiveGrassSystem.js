import { distributeInstances } from "./distributeInstances.js";
import * as THREE from "three";
import { MeadowBoundaryMask } from "./MeadowBoundaryMask.js";
import { InteractiveGrassMaterialFactory } from "./InteractiveGrassMaterialFactory.js";
import { MeadowGeometryFactory } from "./MeadowGeometryFactory.js";
import { VillageOpenLawnGrassBuilder } from "./VillageOpenLawnGrassBuilder.js";
const TURF_COLORS = [0x6b9440, 0x5c823a, 0x56803c, 0x628f3d];
const FLOWER_COLORS = [[0xf472b6, 0xfacc15], [0xfef3c7, 0xfde047], [0xf8fafc, 0xe2e8f0], [0xfef08a, 0xffffff]];
const MAX_ZONE_TURF = 5500, MAX_FLOWERS = 2600;
/** Renders dense frustum-culled per-meadow 3D turf + wildflowers with snug footstep bending. */
export class InteractiveGrassSystem {
  /** Builds 4 per-meadow InstancedMeshes for turf plus shared wildflowers inside all 4 curved zones. */
  constructor(scene) {
    const isMob = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches));
    this.isMob = isMob;
    const turfBuilt = InteractiveGrassMaterialFactory.createMaterial({ isFlower: false });
    const flwBuilt = InteractiveGrassMaterialFactory.createMaterial({ isFlower: true });
    this.turfUni = turfBuilt.uniforms; this.flowerUni = flwBuilt.uniforms;
    this.trails = this.turfUni.uTrails.value; this.flowerUni.uTrails = this.turfUni.uTrails;
    this.trailIdx = 4; this._lastStampX = Infinity; this._lastStampZ = Infinity;

    const turfGeo = MeadowGeometryFactory.createTurfGeometry();
    this.turfMeshes = Array.from({ length: 4 }, () => { const m = new THREE.InstancedMesh(turfGeo, turfBuilt.material, MAX_ZONE_TURF); m.receiveShadow = !isMob; m.frustumCulled = true; m.userData.noCollide = true; return m; });
    this.turfMesh = this.turfMeshes[0];
    this.flowerMesh = new THREE.InstancedMesh(MeadowGeometryFactory.createFlowerGeometry(), flwBuilt.material, MAX_FLOWERS);
    this.flowerMesh.receiveShadow = false; this.flowerMesh.frustumCulled = true; this.flowerMesh.userData.noCollide = true;
    this.placedPoints = []; this.zoneCounts = [0, 0, 0, 0]; this.flowerCount = 0; this.zoneBoxes = []; this._p3 = new THREE.Vector3(); this.fadeRange = isMob ? [18, 28] : [34, 50];
    this.scatterMeadows(isMob ? 1.18 : 0.82);
    const open = VillageOpenLawnGrassBuilder.buildQuadrantTurf({ turfGeo, turfMat: turfBuilt.material, flowerMesh: this.flowerMesh, flowerStartIdx: this.flowerCount, maxFlowers: MAX_FLOWERS, step: isMob ? 1.22 : 0.84, receiveShadow: !isMob });
    this.turfMeshes.push(...open.meshes); this.zoneCounts.push(...open.counts); this.zoneBoxes.push(...open.boxes); this.flowerCount = open.flowerCount; this.fullZoneCounts = [...this.zoneCounts]; this.fullFlowerCount = this.flowerCount;
    for (const mesh of [...this.turfMeshes, this.flowerMesh]) distributeInstances(mesh);
    scene.add(...this.turfMeshes, this.flowerMesh);
  }
  /** Adjusts active turf/wildflower instance counts and fade distances for quality presets. */
  setQuality(density = 1.0, fadeStart = 34, fadeEnd = 50) {
    const d = Math.max(0.2, Math.min(1, density));
    for (let z = 0; z < this.turfMeshes.length; z += 1) this.turfMeshes[z].count = Math.round((this.fullZoneCounts?.[z] || 0) * d);
    this.flowerMesh.count = Math.round((this.fullFlowerCount || 0) * d); this.fadeRange = [fadeStart, fadeEnd];
  }
  /** Populates stratified jittered grid tufts per zone with exact bounding spheres & wildflower clusters. */
  scatterMeadows(step) {
    const dummy = new THREE.Object3D(), col = new THREE.Color(), p = new THREE.Vector3(), fBox = new THREE.Box3();
    let fIdx = 0, seed = 2026;
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (const [minX, maxX, minZ, maxZ, zId] of MeadowBoundaryMask.getZoneBoxes()) {
      const tMesh = this.turfMeshes[zId], zBox = new THREE.Box3();
      let tIdx = 0;
      for (let gx = minX; gx <= maxX && tIdx < MAX_ZONE_TURF; gx += step) {
        for (let gz = minZ; gz <= maxZ && tIdx < MAX_ZONE_TURF; gz += step) {
          const x = gx + (rand() - 0.5) * step * 0.84, z = gz + (rand() - 0.5) * step * 0.84;
          if (MeadowBoundaryMask.getZoneIndex(x, z, 0.12) !== zId) continue;
          const nearEdge = MeadowBoundaryMask.isNearBorder(x, z, zId);
          dummy.position.set(x, 0.02, z); dummy.rotation.set(0, rand() * Math.PI * 2, 0);
          const s = 0.86 + rand() * 0.42, hMul = 0.66 + rand() * 0.42;
          dummy.scale.set(s, s * hMul, s); dummy.updateMatrix();
          tMesh.setMatrixAt(tIdx, dummy.matrix); zBox.expandByPoint(p.set(x, 0.3, z));
          col.setHex(TURF_COLORS[zId]).offsetHSL((rand() - 0.5) * 0.03, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.07);
          tMesh.setColorAt(tIdx++, col); this.zoneCounts[zId] += 1; this.placedPoints.push([x, z]);
          if (fIdx < MAX_FLOWERS && !nearEdge && Math.sin(x * 0.21) * Math.cos(z * 0.19) > 0.02 && rand() < 0.14) {
            dummy.scale.setScalar(0.85 + rand() * 0.35); dummy.updateMatrix(); this.flowerMesh.setMatrixAt(fIdx, dummy.matrix);
            fBox.expandByPoint(p.set(x, 0.5, z)); const pal = FLOWER_COLORS[zId]; col.setHex(pal[fIdx % pal.length]); this.flowerMesh.setColorAt(fIdx++, col);
          }
        }
      }
      zBox.expandByPoint(p.set(minX, 0, minZ)); zBox.expandByScalar(0.6); this.zoneBoxes[zId] = zBox;
      tMesh.count = tIdx; tMesh.boundingBox = zBox; tMesh.boundingSphere = zBox.getBoundingSphere(new THREE.Sphere());
      tMesh.instanceMatrix.needsUpdate = true; if (tMesh.instanceColor) tMesh.instanceColor.needsUpdate = true;
    }
    fBox.expandByScalar(0.6); this.flowerMesh.count = fIdx; this.flowerCount = fIdx;
    this.flowerMesh.boundingBox = fBox; this.flowerMesh.boundingSphere = fBox.getBoundingSphere(new THREE.Sphere());
    this.flowerMesh.instanceMatrix.needsUpdate = true; if (this.flowerMesh.instanceColor) this.flowerMesh.instanceColor.needsUpdate = true;
  }
  /** Advances wind, GPU distance culling, and tight boot-accurate player/NPC parting trails. */
  update(dt, playerPose = null, isOverview = false, npcs = null) {
    this.turfUni.uTime.value += dt; this.flowerUni.uTime.value = this.turfUni.uTime.value;
    const fs = isOverview ? 115.0 : this.fadeRange[0], fe = isOverview ? 155.0 : this.fadeRange[1];
    this.turfUni.uFadeStart.value = fs; this.flowerUni.uFadeStart.value = fs;
    this.turfUni.uFadeEnd.value = fe; this.flowerUni.uFadeEnd.value = fe;
    for (let z = 0; z < this.turfMeshes.length; z += 1) this.turfMeshes[z].visible = isOverview || !playerPose || !this.zoneBoxes[z] || this.zoneBoxes[z].distanceToPoint(this._p3.set(playerPose.x, 0.2, playerPose.z)) <= fe + 2;
    this.flowerMesh.visible = this.turfMeshes.some((m) => m.visible);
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
    if (!this.isMob && Math.hypot(playerPose.x - this._lastStampX, playerPose.z - this._lastStampZ) >= 0.18) {
      this._lastStampX = playerPose.x; this._lastStampZ = playerPose.z;
      this.trails[this.trailIdx].set(playerPose.x, playerPose.z, 0.58, 1.0);
      this.trailIdx = 4 + ((this.trailIdx - 3) % 12);
    }
  }
}
