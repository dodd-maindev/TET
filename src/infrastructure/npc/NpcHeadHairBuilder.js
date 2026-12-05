import * as THREE from "three";
import { NpcFaceTextureFactory } from "./NpcFaceTextureFactory.js";
import { NpcAvatarResourceCache } from "./NpcAvatarResourceCache.js";

/**
 * Builds anime-proportioned NPC heads with cached textures, layered face wraps, ears,
 * swept hair bangs, traditional buns/hairpins for women, and thin gold spectacles for men.
 */
export class NpcHeadHairBuilder {
  /** Creates a sculpted head group reusing cached geometries and shared NPC materials. */
  static build(role, matsOrSkin, hairMatArg) {
    const mats = matsOrSkin?.skinMat ? matsOrSkin : { skinMat: matsOrSkin, hairMat: hairMatArg };
    const { skinMat, hairMat } = mats;
    const isMale = role === "dad" || role === "grandpa" || role === "boatman";
    const isElder = role === "grandpa" || role === "grandma" || role === "boatman";
    const geos = NpcAvatarResourceCache.getHeadGeometries();
    const head = new THREE.Group();
    head.position.set(0, 1.48, 0);

    const cranium = new THREE.Group();
    cranium.scale.set(isMale ? 0.92 : 0.88, isMale ? 1.04 : 1.01, isMale ? 0.94 : 0.90);
    cranium.add(new THREE.Mesh(geos.skull, skinMat));

    const faceTextures = NpcFaceTextureFactory.createFaceTextures(isMale, isElder);
    const facePlate = new THREE.Mesh(geos.facePlate, faceTextures.smileMat);
    facePlate.rotation.y = Math.PI / 2;
    cranium.add(facePlate);
    head.add(cranium);

    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(geos.ear, skinMat);
      ear.scale.set(0.5, 1.15, 0.8); ear.position.set(sx * 0.118, -0.008, -0.006); head.add(ear);
    }

    const crown = new THREE.Mesh(geos.crown, hairMat);
    crown.scale.set(0.95, 1.04, 0.99); crown.position.set(0, 0.016, -0.008); head.add(crown);
    const backHair = new THREE.Mesh(geos.backHair, hairMat);
    backHair.scale.set(0.96, 1.04, 0.99); backHair.rotation.y = Math.PI / 2; backHair.position.set(0, 0.0, -0.010); head.add(backHair);
    for (const [sx, geo, ry] of [[-1, geos.waveL, 0.25], [1, geos.waveR, -0.18]]) {
      const wave = new THREE.Mesh(geo, hairMat);
      wave.scale.set(1.25, 0.42, 0.55); wave.position.set(sx * 0.046, 0.086, 0.092); wave.rotation.set(0.18, ry, sx * -0.22); head.add(wave);
    }

    if (!isMale) {
      const pearlMat = mats.pearlMat || new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.22, metalness: 0.15 });
      const pinMat = mats.pinMat || new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 });
      for (const sx of [-1, 1]) {
        const lock = new THREE.Mesh(geos.lock, hairMat);
        lock.position.set(sx * 0.102, -0.008, 0.034); lock.rotation.z = sx * 0.18; head.add(lock);
        const earring = new THREE.Mesh(geos.earring, pearlMat);
        earring.position.set(sx * 0.116, -0.034, -0.004); head.add(earring);
      }
      const bun = new THREE.Mesh(geos.bun, hairMat);
      bun.scale.set(1.06, 0.92, 0.86); bun.position.set(0, -0.005, -0.142); head.add(bun);
      const pin = new THREE.Mesh(geos.pin, pinMat);
      pin.rotation.z = 0.55; pin.position.set(0, 0.012, -0.145); head.add(pin);
    } else if (role !== "boatman") {
      const frameMat = mats.frameMat || new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.72, roughness: 0.25 });
      for (const sx of [-0.038, 0.038]) {
        const rim = new THREE.Mesh(geos.rim, frameMat);
        rim.position.set(sx, 0.004, 0.130); head.add(rim);
      }
      const bridge = new THREE.Mesh(geos.bridge, frameMat);
      bridge.position.set(0, 0.008, 0.131); head.add(bridge);
    }
    return { head, facePlate, faceMaterials: { smile: faceTextures.smileMat, talk: faceTextures.talkMat }, faceMat: faceTextures.smileMat, faceTextures };
  }
}
