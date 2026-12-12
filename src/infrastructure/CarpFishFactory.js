import * as THREE from "three";
import { KoiGeometryBuilder } from "./koi/KoiGeometryBuilder.js";
import { KoiMaterialFactory } from "./koi/KoiMaterialFactory.js";

let SHARED_GEOMETRY = null;

/** Builds detailed 3D ornamental koi & river fish meshes with traveling S-wave spine uniforms. */
export class CarpFishFactory {
  /** Creates one koi/fish at the given uniform scale (keeps bodyMidPivot/tailPivot compatibility). */
  static createCarp(variant = "orange", scale = 1) {
    SHARED_GEOMETRY ||= KoiGeometryBuilder.build();
    const carp = new THREE.Group();
    const uniforms = {
      uMid: { value: 0 }, uTail: { value: 0 }, uFlap: { value: Math.random() * 10 },
      uPhase: { value: Math.random() * 6.28 }, uAmp: { value: 0 }, uBend: { value: 0 },
    };
    const mesh = new THREE.Mesh(SHARED_GEOMETRY, KoiMaterialFactory.createMaterials(variant, uniforms));
    mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.noBatch = true; mesh.userData.noCollide = true;
    const bodyMidPivot = new THREE.Group(), tailPivot = new THREE.Group();
    bodyMidPivot.add(tailPivot); carp.add(mesh, bodyMidPivot);
    const phaseOffset = uniforms.uFlap.value;
    mesh.onBeforeRender = () => {
      uniforms.uMid.value = bodyMidPivot.rotation.y;
      uniforms.uTail.value = tailPivot.rotation.y;
      uniforms.uFlap.value = performance.now() * 0.001 + phaseOffset;
    };
    Object.assign(carp.userData, { bodyMidPivot, tailPivot, koiMesh: mesh, koiUniforms: uniforms, noBatch: true });
    carp.scale.setScalar(scale);
    return carp;
  }
}
