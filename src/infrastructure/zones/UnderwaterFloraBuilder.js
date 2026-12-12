import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { TetWaterShaderFactory } from "../TetWaterShaderFactory.js";
import { UnderwaterTintPatcher } from "../water/UnderwaterTintPatcher.js";

const COBBLES = [0x6b7063, 0x59685c, 0x4c5e56, 0x787465];
const WEEDS = [0x2a7b5a, 0x1f6b56, 0x3f8f5c, 0x185848, 0x4b995e];

/** Builds concentric object ripple halos and GPU-instanced submerged cobbles & swaying reeds. */
export class UnderwaterFloraBuilder {
  /** Creates a flat XZ concentric broken-white ripple ring mesh aligned cleanly to Y-yaw. */
  static createRippleHalo(scene, rx, rz, y, seed = 0, opacity = 0.56) {
    const geo = new THREE.PlaneGeometry(rx * 2, rz * 2);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, TetWaterShaderFactory.createObjectRippleMaterial({ seed, opacity }));
    mesh.position.y = y; mesh.renderOrder = 3;
    mesh.userData.noBatch = true; mesh.userData.noCollide = true;
    TetWaterShaderFactory.registerWaterMesh(scene, mesh, "ripple");
    return mesh;
  }

  /** Populates GPU-instanced submerged river cobbles and gently swaying underwater reeds. */
  static populateAquaticLife(scene, parent, { centerLocal, maxRadius, bedY, waterY, seedBase = 1, plantCount = 52, stoneCount = 38, excludeFn = null } = {}) {
    const dummy = new THREE.Object3D(), col = new THREE.Color(), bedAt = typeof bedY === "function" ? bedY : () => bedY;
    const tintOpts = { waterY, strength: 0.75 };
    const cobbles = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.22, 1), UnderwaterTintPatcher.apply(new THREE.MeshLambertMaterial({ color: 0xffffff }), tintOpts), stoneCount);
    let sc = 0;
    for (let i = 0; i < stoneCount * 3 && sc < stoneCount; i += 1) {
      const [lx, lz] = this._samplePoint(centerLocal, maxRadius, seedBase + i * 1.73, i * 2.39996);
      if (excludeFn?.(lx, lz)) continue;
      dummy.position.set(lx, bedAt(lx, lz) + 0.014, lz); dummy.rotation.set(0, seedBase + i * 0.9, 0);
      dummy.scale.set(0.95 + (i % 4) * 0.28, 0.28 + (i % 3) * 0.05, 0.85 + ((i + 2) % 3) * 0.24);
      dummy.updateMatrix(); cobbles.setMatrixAt(sc, dummy.matrix); cobbles.setColorAt(sc, col.setHex(COBBLES[sc % COBBLES.length])); sc += 1;
    }
    cobbles.count = sc; cobbles.instanceMatrix.needsUpdate = true;
    if (cobbles.instanceColor) cobbles.instanceColor.needsUpdate = true;
    cobbles.receiveShadow = true; cobbles.userData.noCollide = true; cobbles.computeBoundingSphere();
    parent.add(cobbles); TetWaterShaderFactory.registerWaterMesh(scene, cobbles, "underwater-cobbles");

    const uTimeUniform = { value: 0 };
    const flora = new THREE.InstancedMesh(this._createTuftGeometry(), UnderwaterTintPatcher.apply(this._createFloraMaterial(uTimeUniform), tintOpts), plantCount);
    let fc = 0;
    for (let i = 0; i < plantCount * 3 && fc < plantCount; i += 1) {
      const [lx, lz] = this._samplePoint(centerLocal, maxRadius * 0.94, seedBase + 41 + i * 1.37, i * 2.39996 + 0.7);
      if (excludeFn?.(lx, lz)) continue;
      const by = bedAt(lx, lz), maxPlantH = Math.max(0.06, Math.min(0.6, waterY - by - 0.07));
      const sy = (maxPlantH / 0.26) * (0.6 + (i % 4) * 0.13), sw = 0.85 + (i % 5) * 0.14;
      dummy.position.set(lx, by + 0.005, lz); dummy.rotation.set(0, (i * 1.9) % (Math.PI * 2), 0); dummy.scale.set(sw, sy, sw);
      dummy.updateMatrix(); flora.setMatrixAt(fc, dummy.matrix); flora.setColorAt(fc, col.setHex(WEEDS[fc % WEEDS.length])); fc += 1;
    }
    flora.count = fc; flora.instanceMatrix.needsUpdate = true;
    if (flora.instanceColor) flora.instanceColor.needsUpdate = true;
    flora.userData.uTimeUniform = uTimeUniform; flora.userData.noCollide = true; flora.computeBoundingSphere();
    parent.add(flora); TetWaterShaderFactory.registerWaterMesh(scene, flora, "underwater-flora");
  }

  /** Samples a deterministic radial point around centerLocal using golden-angle spiral noise. */
  static _samplePoint(center, maxR, seed, ang) {
    const r = (0.18 + (Math.sin(seed * 9.1) * 0.5 + 0.5) * 0.76) * maxR;
    return [center[0] + Math.cos(ang) * r, center[1] + Math.sin(ang) * r];
  }

  /** Builds a 4-blade fanned aquatic leaf cluster geometry rooted at y=0..0.26. */
  static _createTuftGeometry() {
    const blades = [];
    for (let b = 0; b < 4; b += 1) {
      const g = new THREE.PlaneGeometry(0.14, 0.26, 1, 2);
      g.translate(0, 0.13, 0); g.rotateX((b % 2 === 0 ? 1 : -1) * 0.22); g.rotateY((b / 4) * Math.PI);
      blades.push(g);
    }
    const merged = mergeGeometries(blades, false);
    blades.forEach((b) => b.dispose());
    return merged;
  }

  /** Builds vertex-swaying Lambert material shared across all underwater plant instances. */
  static _createFloraMaterial(uTimeUniform) {
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTimeUniform;
      sh.vertexShader = `uniform float uTime;\n${sh.vertexShader}`.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float hR = clamp(position.y / 0.26, 0.0, 1.0);
        vec3 instO = vec3(0.0);
        #ifdef USE_INSTANCING
          instO = instanceMatrix[3].xyz;
        #endif
        float ph = instO.x * 0.75 + instO.z * 0.55;
        transformed.x += sin(uTime * 1.5 + ph + hR * 1.8) * 0.04 * hR * hR;
        transformed.z += cos(uTime * 1.25 + ph * 1.3) * 0.03 * hR * hR;`
      );
    };
    mat.customProgramCacheKey = () => "tet-underwater-flora-v1";
    return mat;
  }
}
