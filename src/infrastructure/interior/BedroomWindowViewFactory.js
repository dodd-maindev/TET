import * as THREE from "three";
import { FoliagePropFactory } from "../FoliagePropFactory.js";
import { VillageFloraFactory } from "../VillageFloraFactory.js";
import { WindowExteriorAtmosphereController } from "./WindowExteriorAtmosphereController.js";

/**
 * Builds an authentic 3D Day/Sunset/Night Vietnamese Tet village courtyard outside the bedroom window.
 */
export class BedroomWindowViewFactory {
  /** Populates window casing, blossom & garden trees, neighbor roof, lanterns, and living sky controller. */
  static build(scene, { wood, red }) {
    const winFrame = new THREE.Group();
    winFrame.position.set(-11.16, 2.0, -1.2); winFrame.rotation.y = Math.PI / 2;
    for (const [bw, bh, bx, by] of [[2.06, 0.09, 0, 0.74], [2.06, 0.09, 0, -0.74], [0.09, 1.56, -0.98, 0], [0.09, 1.56, 0.98, 0], [0.06, 1.44, 0, 0]]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.14), wood);
      bar.position.set(bx, by, 0); winFrame.add(bar);
    }
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.42), new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.11, roughness: 0.1 }));
    winFrame.add(pane); scene.add(winFrame);

    const ext = new THREE.Group(); ext.userData.noCollide = true;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 24), new THREE.MeshStandardMaterial({ color: 0x5c8c38, roughness: 0.94 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(-18.5, -0.05, -1.2); ext.add(ground);

    const brickWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.25, 18), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 }));
    brickWall.position.set(-14.2, 0.62, -1.2); ext.add(brickWall);

    const blossom = FoliagePropFactory.createBlossomTree(0xf472b6, 0.95);
    blossom.position.set(-13.9, 0, 0.45); ext.add(blossom);

    const gardenTree = VillageFloraFactory.createVillageTree(0.92);
    gardenTree.position.set(-16.6, 0, -2.9); ext.add(gardenTree);

    const house = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.5, 5.6), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }));
    house.position.set(-19.2, 1.25, -2.2); ext.add(house);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.5, 4), red);
    roof.rotation.y = Math.PI / 4; roof.position.set(-19.2, 3.25, -2.2); ext.add(roof);

    const warmWin = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.85), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
    warmWin.rotation.y = Math.PI / 2; warmWin.position.set(-17.48, 1.5, -2.2); ext.add(warmWin);

    const lanMat = new THREE.MeshBasicMaterial({ color: 0xff6b35 }), lanterns = [];
    for (const lz of [-3.6, -0.8]) {
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), lanMat);
      lan.position.set(-17.3, 2.35, lz); ext.add(lan); lanterns.push(lan);
    }
    ext.traverse((o) => { o.userData.noCollide = true; });
    scene.add(ext);

    return new WindowExteriorAtmosphereController(scene, { pane, ground, brickWall, warmWin, lanterns, trees: [blossom, gardenTree] });
  }
}
