import * as THREE from "three";

/**
 * Creates modern high-rise buildings and urban streetlamps for the city departure phase.
 */
export class CitySceneryFactory {
  /** Generates a glowing sunset-lit skyscraper facade window texture. */
  static createFacadeTexture(baseHex, litHex) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 256);

    for (let y = 12; y < 244; y += 16) {
      for (let x = 10; x < 118; x += 18) {
        const isLit = ((x * 7 + y * 13) % 11) > 4;
        ctx.fillStyle = isLit ? litHex : "rgba(15, 23, 42, 0.72)";
        ctx.fillRect(x, y, 12, 10);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  /** Creates a pair of cached building materials for varied modern city towers. */
  static createTowerMaterials() {
    return [
      new THREE.MeshStandardMaterial({ map: this.createFacadeTexture("#334155", "#fde68a"), roughness: 0.45 }),
      new THREE.MeshStandardMaterial({ map: this.createFacadeTexture("#475569", "#fed7aa"), roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ map: this.createFacadeTexture("#27272a", "#fef08a"), roughness: 0.5 }),
    ];
  }

  /** Builds a dense urban roadside block of high-rise towers and a city streetlamp. */
  static createCityBlock(seed, side, materials) {
    const block = new THREE.Group();
    const s = Math.abs(seed);

    // Front roadside tower
    const h1 = 14 + (s % 5) * 4.5;
    const w1 = 6.2 + (s % 3) * 1.4;
    const tower1 = new THREE.Mesh(new THREE.BoxGeometry(w1, h1, 8.2), materials[s % materials.length]);
    tower1.position.set(side === -1 ? -13.5 : 16.5, h1 * 0.5, 0);
    block.add(tower1);

    // Taller background skyscraper for deep urban skyline
    const h2 = 24 + ((s + 2) % 4) * 5.5;
    const w2 = 8.0 + (s % 2) * 2.0;
    const tower2 = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, 9.0), materials[(s + 1) % materials.length]);
    tower2.position.set(side === -1 ? -24.5 : 27.5, h2 * 0.5, side * 2.5);
    block.add(tower2);

    // Sleek modern city streetlamp on the curb
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.8 });
    const poleX = side === -1 ? -7.4 : 10.6;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 6.2, 6), poleMat);
    pole.position.set(poleX, 3.1, 0);
    block.add(pole);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.24), bulbMat);
    lamp.position.set(poleX - side * 0.35, 6.1, 0);
    block.add(lamp);

    return block;
  }

  /** Builds a glass-roofed urban bus stop shelter with bench and sign clear of the camera. */
  static createBusShelter() {
    const shelter = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const glass = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.35, roughness: 0.1 });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 5.2), metal); roof.position.set(0.4, 2.6, 0); shelter.add(roof);
    const backGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 4.8), glass); backGlass.position.set(1.3, 1.3, 0); shelter.add(backGlass);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 3.2), new THREE.MeshStandardMaterial({ color: 0x92400e })); bench.position.set(0.85, 0.52, 0); shelter.add(bench);
    const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 6), metal); signPole.position.set(-0.5, 1.5, -2.5); shelter.add(signPole);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.08), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })); signBoard.position.set(-0.5, 2.7, -2.5); shelter.add(signBoard);
    return shelter;
  }
}
