import * as THREE from "three";
import { NpcHeadHairBuilder } from "./NpcHeadHairBuilder.js";
import { NpcAvatarResourceCache } from "./NpcAvatarResourceCache.js";
import { NpcMeshMerger } from "./NpcMeshMerger.js";
import { NpcPropFactory } from "./NpcPropFactory.js";
import { ContactShadowFactory } from "../ContactShadowFactory.js";

/**
 * Builds cohesive anime/Ghibli-harmonized 3D Vietnamese Tet family NPCs using merged rigid-joint
 * vertex-colored meshes (~12-14 draw calls per NPC instead of 40+) while keeping full articulation.
 */
export class StylizedNpcAvatarFactory {
  /** Creates a lifelike articulated 3D NPC with merged rigid-joint buffers and single-torso shadow. */
  static create(role, propType = null) {
    const isMale = role === "dad" || role === "grandpa" || role === "boatman";
    const mats = NpcAvatarResourceCache.getMaterials(role);
    const geos = NpcAvatarResourceCache.getBodyGeometries(isMale);
    const headGeos = NpcAvatarResourceCache.getHeadGeometries();
    const merged = NpcMeshMerger.getRoleGeometries(role, mats, geos, headGeos);
    const vcMat = NpcMeshMerger.getVertexLambert(THREE.FrontSide);
    const root = new THREE.Group();

    root.add(new THREE.Mesh(merged.bodyTrimGeo, vcMat));
    const hipX = isMale ? 0.082 : 0.072;
    const leftL = this.createArticulatedLeg(0.38, geos, mats, merged.lowerLegGeo, vcMat); leftL.hip.position.set(hipX, 0.78, 0); root.add(leftL.hip);
    const rightL = this.createArticulatedLeg(0.38, geos, mats, merged.lowerLegGeo, vcMat); rightL.hip.position.set(-hipX, 0.78, 0); root.add(rightL.hip);

    const torso = new THREE.Mesh(geos.torso, mats.outfitMat);
    torso.scale.set(isMale ? 0.70 : 0.74, 1.0, isMale ? 1.04 : 0.96); torso.rotation.y = Math.PI / 2; torso.position.y = 0.76; torso.castShadow = true; root.add(torso);

    let hem = null, lapFlap = null;
    if (!isMale) {
      hem = new THREE.Mesh(geos.hem, mats.sleeveMat);
      hem.scale.set(0.88, 1.0, 0.96); hem.rotation.y = Math.PI / 2; hem.position.y = 0.68; root.add(hem);
      lapFlap = new THREE.Mesh(geos.lapFlap, mats.outfitMat); lapFlap.visible = false; root.add(lapFlap);
    }

    const armX = isMale ? 0.184 : 0.138;
    const leftArm = new THREE.Group(); leftArm.position.set(armX, isMale ? 1.255 : 1.24, 0); leftArm.add(new THREE.Mesh(merged.armGeo, vcMat)); root.add(leftArm);
    const rightArm = new THREE.Group(); rightArm.position.set(-armX, isMale ? 1.255 : 1.24, 0); rightArm.add(new THREE.Mesh(merged.armGeo, vcMat)); root.add(rightArm);

    const { head, facePlate, faceMaterials, faceMat, faceTextures } = NpcHeadHairBuilder.build(role, mats, undefined, merged.headGeo);
    root.add(head);
    const prop = NpcPropFactory.create(propType || (isMale ? "broom" : "tray"));
    prop.position.set(0, -0.46, 0.08); rightArm.add(prop);

    root.scale.setScalar(role === "grandpa" ? 1.02 : role === "grandma" ? 0.94 : isMale ? 1.07 : 0.99);
    root.add(ContactShadowFactory.createDisc(0.38, 0.48, 0.014));
    return { root, limbs: { head, hem, lapFlap, leftArm, rightArm, leftLeg: leftL.hip, rightLeg: rightL.hip, leftKnee: leftL.knee, rightKnee: rightL.knee, prop, facePlate, faceMaterials, faceMat, faceTextures } };
  }

  /** Creates a 2-segment articulated leg (thigh + merged knee/shin/shoe mesh). */
  static createArticulatedLeg(upperLen, geos, mats, lowerLegGeo, vcMat) {
    const hip = new THREE.Group();
    const thigh = new THREE.Mesh(geos.thigh, mats.pantsMat);
    thigh.position.y = -upperLen * 0.48; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -upperLen;
    knee.add(new THREE.Mesh(lowerLegGeo, vcMat));
    hip.add(knee);
    return { hip, knee };
  }
}
