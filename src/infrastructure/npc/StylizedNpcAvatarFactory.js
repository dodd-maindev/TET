import * as THREE from "three";
import { NpcHeadHairBuilder } from "./NpcHeadHairBuilder.js";
import { NpcAvatarResourceCache } from "./NpcAvatarResourceCache.js";
import { NpcMeshMerger } from "./NpcMeshMerger.js";
import { NpcPropFactory } from "./NpcPropFactory.js";
import { ContactShadowFactory } from "../ContactShadowFactory.js";

/**
 * Builds cohesive sculpted 3D Vietnamese Tet family NPCs using contoured anatomy,
 * flowing 3D hair strands, 512px painterly faces/outfits, and merged joint buffers (~12-14 draw calls).
 */
export class StylizedNpcAvatarFactory {
  /** Creates an articulated sculpted 3D NPC with merged rigid-joint buffers and single-torso shadow. */
  static create(role, propType = null) {
    const isMale = role === "dad" || role === "grandpa" || role === "boatman";
    const mats = NpcAvatarResourceCache.getMaterials(role);
    const geos = NpcAvatarResourceCache.getBodyGeometries(isMale);
    const headGeos = NpcAvatarResourceCache.getHeadGeometries(isMale);
    const merged = NpcMeshMerger.getRoleGeometries(role, mats, geos, headGeos);
    const vcMat = NpcMeshMerger.getVertexLambert(THREE.FrontSide);
    const root = new THREE.Group();

    root.add(new THREE.Mesh(merged.bodyTrimGeo, vcMat));
    const hipX = isMale ? 0.082 : 0.072;
    const leftL = this.createArticulatedLeg(0.38, geos, mats, merged.lowerLegGeo, vcMat); leftL.hip.position.set(hipX, 0.78, 0); root.add(leftL.hip);
    const rightL = this.createArticulatedLeg(0.38, geos, mats, merged.lowerLegGeo, vcMat); rightL.hip.position.set(-hipX, 0.78, 0); root.add(rightL.hip);

    const torso = new THREE.Mesh(geos.torso, mats.outfitMat);
    torso.scale.set(isMale ? 0.70 : 0.74, 1.0, isMale ? 1.04 : 0.96); torso.rotation.y = Math.PI / 2; torso.position.y = 0.76; torso.castShadow = false; root.add(torso);

    let hem = null, lapFlap = null;
    if (!isMale) {
      hem = new THREE.Mesh(geos.hem, mats.sleeveMat);
      hem.scale.set(0.84, 1.0, 0.68); hem.position.y = 0.68; root.add(hem);
      lapFlap = new THREE.Mesh(geos.lapFlap, mats.outfitMat); lapFlap.visible = false; root.add(lapFlap);
    }

    const armX = isMale ? 0.184 : 0.140;
    const leftArm = new THREE.Group(); leftArm.position.set(armX, isMale ? 1.255 : 1.24, 0); leftArm.add(new THREE.Mesh(merged.armGeo, vcMat)); root.add(leftArm);
    const rightArm = new THREE.Group(); rightArm.position.set(-armX, isMale ? 1.255 : 1.24, 0); rightArm.add(new THREE.Mesh(merged.armGeo, vcMat)); root.add(rightArm);

    const { head, facePlate, faceMaterials, faceMat, faceTextures } = NpcHeadHairBuilder.build(role, mats, undefined, merged.headGeo);
    root.add(head);
    const prop = NpcPropFactory.create(propType || (isMale ? "broom" : "tray"));
    prop.position.set(0, -0.46, 0.08); rightArm.add(prop);

    root.scale.setScalar(role === "grandpa" ? 1.02 : role === "grandma" ? 0.94 : isMale ? 1.07 : 0.99);
    root.traverse((o) => { if (o.isMesh) o.userData.isDynamicCharacterShadow = true; });
    const contactShadow = ContactShadowFactory.createCharacterShadow();
    contactShadow.scale.setScalar(0.90);
    return { root, limbs: { head, hem, lapFlap, leftArm, rightArm, leftLeg: leftL.hip, rightLeg: rightL.hip, leftKnee: leftL.knee, rightKnee: rightL.knee, prop, contactShadow, facePlate, faceMaterials, faceMat, faceTextures } };
  }

  /** Creates a 2-segment articulated leg (contoured thigh + merged knee/calf/shoe mesh). */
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
