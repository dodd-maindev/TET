import * as THREE from "three";

/**
 * Creates distant hazy sunset mountain ranges and clouds with true multi-layer parallax motion.
 */
export class HorizonBackdropFactory {
  /** Builds near/far mountain ridges and sunset clouds with a parallax update(dt, busSpeed) method. */
  static create() {
    const group = new THREE.Group();
    const nearMtnMat = new THREE.MeshStandardMaterial({ color: 0x8f6b63, roughness: 0.96, flatShading: true });
    const farMtnMat = new THREE.MeshStandardMaterial({ color: 0xa87d6f, roughness: 0.98, flatShading: true });
    const nearPeaks = [];
    const farPeaks = [];

    for (const side of [-1, 1]) {
      for (let i = 0; i < 11; i += 1) {
        const z = -165 + i * 33 + (side === 1 ? 14 : 0);
        const h1 = 18 + ((i * 7) % 15), r1 = 22 + ((i * 5) % 14);
        const peakNear = new THREE.Mesh(new THREE.ConeGeometry(r1, h1, 6), nearMtnMat);
        peakNear.scale.set(0.65, 1, 1.45);
        peakNear.position.set(side * 112, h1 * 0.42, z);
        group.add(peakNear); nearPeaks.push(peakNear);

        const h2 = 28 + ((i * 11) % 18), r2 = 30 + ((i * 9) % 16);
        const peakFar = new THREE.Mesh(new THREE.ConeGeometry(r2, h2, 7), farMtnMat);
        peakFar.scale.set(0.7, 1, 1.6);
        peakFar.position.set(side * 145, h2 * 0.44, z + 15);
        group.add(peakFar); farPeaks.push(peakFar);
      }
    }

    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffe4c4, transparent: true, opacity: 0.72, fog: false });
    const clouds = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i += 1) {
        const cloud = new THREE.Group();
        for (const [x, y, z, sx, sy, sz] of [[0, 0, 0, 8.5, 2.6, 5.2], [-5.5, -0.5, 1.5, 6, 2, 4], [5.8, -0.4, -1.2, 6.5, 2.2, 4.4]]) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), cloudMat);
          puff.scale.set(sx, sy, sz); puff.position.set(x, y, z); cloud.add(puff);
        }
        cloud.position.set(side * (92 + (i % 3) * 18), 26 + (i % 4) * 5.5, -140 + i * 40);
        group.add(cloud); clouds.push(cloud);
      }
    }

    group.visible = false;
    const scrollLayer = (list, speed, minZ, spanZ) => {
      for (const item of list) { item.position.z -= speed; if (item.position.z < minZ) item.position.z += spanZ; }
    };
    return {
      horizonGroup: group,
      updateParallax(dt, busSpeed) {
        if (!group.visible || busSpeed <= 0) return;
        scrollLayer(nearPeaks, dt * busSpeed * 0.32, -182, 363);
        scrollLayer(farPeaks, dt * busSpeed * 0.16, -182, 363);
        scrollLayer(clouds, dt * busSpeed * 0.11, -160, 320);
      },
    };
  }
}
