import * as THREE from "three";
import { FoliagePropFactory } from "../FoliagePropFactory.js";

/**
 * Builds an authentic 3D night-time Vietnamese Tet village diorama visible outside the left bedroom window.
 */
export class BedroomWindowViewFactory {
  /** Populates the 3D exterior courtyard, blossom tree, neighbor roof, lanterns & moonlit sky outside x = -11.2. */
  static build(scene, { wood, red }) {
    // Framed open wooden window casing at x = -11.16, y = 2.0, z = -1.2 (real opening in left wall!)
    const winFrame = new THREE.Group(); winFrame.position.set(-11.16, 2.0, -1.2); winFrame.rotation.y = Math.PI / 2;
    for (const [bw, bh, bx, by] of [[2.06, 0.09, 0, 0.74], [2.06, 0.09, 0, -0.74], [0.09, 1.56, -0.98, 0], [0.09, 1.56, 0.98, 0], [0.06, 1.44, 0, 0]]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.14), wood); bar.position.set(bx, by, 0); winFrame.add(bar);
    }
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.42), new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.12, roughness: 0.1 }));
    winFrame.add(pane); scene.add(winFrame);

    // 3D Exterior Village Diorama matching the Tet Village night palette (0x131628) for true parallax
    const ext = new THREE.Group();
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), new THREE.MeshBasicMaterial({ color: 0x131628 }));
    sky.rotation.y = Math.PI / 2; sky.position.set(-22.5, 4.5, -1.2); ext.add(sky);

    // Glowing moon positioned in the right window pane + twinkling stars
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.68, 22), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
    moon.rotation.y = Math.PI / 2; moon.position.set(-22.2, 4.55, -2.55); ext.add(moon);
    for (const [sz, sy] of [[0.8, 4.9], [-0.4, 3.6], [-1.4, 5.2], [-3.8, 3.9], [1.6, 4.1]]) {
      const st = new THREE.Mesh(new THREE.CircleGeometry(0.055, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      st.rotation.y = Math.PI / 2; st.position.set(-22.1, sy, sz); ext.add(st);
    }

    // Exterior ground, low red-brick courtyard garden wall & glowing Tet peach blossom tree outside window
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(11, 22), new THREE.MeshStandardMaterial({ color: 0x2a1d17, roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(-16.8, -0.05, -1.2); ext.add(ground);
    const brickWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.25, 16), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 }));
    brickWall.position.set(-14.2, 0.62, -1.2); ext.add(brickWall);
    const blossom = FoliagePropFactory.createBlossomTree(0xf472b6, 1.05);
    blossom.position.set(-13.2, 0, 0.45); ext.add(blossom);

    // Neighbor traditional Tet house silhouette with curved red roof, warm lit window & hanging red lanterns
    const house = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.5, 5.6), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }));
    house.position.set(-19.2, 1.25, -2.2); ext.add(house);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.5, 4), red);
    roof.rotation.y = Math.PI / 4; roof.position.set(-19.2, 3.25, -2.2); ext.add(roof);
    const warmWin = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.85), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
    warmWin.rotation.y = Math.PI / 2; warmWin.position.set(-17.48, 1.5, -2.2); ext.add(warmWin);
    for (const lz of [-3.6, -0.8]) {
      const lan = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff6b35 }));
      lan.position.set(-17.3, 2.35, lz); ext.add(lan);
    }
    scene.add(ext);
  }
}
