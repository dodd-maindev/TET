import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { CayNeuOrnamentBuilder } from "./CayNeuOrnamentBuilder.js";
import { CayNeuCrownDecorBuilder } from "./CayNeuCrownDecorBuilder.js";
import { CayNeuBaseRitualFactory } from "./CayNeuBaseRitualFactory.js";

/**
 * Builds the 5.9m Vietnamese Tet Cay Neu pole in the open courtyard with arching green bamboo
 * crown, talisman hoop, 4 highlighted mat ornaments (chime, flags, banner, lantern), stakes & lime.
 */
export class Day23CayNeuFactory {
  /** Constructs the courtyard Cay Neu pole, front sedge mat, 4 clickable ornaments, stakes & lime. */
  static build(scene) {
    const root = new THREE.Group();
    root.position.set(4.2, 0.05, -9.8);
    const erected = Boolean(day23State.cayNeuErected);
    const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
    const green = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.72 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.5, roughness: 0.35 });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide });
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    const trestle = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.75, 0.45), wood);
    trestle.position.set(2.6, 0.375, 0); trestle.visible = !erected; root.add(trestle);

    const mat = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.02, 0.95), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.88 }));
    mat.position.set(1.55, 0.015, -1.35); mat.visible = !erected; root.add(mat);
    const matTrim = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.015, 1.02), new THREE.MeshStandardMaterial({ color: 0xb91c1c }));
    matTrim.position.set(1.55, 0.008, -1.35); matTrim.visible = !erected; root.add(matTrim);

    const polePivot = new THREE.Group();
    polePivot.position.set(0, erected ? 0 : 0.78, 0); polePivot.rotation.z = erected ? 0 : -Math.PI / 2;
    const culm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.082, 5.4, 10), green);
    culm.position.y = 2.7; culm.castShadow = true; polePivot.add(culm);
    const poleHit = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 5.4, 8), hitMat);
    poleHit.position.y = 2.7; polePivot.add(poleHit);
    for (let y = 0.65; y < 5.0; y += 0.75) {
      const node = new THREE.Mesh(new THREE.TorusGeometry(0.070 - y * 0.004, 0.008, 6, 10), gold);
      node.rotation.x = Math.PI / 2; node.position.y = y; polePivot.add(node);
    }

    const crown = CayNeuCrownDecorBuilder.createNaturalLeafCrown(); crown.position.y = 5.20; polePivot.add(crown);
    const crossArm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.86, 8), gold);
    crossArm.rotation.z = Math.PI / 2; crossArm.position.set(0, 4.92, 0); polePivot.add(crossArm);
    const talisman = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.015, 6), gold);
    talisman.rotation.x = Math.PI / 2; talisman.position.set(0, 5.05, -0.06); polePivot.add(talisman);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 8, 16), gold);
    hoop.rotation.x = Math.PI / 2; hoop.position.set(-0.34, 4.46, 0); polePivot.add(hoop);

    const chime = CayNeuOrnamentBuilder.createChime(); chime.position.set(-0.34, 4.20, 0); chime.visible = erected; polePivot.add(chime);
    const flags = CayNeuCrownDecorBuilder.createFiveElementFlags(); flags.position.set(-0.34, 4.88, 0); flags.visible = erected; polePivot.add(flags);
    const banner = CayNeuOrnamentBuilder.createBanner(); banner.position.set(0.34, 3.62, 0); banner.visible = erected; polePivot.add(banner);
    const lantern = CayNeuOrnamentBuilder.createLantern(); lantern.position.set(0.34, 4.82, 0); lantern.visible = erected; polePivot.add(lantern);
    root.add(polePivot);

    const hoistRope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 3.2, 6), new THREE.MeshStandardMaterial({ color: 0xeab308 }));
    hoistRope.position.set(-0.6, 1.65, -0.5); hoistRope.rotation.z = 0.55; hoistRope.visible = false; root.add(hoistRope);

    const trayOrnaments = [
      { id: "chime", target: chime, x: 0.65, build: () => CayNeuOrnamentBuilder.createChime() },
      { id: "flags", target: flags, x: 1.25, build: () => CayNeuCrownDecorBuilder.createFiveElementFlags() },
      { id: "banner", target: banner, x: 1.85, build: () => CayNeuOrnamentBuilder.createBanner() },
      { id: "lantern", target: lantern, x: 2.45, build: () => CayNeuOrnamentBuilder.createLantern() },
    ].map((o) => {
      const m = new THREE.Group(), prop = o.build();
      prop.scale.setScalar(o.id === "banner" ? 0.36 : 0.78);
      if (o.id === "banner" || o.id === "flags") prop.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.24, 18), ringMat);
      ring.rotation.x = -Math.PI / 2; ring.position.y = -0.18;
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), hitMat);
      m.add(prop, ring, hit); m.position.set(o.x, 0.24, -1.35); m.visible = false;
      root.add(m); return { ...o, pickup: m, ring, attached: erected };
    });

    const baseRitual = CayNeuBaseRitualFactory.build(root, erected);
    root.visible = Boolean(day23State.bambooDelivered || erected); scene.add(root);
    return { root, trestle, mat, matTrim, polePivot, trayOrnaments, lantern, banner, chime, flags, hoistRope, ...baseRitual };
  }
}
