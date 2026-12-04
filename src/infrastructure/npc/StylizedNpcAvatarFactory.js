import * as THREE from "three";
import { NpcHeadHairBuilder } from "./NpcHeadHairBuilder.js";
import { NpcOutfitTextureFactory } from "./NpcOutfitTextureFactory.js";
import { NpcPropFactory } from "./NpcPropFactory.js";

/**
 * Builds cohesive anime/Ghibli-harmonized 3D Vietnamese Tet family NPCs with painted brocade fabric,
 * seamless pelvis & knee joints, tailored shoulders, layered hair, and expressive faces.
 */
export class StylizedNpcAvatarFactory {
  /** Creates a lifelike articulated 3D NPC with painted Tet outfit, seamless joints, head, and prop. */
  static create(role, propType = null) {
    const isMale = role === "dad" || role === "grandpa";
    const isElder = role === "grandpa" || role === "grandma";
    const root = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: isMale ? 0xf2c9ac : 0xfae0cc, roughness: 0.50 });
    const hairMat = new THREE.MeshStandardMaterial({ color: isElder ? 0xd6d3d1 : isMale ? 0x262120 : 0x1e1614, roughness: 0.62 });
    const outfitTex = NpcOutfitTextureFactory.getTexture(role);
    const outfitMat = new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.56, side: THREE.DoubleSide });
    const sleeveHex = role === "grandpa" ? 0x9c4e24 : role === "grandma" ? 0x7e339e : isMale ? 0x3b5275 : 0xc4213e;
    const sleeveMat = new THREE.MeshStandardMaterial({ color: sleeveHex, roughness: 0.56, side: THREE.DoubleSide });
    const pantsMat = new THREE.MeshStandardMaterial({ color: isMale ? 0x364152 : 0xf6f0e6, roughness: 0.62 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: isMale ? 0x3f2e26 : 0x5c2020, roughness: 0.44 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c563, metalness: 0.55, roughness: 0.30 });

    // 1. Distinct Male vs Female lower-body frame (slimmer hips & flowing silk legs for women)
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(isMale ? 0.142 : 0.138, 16, 12), isMale ? pantsMat : sleeveMat);
    pelvis.scale.set(1.0, 0.68, 0.70); pelvis.position.y = 0.77; root.add(pelvis);
    const legR = isMale ? 0.058 : 0.049, hipX = isMale ? 0.082 : 0.072;
    const leftL = this.createArticulatedLeg(legR, 0.38, 0.37, pantsMat, shoeMat); leftL.hip.position.set(hipX, 0.78, 0); root.add(leftL.hip);
    const rightL = this.createArticulatedLeg(legR, 0.38, 0.37, pantsMat, shoeMat); rightL.hip.position.set(-hipX, 0.78, 0); root.add(rightL.hip);

    // 2. Two distinct anatomical torso frames: Broad tailored Male frame vs Hourglass Female Ao Dai frame
    const torsoPts = isMale
      ? [[0.01, 0], [0.155, 0.02], [0.160, 0.12], [0.155, 0.24], [0.185, 0.40], [0.190, 0.50], [0.130, 0.55], [0.056, 0.57]]
      : [[0.01, 0], [0.156, 0.02], [0.132, 0.11], [0.102, 0.22], [0.146, 0.36], [0.134, 0.47], [0.092, 0.54], [0.046, 0.57]];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts.map(([x, y]) => new THREE.Vector2(x, y)), 24), outfitMat);
    torso.scale.set(isMale ? 0.70 : 0.74, 1.0, isMale ? 1.04 : 0.96); torso.rotation.y = Math.PI / 2; torso.position.y = 0.76; torso.castShadow = true; root.add(torso);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(isMale ? 0.042 : 0.035, isMale ? 0.050 : 0.042, 0.115, 14), skinMat);
    neck.position.y = 1.35; root.add(neck);

    let hem = null, lapFlap = null;
    if (!isMale) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.052, 0.045, 16, 1, true), sleeveMat);
      collar.position.y = 1.335; root.add(collar);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.0045, 8, 18), goldMat);
      trim.rotation.x = Math.PI / 2; trim.position.y = 1.356; root.add(trim);
      const hemPts = [[0.212, -0.22], [0.176, -0.02], [0.144, 0.12], [0.112, 0.20]].map(([x, y]) => new THREE.Vector2(x, y));
      hem = new THREE.Mesh(new THREE.LatheGeometry(hemPts, 24), sleeveMat);
      hem.scale.set(0.88, 1.0, 0.96); hem.rotation.y = Math.PI / 2; hem.position.y = 0.68; root.add(hem);
      lapFlap = this.createSeatedLapFlap(outfitMat);
      lapFlap.visible = false; root.add(lapFlap);
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.011, 8, 22), goldMat);
      sash.rotation.x = Math.PI / 2; sash.scale.set(0.96, 0.74, 1.0); sash.position.y = 0.90; root.add(sash);
    } else {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.062, 0.040, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 }));
      collar.position.y = 1.332; root.add(collar);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(0.156, 0.011, 8, 22), shoeMat);
      belt.rotation.x = Math.PI / 2; belt.scale.set(1.04, 0.70, 1.0); belt.position.y = 0.82; root.add(belt);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.015), goldMat);
      buckle.position.set(0, 0.82, 0.112); root.add(buckle);
    }

    // 3. Gender-distinct arm proportions (broad male sleeves vs slender female Ao Dai sleeves)
    const armX = isMale ? 0.184 : 0.138, armR = isMale ? 0.041 : 0.033;
    const leftArm = this.createArm(armR, isMale ? 0.47 : 0.44, sleeveMat, skinMat, goldMat); leftArm.position.set(armX, isMale ? 1.255 : 1.24, 0); root.add(leftArm);
    const rightArm = this.createArm(armR, isMale ? 0.47 : 0.44, sleeveMat, skinMat, goldMat); rightArm.position.set(-armX, isMale ? 1.255 : 1.24, 0); root.add(rightArm);

    const { head, faceMat, faceTextures } = NpcHeadHairBuilder.build(role, skinMat, hairMat);
    root.add(head);

    const prop = NpcPropFactory.create(propType || (isMale ? "broom" : "tray"));
    prop.position.set(0, -0.46, 0.08); rightArm.add(prop);

    root.scale.setScalar(role === "grandpa" ? 1.02 : role === "grandma" ? 0.94 : isMale ? 1.07 : 0.99);
    return { root, limbs: { head, hem, lapFlap, leftArm, rightArm, leftLeg: leftL.hip, rightLeg: rightL.hip, leftKnee: leftL.knee, rightKnee: rightL.knee, prop, faceMat, faceTextures } };
  }

  /** Creates a seamless 2-segment articulated leg with rounded knee cap and loafer shoe. */
  static createArticulatedLeg(r, upperLen, lowerLen, pantsMat, shoeMat) {
    const hip = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 0.92, upperLen + 0.04, 14), pantsMat);
    thigh.position.y = -upperLen * 0.48; thigh.castShadow = true; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -upperLen;
    knee.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.94, 12, 10), pantsMat));
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.78, lowerLen, 14), pantsMat);
    shin.position.y = -lowerLen * 0.5; shin.castShadow = true; knee.add(shin);
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.65, r * 1.30, 6, 10), shoeMat);
    shoe.rotation.x = Math.PI / 2; shoe.scale.set(1.05, 1.0, 0.72); shoe.position.set(0, -lowerLen, r * 0.58); knee.add(shoe);
    hip.add(knee);
    return { hip, knee };
  }

  /** Creates a smoothly integrated tapered arm with subtle cuff and sculpted hand. */
  static createArm(radius, length, sleeveMat, skinMat, cuffMat) {
    const pivot = new THREE.Group();
    pivot.add(new THREE.Mesh(new THREE.SphereGeometry(radius * 1.02, 12, 10), sleeveMat));
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.00, radius * 0.78, length * 0.86, 12), sleeveMat);
    sleeve.position.y = -length * 0.44; sleeve.castShadow = true; pivot.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.80, 0.0038, 6, 14), cuffMat);
    cuff.rotation.x = Math.PI / 2; cuff.position.y = -length * 0.86; pivot.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.84, 10, 10), skinMat);
    hand.scale.set(0.86, 1.16, 0.70); hand.position.y = -length * 0.96; pivot.add(hand);
    return pivot;
  }

  /** Builds a smooth, gently arched silk Ao Dai front flap draping completely over seated thighs & knees. */
  static createSeatedLapFlap(mat) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.880, 0.055), new THREE.Vector3(0, 0.862, 0.185),
      new THREE.Vector3(0, 0.856, 0.335), new THREE.Vector3(0, 0.838, 0.428),
      new THREE.Vector3(0, 0.768, 0.452), new THREE.Vector3(0, 0.635, 0.456),
    ]);
    const rows = 18, cols = 12, pos = [], uvs = [], idx = [];
    for (let r = 0; r <= rows; r++) {
      const v = r / rows, pt = curve.getPoint(v), halfW = 0.152 + v * 0.022;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols, s = (u - 0.5) * 2;
        const x = s * halfW, edge = Math.pow(Math.abs(s), 4.0);
        const sideWrap = edge * (v < 0.65 ? 0.095 : 0.040);
        pos.push(x, pt.y - sideWrap, pt.z - edge * 0.012);
        uvs.push(0.22 + u * 0.28, 1 - v * 0.55);
      }
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c, b = a + 1, d = a + cols + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }
}
