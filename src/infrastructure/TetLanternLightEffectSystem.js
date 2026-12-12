import * as THREE from "three";
import { HALO_VS, HALO_FS, POOL_VS, POOL_FS } from "./TetLanternLightShaders.js";
import { GlbTextureMemoryOptimizer } from "./GlbTextureMemoryOptimizer.js";

/** Renders atmospheric lantern halos, warm downward ground light pools, and proximity-pooled real PointLights. */
export class TetLanternLightEffectSystem {
  /** Scans all lanternGlow nodes once at scene build and allocates instanced glow layers (zero dynamic PointLights). */
  constructor(scene, lanternLights = []) {
    void lanternLights;
    this.group = new THREE.Group();
    this.group.userData.noCollide = true; this.group.userData.noBatch = true;
    this.lanterns = [];
    const wp = new THREE.Vector3();
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (!o.userData?.lanternGlow) return;
      o.getWorldPosition(wp);
      this.lanterns.push({ x: wp.x, y: wp.y, z: wp.z, ...o.userData.lanternGlow, phase: this.lanterns.length * 1.17 });
    });
    if (this.lanterns.length > 0) this.buildInstancedLayers();
    scene.add(this.group);
  }

  /** Builds 1-draw-call silk halos and 1-draw-call ground light pools covering all village lanterns. */
  buildInstancedLayers() {
    const q = new THREE.PlaneGeometry(1, 1), isMob = GlbTextureMemoryOptimizer.isTouchMobile();
    const hPos = [], hRad = [], hPh = [], pPos = [], pMeta = [], keptPools = [];
    for (const l of this.lanterns) {
      const sc = l.scale || 1, drop = l.y - (l.poolY ?? 0.075);
      hPos.push(l.x, l.y - 0.14 * sc, l.z); hRad.push(1.55 * sc); hPh.push(l.phase);
      if (drop >= 0.6 && drop <= 6.8) {
        if (isMob && keptPools.some(([kx, kz]) => Math.hypot(l.x - kx, l.z - kz) < 2.6)) continue;
        keptPools.push([l.x, l.z]);
        pPos.push(l.x, l.poolY ?? 0.075, l.z);
        pMeta.push((l.poolRadius || (1.65 + drop * 0.46)) * (isMob ? 1.65 : 2.0), 0.34 / (1 + drop * 0.22), l.phase);
      }
    }
    const hGeo = new THREE.InstancedBufferGeometry();
    hGeo.index = q.index; hGeo.attributes.position = q.attributes.position; hGeo.attributes.uv = q.attributes.uv;
    hGeo.instanceCount = hRad.length;
    hGeo.setAttribute("aPos", new THREE.InstancedBufferAttribute(new Float32Array(hPos), 3));
    hGeo.setAttribute("aRadius", new THREE.InstancedBufferAttribute(new Float32Array(hRad), 1));
    hGeo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(new Float32Array(hPh), 1));
    this.haloMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uGain: { value: 0 }, uFogDensity: { value: 0.0024 } },
      vertexShader: HALO_VS, fragmentShader: HALO_FS, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    });
    const hMesh = new THREE.Mesh(hGeo, this.haloMat); hMesh.frustumCulled = false; hMesh.renderOrder = 7; this.group.add(hMesh);
    if (pPos.length > 0) {
      const pGeo = new THREE.InstancedBufferGeometry();
      pGeo.index = q.index; pGeo.attributes.position = q.attributes.position; pGeo.attributes.uv = q.attributes.uv;
      pGeo.instanceCount = pPos.length / 3;
      pGeo.setAttribute("aPoolPos", new THREE.InstancedBufferAttribute(new Float32Array(pPos), 3));
      pGeo.setAttribute("aPoolMeta", new THREE.InstancedBufferAttribute(new Float32Array(pMeta), 3));
      this.poolMat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uGain: { value: 0 }, uFogDensity: { value: 0.0024 } },
        vertexShader: POOL_VS, fragmentShader: POOL_FS, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      });
      const pMesh = new THREE.Mesh(pGeo, this.poolMat); pMesh.frustumCulled = false; pMesh.renderOrder = 6; this.group.add(pMesh);
    }
  }

  /** Animates soft halo and ground-pool shader glow without shifting character brightness. */
  update(elapsed, playerPose, isNight, isSunset, fogDensity = 0.0024) {
    void playerPose;
    const gain = isNight ? 0.88 : isSunset ? 0.36 : 0.0;
    if (this.haloMat) { this.haloMat.uniforms.uTime.value = elapsed; this.haloMat.uniforms.uGain.value = gain; this.haloMat.uniforms.uFogDensity.value = fogDensity; }
    if (this.poolMat) { this.poolMat.uniforms.uTime.value = elapsed; this.poolMat.uniforms.uGain.value = gain; this.poolMat.uniforms.uFogDensity.value = fogDensity; }
  }
}
