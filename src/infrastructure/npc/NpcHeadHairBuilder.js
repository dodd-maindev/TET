import * as THREE from "three";
import { NpcFaceTextureFactory } from "./NpcFaceTextureFactory.js";

/**
 * Builds anime-proportioned NPC heads with properly layered face wraps, ears, smooth swept hair bangs,
 * traditional buns/hairpins for women, and refined thin gold spectacles for elders/men.
 */
export class NpcHeadHairBuilder {
  /** Creates a sculpted head group with expressive anime face textures and smooth hairstyle. */
  static build(role, skinMat, hairMat) {
    const isMale = role === "dad" || role === "grandpa";
    const isElder = role === "grandpa" || role === "grandma";
    const head = new THREE.Group();
    head.position.set(0, 1.48, 0);

    // Put skull & facePlate inside one scaled cranium group so facePlate ALWAYS sits cleanly outside skull
    const cranium = new THREE.Group();
    cranium.scale.set(isMale ? 0.92 : 0.88, isMale ? 1.04 : 1.01, isMale ? 0.94 : 0.90);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.130, 22, 18), skinMat);
    skull.castShadow = true; cranium.add(skull);

    const faceTextures = NpcFaceTextureFactory.createFaceTextures(isMale, isElder);
    const faceMat = new THREE.MeshStandardMaterial({ map: faceTextures.smile, roughness: 0.48 });
    const facePlate = new THREE.Mesh(new THREE.SphereGeometry(0.1325, 22, 18, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.24, Math.PI * 0.54), faceMat);
    facePlate.rotation.y = Math.PI / 2;
    cranium.add(facePlate);
    head.add(cranium);

    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 8), skinMat);
      ear.scale.set(0.5, 1.15, 0.8); ear.position.set(sx * 0.118, -0.008, -0.006); head.add(ear);
    }

    // Smooth natural parted hair crown & soft swept forehead waves (zero spiky cones!)
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.138, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.50), hairMat);
    crown.scale.set(0.95, 1.04, 0.99); crown.position.set(0, 0.016, -0.008); head.add(crown);
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.136, 18, 12, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.30, Math.PI * 0.46), hairMat);
    backHair.scale.set(0.96, 1.04, 0.99); backHair.rotation.y = Math.PI / 2; backHair.position.set(0, 0.0, -0.010); head.add(backHair);
    for (const [sx, w, ry] of [[-1, 0.068, 0.25], [1, 0.088, -0.18]]) {
      const wave = new THREE.Mesh(new THREE.SphereGeometry(w, 14, 10), hairMat);
      wave.scale.set(1.25, 0.42, 0.55); wave.position.set(sx * 0.046, 0.086, 0.092); wave.rotation.set(0.18, ry, sx * -0.22); head.add(wave);
    }

    if (!isMale) {
      const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.22, metalness: 0.15 });
      for (const sx of [-1, 1]) {
        const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.088, 6, 8), hairMat);
        lock.position.set(sx * 0.102, -0.008, 0.034); lock.rotation.z = sx * 0.18; head.add(lock);
        const earring = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), pearlMat);
        earring.position.set(sx * 0.116, -0.034, -0.004); head.add(earring);
      }
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.060, 14, 12), hairMat);
      bun.scale.set(1.06, 0.92, 0.86); bun.position.set(0, -0.005, -0.142); head.add(bun);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.15, 8), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 }));
      pin.rotation.z = 0.55; pin.position.set(0, 0.012, -0.145); head.add(pin);
    } else {
      const frameMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.72, roughness: 0.25 });
      for (const sx of [-0.038, 0.038]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0028, 8, 18), frameMat);
        rim.position.set(sx, 0.004, 0.130); head.add(rim);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.0035, 0.0035), frameMat);
      bridge.position.set(0, 0.008, 0.131); head.add(bridge);
    }
    return { head, faceMat, faceTextures };
  }
}
