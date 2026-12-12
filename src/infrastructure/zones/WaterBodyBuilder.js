import * as THREE from "three";
import { CurvedPathBuilder } from "../CurvedPathBuilder.js";
import { TetWaterShaderFactory } from "../TetWaterShaderFactory.js";
import { WaterShoreFieldBuilder } from "../water/WaterShoreFieldBuilder.js";
import { WaterShorelineBandBuilder } from "../water/WaterShorelineBandBuilder.js";
import { WaterDepthProfile } from "../water/WaterDepthProfile.js";

export const UNDERWATER_RENDER_ORDER = -3;

/**
 * Assembles one real-depth water body: baked shoreline field, a displaced basin bed sunk below the
 * terrain, an invisible depth "punch" that hides the lawn inside the water, the translucent surface,
 * live ripples, and a wet-mud shoreline band. Anything underwater must render before the punch.
 */
export class WaterBodyBuilder {
  /** Builds the water body and registers it under scene.userData.waterBodies[tag]. */
  static build(scene, parent, {
    tag, outline, offset, surfaceY, maxDepth, rampWidth, absorb, flowDir,
    shoreMax = 8, resolution = 96, bandY = 0.042, band = { inner: 0.35, outer: 1.0 },
  }) {
    const polygon = WaterShoreFieldBuilder.buildWorldPolygon(outline, offset[0], offset[1]);
    const shoreField = WaterShoreFieldBuilder.bake(polygon, resolution, shoreMax);
    const ripples = TetWaterShaderFactory.createRippleBuffer(scene, tag);
    const shared = { shoreField, maxDepth, rampWidth, surfaceY, flowDir, ripples };
    const bedMesh = this.createBedGrid(shoreField, TetWaterShaderFactory.createBedMaterial(shared), maxDepth, surfaceY);
    const surfMesh = CurvedPathBuilder.createOrganicPatch(outline, surfaceY, TetWaterShaderFactory.createSurfaceMaterial({ ...shared, absorb }));
    const punch = CurvedPathBuilder.createOrganicPatch(outline, 0.035, new THREE.MeshBasicMaterial({ colorWrite: false }));
    surfMesh.renderOrder = 2; punch.renderOrder = UNDERWATER_RENDER_ORDER + 1; punch.userData.isWaterPunch = true;
    for (const m of [bedMesh, surfMesh, punch]) Object.assign(m.userData, { noBatch: true, noCollide: true, noCastShadow: true });
    punch.receiveShadow = false;
    parent.add(surfMesh, punch); scene.add(bedMesh);
    TetWaterShaderFactory.registerWaterMesh(scene, bedMesh, `${tag}-bed`);
    TetWaterShaderFactory.registerWaterMesh(scene, surfMesh, tag);
    TetWaterShaderFactory.registerWaterMesh(scene, punch, `${tag}-punch`);
    scene.add(WaterShorelineBandBuilder.create(polygon, { y: bandY, ...band }));
    const sampleBedY = (x, z) => {
      const { sd, inside } = WaterShoreFieldBuilder.sample(shoreField, x, z);
      return inside > 0.5 ? WaterDepthProfile.bedY(sd, maxDepth, rampWidth) : 0.045;
    };
    const body = { tag, polygon, surfaceY, shoreField, sampleBedY };
    (scene.userData.waterBodies ||= {})[tag] = body;
    return body;
  }

  /** Creates the world-space grid that the bed shader sinks into the basin, frustum-culled with exact Y bounds. */
  static createBedGrid(field, material, maxDepth = 1.5, surfaceY = 0.22) {
    const sx = field.boxSize.x, sz = field.boxSize.y;
    const isMob = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches));
    const res = isMob ? 1.1 : 0.55, cap = isMob ? 72 : 140;
    const geo = new THREE.PlaneGeometry(sx, sz, Math.min(cap, Math.ceil(sx / res)), Math.min(cap, Math.ceil(sz / res)));
    geo.rotateX(-Math.PI / 2);
    geo.boundingBox = new THREE.Box3(new THREE.Vector3(-sx / 2, -maxDepth - 0.3, -sz / 2), new THREE.Vector3(sx / 2, surfaceY + 0.25, sz / 2));
    geo.boundingSphere = geo.boundingBox.getBoundingSphere(new THREE.Sphere());
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(field.boxMin.x + sx / 2, 0, field.boxMin.y + sz / 2);
    mesh.renderOrder = UNDERWATER_RENDER_ORDER; mesh.frustumCulled = true;
    return mesh;
  }

  /** Makes meshes under root render before the punch so underwater parts stay visible beneath the surface. */
  static markUnderwater(root, includeTransparent = false) {
    root?.traverse((o) => {
      if ((!o.isMesh && !o.isInstancedMesh) || o.userData?.isWaterPunch || o.userData?.waterTag === "pond" || o.userData?.waterTag === "river" || o.userData?.waterTag === "ripple") return;
      if (includeTransparent) { o.renderOrder = Math.min(o.renderOrder, UNDERWATER_RENDER_ORDER); return; }
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      if (mats.every((m) => m && !m.transparent)) o.renderOrder = Math.min(o.renderOrder, UNDERWATER_RENDER_ORDER);
    });
  }

  /** Stretches vertical posts / plinths standing in the water down onto the real bed. */
  static extendToBed(root, body) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3(), list = [];
    root.traverse((o) => { if (o.isMesh && /Box|Cylinder/.test(o.geometry?.type || "") && Math.abs(o.rotation.x) < 0.05 && Math.abs(o.rotation.z) < 0.05) list.push(o); });
    for (const m of list) {
      box.setFromObject(m);
      const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
      if (box.min.y > 0.1 || box.max.y < 0.05 || !WaterShoreFieldBuilder.pointInPolygon(cx, cz, body.polygon)) continue;
      const bottom = body.sampleBedY(cx, cz) - 0.05, h = box.max.y - box.min.y;
      if (bottom >= box.min.y - 0.02 || h < 1e-3) continue;
      const ps = m.parent ? new THREE.Vector3().setFromMatrixScale(m.parent.matrixWorld).y : 1;
      m.scale.y *= (box.max.y - bottom) / h;
      m.position.y -= (box.min.y - bottom) / 2 / ps;
    }
  }
}
