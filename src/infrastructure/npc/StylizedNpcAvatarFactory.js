import * as THREE from "three";
import { NpcHeadHairBuilder } from "./NpcHeadHairBuilder.js";
import { NpcAvatarResourceCache } from "./NpcAvatarResourceCache.js";
import { NpcPropFactory } from "./NpcPropFactory.js";
import { ContactShadowFactory } from "../ContactShadowFactory.js";

/**
 * Builds cohesive anime/Ghibli-harmonized 3D Vietnamese Tet family NPCs using shared GPU materials
 * and geometries, seamless joints, tailored shoulders, layered hair, and expressive faces.
 */
export class StylizedNpcAvatarFactory {
  /** Creates a lifelike articulated 3D NPC with shared GPU assets and single-torso shadow casting. */
  static create(role, propType = null) {
    const isMale = role === "dad" || role === "grandpa" || role === "boatman";
    const mats = NpcAvatarResourceCache.getMaterials(role);
    const geos = NpcAvatarResourceCache.getBodyGeometries(isMale);
    const root = new THREE.Group();

    const pelvis = new THREE.Mesh(geos.pelvis, isMale ? mats.pantsMat : mats.sleeveMat);
    pelvis.scale.set(1.0, 0.68, 0.70); pelvis.position.y = 0.77; root.add(pelvis);
    const hipX = isMale ? 0.082 : 0.072;
    const leftL = this.createArticulatedLeg(isMale ? 0.058 : 0.049, 0.38, 0.37, geos, mats); leftL.hip.position.set(hipX, 0.78, 0); root.add(leftL.hip);
    const rightL = this.createArticulatedLeg(isMale ? 0.058 : 0.049, 0.38, 0.37, geos, mats); rightL.hip.position.set(-hipX, 0.78, 0); root.add(rightL.hip);

    const torso = new THREE.Mesh(geos.torso, mats.outfitMat);
    torso.scale.set(isMale ? 0.70 : 0.74, 1.0, isMale ? 1.04 : 0.96); torso.rotation.y = Math.PI / 2; torso.position.y = 0.76; torso.castShadow = true; root.add(torso);
    const neck = new THREE.Mesh(geos.neck, mats.skinMat);
    neck.position.y = 1.35; root.add(neck);

    let hem = null, lapFlap = null;
    if (!isMale) {
      const collar = new THREE.Mesh(geos.collar, mats.sleeveMat); collar.position.y = 1.335; root.add(collar);
      const trim = new THREE.Mesh(geos.trim, mats.goldMat); trim.rotation.x = Math.PI / 2; trim.position.y = 1.356; root.add(trim);
      hem = new THREE.Mesh(geos.hem, mats.sleeveMat);
      hem.scale.set(0.88, 1.0, 0.96); hem.rotation.y = Math.PI / 2; hem.position.y = 0.68; root.add(hem);
      lapFlap = new THREE.Mesh(geos.lapFlap, mats.outfitMat); lapFlap.visible = false; root.add(lapFlap);
      const sash = new THREE.Mesh(geos.sash, mats.goldMat);
      sash.rotation.x = Math.PI / 2; sash.scale.set(0.96, 0.74, 1.0); sash.position.y = 0.90; root.add(sash);
    } else {
      const collar = new THREE.Mesh(geos.collar, mats.collarMat); collar.position.y = 1.332; root.add(collar);
      const belt = new THREE.Mesh(geos.belt, mats.shoeMat);
      belt.rotation.x = Math.PI / 2; belt.scale.set(1.04, 0.70, 1.0); belt.position.y = 0.82; root.add(belt);
      const buckle = new THREE.Mesh(geos.buckle, mats.goldMat); buckle.position.set(0, 0.82, 0.112); root.add(buckle);
    }

    const armX = isMale ? 0.184 : 0.138, armLen = isMale ? 0.47 : 0.44;
    const leftArm = this.createArm(armLen, geos, mats); leftArm.position.set(armX, isMale ? 1.255 : 1.24, 0); root.add(leftArm);
    const rightArm = this.createArm(armLen, geos, mats); rightArm.position.set(-armX, isMale ? 1.255 : 1.24, 0); root.add(rightArm);

    const { head, facePlate, faceMaterials, faceMat, faceTextures } = NpcHeadHairBuilder.build(role, mats);
    root.add(head);
    const prop = NpcPropFactory.create(propType || (isMale ? "broom" : "tray"));
    prop.position.set(0, -0.46, 0.08); rightArm.add(prop);

    root.scale.setScalar(role === "grandpa" ? 1.02 : role === "grandma" ? 0.94 : isMale ? 1.07 : 0.99);
    root.add(ContactShadowFactory.createDisc(0.38, 0.48, 0.014));
    return { root, limbs: { head, hem, lapFlap, leftArm, rightArm, leftLeg: leftL.hip, rightLeg: rightL.hip, leftKnee: leftL.knee, rightKnee: rightL.knee, prop, facePlate, faceMaterials, faceMat, faceTextures } };
  }

  /** Creates a seamless 2-segment articulated leg using shared geometries and materials. */
  static createArticulatedLeg(r, upperLen, lowerLen, geos, mats) {
    const hip = new THREE.Group();
    const thigh = new THREE.Mesh(geos.thigh, mats.pantsMat);
    thigh.position.y = -upperLen * 0.48; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -upperLen;
    knee.add(new THREE.Mesh(geos.knee, mats.pantsMat));
    const shin = new THREE.Mesh(geos.shin, mats.pantsMat);
    shin.position.y = -lowerLen * 0.5; knee.add(shin);
    const shoe = new THREE.Mesh(geos.shoe, mats.shoeMat);
    shoe.rotation.x = Math.PI / 2; shoe.scale.set(1.05, 1.0, 0.72); shoe.position.set(0, -lowerLen, r * 0.58); knee.add(shoe);
    hip.add(knee);
    return { hip, knee };
  }

  /** Creates a tapered arm with cuff and hand using shared geometries and materials. */
  static createArm(length, geos, mats) {
    const pivot = new THREE.Group();
    pivot.add(new THREE.Mesh(geos.shoulder, mats.sleeveMat));
    const sleeve = new THREE.Mesh(geos.sleeve, mats.sleeveMat);
    sleeve.position.y = -length * 0.44; pivot.add(sleeve);
    const cuff = new THREE.Mesh(geos.cuff, mats.goldMat);
    cuff.rotation.x = Math.PI / 2; cuff.position.y = -length * 0.86; pivot.add(cuff);
    const hand = new THREE.Mesh(geos.hand, mats.skinMat);
    hand.scale.set(0.86, 1.16, 0.70); hand.position.y = -length * 0.96; pivot.add(hand);
    return pivot;
  }
}
