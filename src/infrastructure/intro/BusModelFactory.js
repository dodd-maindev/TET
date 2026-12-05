import * as THREE from "three";
import { BusPassengersFactory } from "./BusPassengersFactory.js";
import { BusWheelFactory } from "./BusWheelFactory.js";

/**
 * Builds a HOLLOW 3D Vietnamese intercity bus with low-slung body skirts, wheel wells, seats, and door.
 */
export class BusModelFactory {
  /** Creates the hollow bus cabin, low chassis skirts, recessed wheel wells, seats, and 4 wheels. */
  static createBus() {
    const bus = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.1, transparent: true, opacity: 0.22 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

    // Hollow floor slab (top at y = 0.88) & ceiling roof (bottom at y = 2.95)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 9.6), floorMat);
    floor.position.y = 0.81; floor.receiveShadow = true; bus.add(floor);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.24, 9.6), creamMat);
    roof.position.y = 3.07; roof.castShadow = true; bus.add(roof);

    // Thin outer side walls + low body skirts (y = 0.26..0.82) around wheel wells at z = -2.65 and z = 1.75
    const skirtSegs = [[-4.75, -3.22], [-2.08, 1.18], [2.32, 4.75]];
    for (const side of [-1, 1]) {
      const len = side === 1 ? 7.6 : 9.6, zCenter = side === 1 ? -1.0 : 0;
      const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, len), bodyMat);
      lowerWall.position.set(side * 1.32, 1.24, zCenter); bus.add(lowerWall);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, len), trimMat);
      stripe.position.set(side * 1.32, 1.56, zCenter); bus.add(stripe);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.25, len), glassMat);
      glass.position.set(side * 1.32, 2.3, zCenter); bus.add(glass);

      for (const [z0, z1] of skirtSegs) {
        const segEnd = side === 1 ? Math.min(z1, 2.85) : z1;
        if (segEnd <= z0 + 0.08) continue;
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, segEnd - z0), bodyMat);
        skirt.position.set(side * 1.32, 0.54, (z0 + segEnd) / 2); bus.add(skirt);
      }
      for (const pz of [-4.6, -2.3, 0, 2.3, 4.6]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.14), creamMat);
        post.position.set(side * 1.32, 2.3, pz); bus.add(post);
      }
    }

    // Front/rear body panels extending down to y = 0.26, boarding steps, windshield & headlights
    const frontLower = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.44, 0.12), bodyMat);
    frontLower.position.set(0, 0.98, 4.76); bus.add(frontLower);
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.54, 1.3, 0.06), glassMat);
    frontGlass.position.set(0, 2.32, 4.78); bus.add(frontGlass);
    bus.add(this.createLedRouteSign());
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.74, 0.12), bodyMat);
    backWall.position.set(0, 1.63, -4.76); bus.add(backWall);
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 1.45), darkMat);
    step1.position.set(1.16, 0.34, 3.7); bus.add(step1);
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 1.45), darkMat);
    step2.position.set(1.06, 0.60, 3.7); bus.add(step2);

    const headMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 1.8 });
    for (const sx of [-0.95, 0.95]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.08), headMat);
      lamp.position.set(sx, 0.95, 4.84); bus.add(lamp);
    }
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 1.5), glassMat);
    doorMesh.position.set(1.33, 1.9, 3.7); bus.add(doorMesh);
    const cabinLight = new THREE.PointLight(0xffcf87, 3.8, 12);
    cabinLight.position.set(0.2, 2.78, 0.4); bus.add(cabinLight);

    // Passenger seats resting cleanly ON the cabin floor (y = 0.88)
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78 });
    for (const sz of [-3.0, -1.5, 0.0, 1.5]) {
      for (const sx of [-0.82, 0.82]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.45), darkMat); leg.position.set(sx, 1.06, sz); bus.add(leg);
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.62), seatMat); cushion.position.set(sx, 1.31, sz); bus.add(cushion);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.86, 0.14), seatMat); back.position.set(sx, 1.76, sz - 0.26); bus.add(back);
      }
    }

    // 4 wheels tucked cleanly inside wheel wells (z = 1.75 & -2.65) well clear of front boarding door
    const wheels = [];
    for (const [wx, wz] of [[-1.24, 1.75], [1.24, 1.75], [-1.24, -2.65], [1.24, -2.65]]) {
      const wg = BusWheelFactory.createWheel();
      wg.position.set(wx, 0.43, wz); bus.add(wg); wheels.push(wg);
    }
    BusPassengersFactory.populate(bus);
    return { busGroup: bus, doorMesh, wheels };
  }

  /** Creates the glowing front LED route sign ("103A · BX MY DINH -> HUONG SON") above the windshield. */
  static createLedRouteSign() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 72;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0b0f14"; ctx.fillRect(0, 0, 512, 72);
    ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 508, 68);
    ctx.fillStyle = "#ff3b1f"; ctx.font = "900 42px monospace"; ctx.textBaseline = "middle"; ctx.fillText("103A", 18, 38);
    ctx.fillStyle = "#4ade80"; ctx.font = 'bold 25px "Consolas", "Segoe UI", monospace'; ctx.fillText("BX MỸ ĐÌNH ➔ HƯƠNG SƠN", 142, 38);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.32, 0.08), new THREE.MeshBasicMaterial({ map: tex }));
    board.position.set(0, 2.86, 4.82); return board;
  }
}
