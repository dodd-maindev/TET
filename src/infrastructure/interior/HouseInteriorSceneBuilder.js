import * as THREE from "three";
import { FoliagePropFactory } from "../FoliagePropFactory.js";
import { HouseInteriorRoomsBuilder } from "./HouseInteriorRoomsBuilder.js";
import { InteriorTextureFactory } from "./InteriorTextureFactory.js";
import { InteriorAtmosphereParticles } from "./InteriorAtmosphereParticles.js";

/**
 * Builds a spacious 3-bay Vietnamese Tet traditional house interior (Living, Kitchen, Bedroom).
 */
export class HouseInteriorSceneBuilder {
  /** Creates a crisp procedural Vietnamese terracotta & ceramic floor tile texture. */
  static createTileFloorTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#b45a3c"; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#8a3f28"; ctx.lineWidth = 4;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
    ctx.fillStyle = "rgba(254, 243, 199, 0.12)";
    for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) if ((x + y) % 128 === 0) ctx.fillRect(x + 4, y + 4, 56, 56);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 4);
    return tex;
  }

  /** Populates the 18m x 11m 3-bay Vietnamese Tet house interior scene. */
  static build(scene, portal) {
    scene.background = new THREE.Color(0x1a0e0a);
    scene.add(new THREE.HemisphereLight(0xffe6bd, 0x3b1f14, 1.15));
    const mainLight = new THREE.PointLight(0xffc378, 24, 16, 1.4);
    mainLight.position.set(0, 3.3, 0); scene.add(mainLight);

    const mats = {
      wall: new THREE.MeshStandardMaterial({ map: InteriorTextureFactory.createWainscotWallTexture(), roughness: 0.85 }),
      wood: new THREE.MeshStandardMaterial({ map: InteriorTextureFactory.createWoodGrainTexture("#5c2d16", "#3a1a0b"), roughness: 0.52 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.28 }),
      red: new THREE.MeshStandardMaterial({ map: InteriorTextureFactory.createWoodGrainTexture("#a31d1d", "#7a1212"), roughness: 0.58 }),
    };

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(22.4, 12.6), new THREE.MeshStandardMaterial({ map: this.createTileFloorTexture(), roughness: 0.72 }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(22.4, 12.6), mats.wood);
    ceiling.rotation.x = Math.PI / 2; ceiling.position.y = 4.0; scene.add(ceiling);

    // Outer perimeter walls (22.4m x 12.6m) with real cutout window on left wall (z: -2.15..-0.25, y: 1.26..2.74)
    const walls = [
      [22.4, 4, 0.2, 0, 2, -6.3], [22.4, 4, 0.2, 0, 2, 6.3], [0.2, 4, 12.6, 11.2, 2, 0],
      [0.2, 4, 4.15, -11.2, 2, -4.225], [0.2, 4, 6.55, -11.2, 2, 3.025],
      [0.2, 1.26, 1.9, -11.2, 0.63, -1.2], [0.2, 1.26, 1.9, -11.2, 3.37, -1.2],
      [0.18, 4, 4.4, -4.2, 2, -4.1], [0.18, 4, 4.4, -4.2, 2, 4.1], [0.18, 1.2, 3.8, -4.2, 3.4, 0],
      [0.18, 4, 4.4, 4.2, 2, -4.1], [0.18, 4, 4.4, 4.2, 2, 4.1], [0.18, 1.2, 3.8, 4.2, 3.4, 0],
    ];
    for (const [w, h, d, x, y, z] of walls) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.wall); m.position.set(x, y, z); scene.add(m);
    }

    this.buildLivingAndAltar(scene, portal, mats);
    const roomRefs = HouseInteriorRoomsBuilder.buildSideRooms(scene, mats);
    roomRefs.particles = new InteriorAtmosphereParticles(scene);
    roomRefs.mainLight = mainLight;
    return roomRefs;
  }

  /** Furnishes the central Living Room & Ancestral Altar bay (x: -4.2 to +4.2). */
  static buildLivingAndAltar(scene, portal, { wood, gold, red }) {
    const altar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.28, 0.9), wood);
    altar.position.set(0, 0.64, -4.9); scene.add(altar);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.5, 0.94), red); cloth.position.set(0, 1.04, -4.9); scene.add(cloth);
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.24, 10), gold); burner.position.set(0, 1.4, -4.85); scene.add(burner);
    // Pre-lit smoking incense sticks already standing in the ancestral censer
    const incFoot = new THREE.MeshStandardMaterial({ color: 0xdc2626 }), incBody = new THREE.MeshStandardMaterial({ color: 0x78350f }), incTip = new THREE.MeshBasicMaterial({ color: 0xff5722 });
    for (const [rx, rz] of [[-0.08, -0.09], [0.06, 0.08], [-0.04, 0.11], [0.09, -0.05]]) {
      const st = new THREE.Group(); st.position.set(0, 1.50, -4.85); st.rotation.set(rx, 0, rz);
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.07, 5), incFoot); f.position.y = 0.035; st.add(f);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.18, 5), incBody); b.position.y = 0.16; st.add(b);
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.005, 5, 5), incTip); t.position.y = 0.255; st.add(t);
      scene.add(st);
    }
    const fruitPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.08, 10), gold); fruitPlate.position.set(-0.65, 1.32, -4.85); scene.add(fruitPlate);
    for (const sx of [-0.95, 0.95]) {
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.28, 8), red); candle.position.set(sx, 1.42, -4.9); scene.add(candle);
      const couplet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.2, 0.05), red); couplet.position.set(sx * 2.1, 2.1, -5.36); scene.add(couplet);
    }

    // Living room crimson rug, wooden tea table, sofas, Tet treats, TV cabinet & blossom tree
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.2), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.9 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.015, -0.6); scene.add(rug);
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.62, 1.1), wood); table.position.set(0, 0.31, -0.6); scene.add(table);
    const jamBox = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 8), red); jamBox.position.set(-0.32, 0.66, -0.6); scene.add(jamBox);
    const melon = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({ color: 0x166534 })); melon.position.set(0.35, 0.74, -0.55); scene.add(melon);
    for (const sx of [-1.68, 1.68]) {
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, 1.85), wood); sofa.position.set(sx, 0.225, -0.6); scene.add(sofa);
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 1.75), red); cushion.position.set(sx, 0.5, -0.6); scene.add(cushion);
    }
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.58, 0.48), wood); tvStand.position.set(2.8, 0.29, -4.95); scene.add(tvStand);
    const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.78, 0.06), new THREE.MeshStandardMaterial({ color: 0x18181b, emissive: 0x7c2d12, emissiveIntensity: 0.45 }));
    tvScreen.position.set(2.8, 1.05, -5.0); scene.add(tvScreen);

    const blossom = FoliagePropFactory.createBlossomTree(portal?.treeColor || 0xf472b6, 0.76);
    blossom.position.set(-3.1, 0, -4.1); scene.add(blossom);
    const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.5, 0.14), wood); exitDoor.position.set(0, 1.25, 6.18); scene.add(exitDoor);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.65, 0.1), gold); frame.position.set(0, 1.32, 6.22); scene.add(frame);
  }
}
