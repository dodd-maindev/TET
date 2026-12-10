import * as THREE from "three";
import { NpcFaceTextureFactory } from "./NpcFaceTextureFactory.js";
import { NpcAvatarResourceCache } from "./NpcAvatarResourceCache.js";
import { NpcMeshMerger } from "./NpcMeshMerger.js";

/**
 * Builds anime-proportioned NPC heads using a single merged static head/hair/accessory mesh
 * paired with a swappable smile/talk facePlate mesh (2 draw calls total per head).
 */
export class NpcHeadHairBuilder {
  /** Creates a sculpted head group reusing cached merged static head geometry and face textures. */
  static build(role, matsOrSkin, hairMatArg, premergedHeadGeo = null) {
    const mats = matsOrSkin?.skinMat ? matsOrSkin : { skinMat: matsOrSkin, hairMat: hairMatArg };
    const isMale = role === "dad" || role === "grandpa" || role === "boatman";
    const isElder = role === "grandpa" || role === "grandma" || role === "boatman";
    const headGeos = NpcAvatarResourceCache.getHeadGeometries();
    const headGeo = premergedHeadGeo || NpcMeshMerger.getRoleGeometries(role, { ...NpcAvatarResourceCache.getMaterials(role), ...mats }, NpcAvatarResourceCache.getBodyGeometries(isMale), headGeos).headGeo;

    const head = new THREE.Group();
    head.position.set(0, 1.48, 0);
    head.add(new THREE.Mesh(headGeo, NpcMeshMerger.getVertexLambert(THREE.FrontSide)));

    const faceTextures = NpcFaceTextureFactory.createFaceTextures(isMale, isElder);
    const facePlate = new THREE.Mesh(headGeos.facePlate, faceTextures.smileMat);
    facePlate.rotation.y = Math.PI / 2;
    facePlate.scale.set(isMale ? 0.92 : 0.88, isMale ? 1.04 : 1.01, isMale ? 0.94 : 0.90);
    head.add(facePlate);

    return { head, facePlate, faceMaterials: { smile: faceTextures.smileMat, talk: faceTextures.talkMat }, faceMat: faceTextures.smileMat, faceTextures };
  }
}
