import * as THREE from "three";

/**
 * Builds detailed multi-part Vietnamese bedroom furniture: 2-door wardrobe, study desk with books, lamp & rug.
 */
export class BedroomFurnishingFactory {
  /** Builds a detailed bedside nightstand with carved wood drawers, 4:3 family photo & warm ceramic lamp. */
  static buildNightstandAndLamp(scene, { wood, gold }) {
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x3b1a0a, roughness: 0.55 });
    const stand = new THREE.Group(); stand.position.set(-5.55, 0, -4.28);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.50, 0.56), wood); body.position.y = 0.31; stand.add(body);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.045, 0.62), darkWood); top.position.y = 0.57; stand.add(top);
    for (const dy of [0.18, 0.40]) {
      const drw = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.17, 0.03), darkWood); drw.position.set(0, dy, 0.285); stand.add(drw);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), gold); knob.position.set(0, dy, 0.31); stand.add(knob);
    }
    for (const [lx, lz] of [[-0.32, -0.22], [0.32, -0.22], [-0.32, 0.22], [0.32, 0.22]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.05), darkWood); leg.position.set(lx, 0.04, lz); stand.add(leg);
    }
    scene.add(stand);

    // Crisp 4:3 framed family photo portrait
    const photoGroup = new THREE.Group(); photoGroup.position.set(-5.78, 0.74, -4.14); photoGroup.rotation.set(-0.14, 0.14, 0);
    photoGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.026), gold));
    const tex = new THREE.TextureLoader().load("/images/family_photo.jpg"); tex.colorSpace = THREE.SRGBColorSpace;
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.232), new THREE.MeshBasicMaterial({ map: tex }));
    pic.position.z = 0.016; photoGroup.add(pic); scene.add(photoGroup);

    // Multi-part warm ceramic bedside lamp with brass rings & glowing linen shade
    const lamp = new THREE.Group(); lamp.position.set(-5.30, 0.59, -4.36);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.03, 14), gold); foot.position.y = 0.015; lamp.add(foot);
    const vase = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.28 }));
    vase.scale.set(1, 1.35, 1); vase.position.y = 0.11; lamp.add(vase);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.09, 10), gold); neck.position.y = 0.23; lamp.add(neck);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.165, 0.20, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.95, side: THREE.DoubleSide }));
    lampShade.position.y = 0.34; lamp.add(lampShade);
    for (const [ry, rr] of [[0.24, 0.165], [0.44, 0.095]]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.007, 6, 18), gold); ring.rotation.x = Math.PI / 2; ring.position.y = ry; lamp.add(ring);
    }
    scene.add(lamp);
    return { photoGroup, lampShade };
  }

  /** Builds a 2-door wooden wardrobe, cluttered study desk (books, notebook, desk lamp), chair & rug. */
  static buildWardrobeDeskAndDecor(scene, { wood, red, gold }) {
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x3b1a0a, roughness: 0.58 });
    // 1. Hollow 2-door wooden wardrobe with hinged opening doors & inner shelf (x = -10.65, z = 1.8)
    const ward = new THREE.Group(); ward.position.set(-10.65, 0, 1.8);
    const backP = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.24, 1.84), wood); backP.position.set(-0.33, 1.16, 0); ward.add(backP);
    for (const sz of [-0.90, 0.90]) { const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.24, 0.06), wood); sideP.position.set(0, 1.16, sz); ward.add(sideP); }
    for (const sy of [0.08, 1.02, 2.26]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.05, 1.78), darkWood); sh.position.set(0, sy, 0); ward.add(sh); }
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.08, 1.94), darkWood); crown.position.y = 2.32; ward.add(crown);
    const leftDoor = new THREE.Group(); leftDoor.position.set(0.36, 1.16, -0.88);
    const lPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.12, 0.86), darkWood); lPanel.position.set(0, 0, 0.43); leftDoor.add(lPanel);
    const lHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), gold); lHandle.position.set(0.035, 0, 0.78); leftDoor.add(lHandle);
    ward.add(leftDoor);
    const rightDoor = new THREE.Group(); rightDoor.position.set(0.36, 1.16, 0.88);
    const rPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.12, 0.86), darkWood); rPanel.position.set(0, 0, -0.43); rightDoor.add(rPanel);
    const rHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), gold); rHandle.position.set(0.035, 0, -0.78); rightDoor.add(rHandle);
    ward.add(rightDoor);
    const giftBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.42), red); giftBox.position.set(0, 2.48, -0.35); ward.add(giftBox);
    scene.add(ward);

    // 2. Detailed study desk with drawers, books, open notebook, articulated desk lamp & 2-tier wall bookshelf
    const desk = new THREE.Group(); desk.position.set(-6.4, 0, 4.7);
    const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.06, 0.78), darkWood); dTop.position.y = 0.73; desk.add(dTop);
    const drawerBox = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.68), wood); drawerBox.position.set(0.56, 0.39, 0); desk.add(drawerBox);
    for (const dy of [0.22, 0.42, 0.58]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), gold); k.position.set(0.56, dy, -0.35); desk.add(k); }
    for (const [lx, lz] of [[-0.74, -0.32], [-0.74, 0.32], [0.74, -0.32], [0.74, 0.32]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.70, 0.06), darkWood); l.position.set(lx, 0.35, lz); desk.add(l); }
    [0xb91c1c, 0x1d4ed8, 0x15803d, 0xd97706, 0x7e22ce].forEach((c, i) => { const bk = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22 + (i % 2) * 0.04, 0.18), new THREE.MeshStandardMaterial({ color: c })); bk.position.set(-0.62 + i * 0.048, 0.87, 0.18); desk.add(bk); });
    const nb = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.015, 0.22), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); nb.position.set(-0.08, 0.77, -0.05); nb.rotation.y = 0.12; desk.add(nb);
    const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.11, 10), red); penCup.position.set(0.32, 0.81, 0.20); desk.add(penCup);
    // Sleek brass-and-emerald gooseneck study lamp on the open left corner (+x = 0.56) opposite the books
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.03, 16), gold); lBase.position.set(0.56, 0.775, 0.14); desk.add(lBase);
    const neckCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.56, 0.79, 0.14), new THREE.Vector3(0.60, 1.02, 0.16), new THREE.Vector3(0.54, 1.15, 0.08), new THREE.Vector3(0.45, 1.10, 0.02)]);
    desk.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 14, 0.012, 8, false), gold));
    const lShade = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.35, side: THREE.DoubleSide }));
    lShade.position.set(0.44, 1.08, 0.01); lShade.rotation.set(-0.35, 0, 0.52); desk.add(lShade);
    const lBulb = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfef3c7 })); lBulb.position.set(0.43, 1.06, 0.0); desk.add(lBulb);
    scene.add(desk);

    const shG = new THREE.Group(); shG.position.set(-6.4, 1.65, 6.08);
    for (const sy of [0, 0.36]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.045, 0.24), darkWood); p.position.y = sy; shG.add(p); }
    for (const sx of [-0.72, 0.72]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.22), darkWood); b.position.set(sx, 0.18, 0); shG.add(b); }
    [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7, 0x14b8a6, 0xf97316].forEach((c, i) => { const sb = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.21 + (i % 3) * 0.03, 0.16), new THREE.MeshStandardMaterial({ color: c })); sb.position.set(-0.56 + i * 0.072, 0.13, 0); shG.add(sb); });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.08, 10), red); pot.position.set(0.42, 0.42, 0); shG.add(pot);
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), new THREE.MeshStandardMaterial({ color: 0x16a34a })); leaf.position.set(0.42, 0.50, 0); shG.add(leaf);
    scene.add(shG);

    // Wooden study chair spaced generously from desk (z = 3.55) so standing up never traps the player
    const chair = new THREE.Group(); chair.position.set(-6.4, 0, 3.55);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.46), wood); seat.position.y = 0.45; chair.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.05), wood); back.position.set(0, 0.69, -0.21); chair.add(back);
    for (const [cx, cz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.45, 0.045), darkWood); leg.position.set(cx, 0.225, cz); chair.add(leg);
    }
    scene.add(chair);

    // Cozy bedside woven rug + red Tet wall calendar above bed
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.92 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(-6.8, 0.015, -0.7); scene.add(rug);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.025), red); cal.position.set(-7.1, 1.95, -6.16); scene.add(cal);
    const calPad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.03), new THREE.MeshStandardMaterial({ color: 0xfef9c3 })); calPad.position.set(-7.1, 1.80, -6.15); scene.add(calPad);
    return { leftDoor, rightDoor };
  }
}
