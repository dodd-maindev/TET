import * as THREE from "three";
import { NpcFaceTextureFactory } from "./NpcFaceTextureFactory.js";
import { NpcPropFactory } from "./NpcPropFactory.js";

/**
 * Builds smooth, tailored stylized 3D avatars for Vietnamese Tet parents with talking face maps.
 */
export class StylizedNpcAvatarFactory {
  /** Creates a proportional articulated 3D NPC with sculpted limbs, hair, glasses, and chosen prop. */
  static create(role, propType = null) {
    const isMale = role === "dad" || role === "grandpa";
    const isElder = role === "grandpa" || role === "grandma";
    const root = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: isMale ? 0xefc2a3 : 0xf7d4bc, roughness: 0.6 });
    const hairMat = new THREE.MeshStandardMaterial({ color: isElder ? 0xd4d4d8 : isMale ? 0x2a2930 : 0x211816, roughness: 0.72 });
    const outfitHex = role === "grandpa" ? 0x78350f : role === "grandma" ? 0x6b21a8 : isMale ? 0x334155 : 0x9f1239;
    const outfitMat = new THREE.MeshStandardMaterial({ color: outfitHex, roughness: 0.68 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: isMale ? 0x1e293b : 0x27201e, roughness: 0.78 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.55 });

    // Smooth capsule legs
    const leftLeg = this.createLimb(0.068, 0.68, pantsMat, shoeMat); leftLeg.position.set(0.10, 0.78, 0); root.add(leftLeg);
    const rightLeg = this.createLimb(0.068, 0.68, pantsMat, shoeMat); rightLeg.position.set(-0.10, 0.78, 0); root.add(rightLeg);

    // Tailored torso + tunic/ao dai hem for women or cardigan for men
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(isMale ? 0.19 : 0.15, isMale ? 0.16 : 0.17, 0.54, 14), outfitMat);
    torso.position.y = 1.05; torso.castShadow = true; root.add(torso);
    if (!isMale) {
      const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.28, 14), outfitMat);
      hem.position.y = 0.69; root.add(hem);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 14), new THREE.MeshStandardMaterial({ color: isMale ? 0xf8fafc : 0xfbbf24 }));
    collar.rotation.x = Math.PI / 2; collar.position.y = 1.32; root.add(collar);

    // Smooth capsule arms
    const leftArm = this.createLimb(0.048, 0.48, outfitMat, skinMat); leftArm.position.set(isMale ? 0.22 : 0.18, 1.28, 0); root.add(leftArm);
    const rightArm = this.createLimb(0.048, 0.48, outfitMat, skinMat); rightArm.position.set(isMale ? -0.22 : -0.18, 1.28, 0); root.add(rightArm);

    // Sculpted head with painted expressive talking face plane + layered hair
    const head = new THREE.Group(); head.position.set(0, 1.49, 0);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 16), skinMat); skull.castShadow = true; head.add(skull);
    const faceTextures = NpcFaceTextureFactory.createFaceTextures(isMale);
    const faceMat = new THREE.MeshStandardMaterial({ map: faceTextures.smile, roughness: 0.58 });
    const facePlate = new THREE.Mesh(new THREE.SphereGeometry(0.157, 16, 16, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.22, Math.PI * 0.58), faceMat);
    facePlate.rotation.y = Math.PI / 2; head.add(facePlate);

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.166, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hairCap.position.set(0, 0.02, -0.015); head.add(hairCap);
    if (!isMale) {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), hairMat); bun.position.set(0, 0.01, -0.175); head.add(bun);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6 }));
      pin.rotation.z = 0.6; pin.position.set(0, 0.03, -0.175); head.add(pin);
    } else {
      const frameMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7, roughness: 0.3 });
      for (const sx of [-0.048, 0.048]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.004, 6, 14), frameMat);
        rim.position.set(sx, 0.01, 0.158); head.add(rim);
      }
    }
    root.add(head);

    const prop = NpcPropFactory.create(propType || (isMale ? "broom" : "tray"));
    prop.position.set(0, -0.46, 0.08);
    rightArm.add(prop);

    root.scale.setScalar(role === "grandpa" ? 1.02 : role === "grandma" ? 0.94 : isMale ? 1.07 : 0.99);
    return { root, limbs: { head, leftArm, rightArm, leftLeg, rightLeg, prop, faceMat, faceTextures } };
  }

  /** Creates a smooth rounded capsule limb with hand/shoe cap. */
  static createLimb(radius, length, upperMat, tipMat) {
    const pivot = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length - radius * 2, 6, 10), upperMat);
    shaft.position.y = -length * 0.5; shaft.castShadow = true; pivot.add(shaft);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.08, 8, 8), tipMat);
    tip.position.y = -length; pivot.add(tip);
    return pivot;
  }
}
