import * as THREE from "three";

/**
 * Builds detailed multi-part 3D Vietnamese Tet dishes (Thit kho trung, Nem ran, Canh mang, Banh chung).
 */
export class VietnameseFeastFactory {
  /** Populates the dining table at (6.6, 0.74, 1.6) with authentic 3D Vietnamese dishes and rice bowls. */
  static populateTable(scene) {
    const g = new THREE.Group();
    g.position.set(7.7, 0.74, 1.8);
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
    const blueRimMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3 });

    // 1. Center: To Canh Mang Gio Heo (steaming bamboo shoot soup bowl)
    const soupGroup = new THREE.Group();
    soupGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.11, 0.10, 16), ceramicMat));
    const soupRim = new THREE.Mesh(new THREE.TorusGeometry(0.188, 0.008, 6, 18), blueRimMat);
    soupRim.rotation.x = Math.PI / 2; soupRim.position.y = 0.05; soupGroup.add(soupRim);
    const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.01, 14), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.2 }));
    broth.position.y = 0.04; soupGroup.add(broth);
    for (const [mx, mz] of [[-0.05, 0.02], [0.06, -0.03], [0, 0.06], [-0.04, -0.05]]) {
      const shoot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.022), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
      shoot.position.set(mx, 0.048, mz); shoot.rotation.y = mx * 8; soupGroup.add(shoot);
      const onion = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 6), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
      onion.position.set(-mx * 0.9, 0.05, -mz * 0.8); soupGroup.add(onion);
    }
    g.add(soupGroup);

    // 2. Left (-0.38, -0.15): Noi Thit Kho Tau Trung Vit (claypot braised pork & halved eggs)
    const porkGroup = new THREE.Group(); porkGroup.position.set(-0.38, 0, -0.15);
    porkGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.135, 0.085, 14), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 })));
    const sauce = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 12), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.18 }));
    sauce.position.y = 0.036; porkGroup.add(sauce);
    for (const [px, pz] of [[-0.05, -0.03], [0.05, -0.02], [0, 0.05]]) {
      const meat = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.036, 0.045), new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.35 }));
      meat.position.set(px, 0.048, pz); meat.rotation.y = px * 5; porkGroup.add(meat);
    }
    for (const [ex, ez] of [[-0.04, 0.04], [0.05, 0.04]]) {
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), ceramicMat); white.scale.y = 0.55; white.position.set(ex, 0.046, ez); porkGroup.add(white);
      const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), new THREE.MeshStandardMaterial({ color: 0xea580c })); yolk.position.set(ex, 0.056, ez); porkGroup.add(yolk);
    }
    g.add(porkGroup);

    // 3. Front-Right (+0.38, -0.12): Dia Nem Ran Ha Noi + bat nuoc mam
    const nemGroup = new THREE.Group(); nemGroup.position.set(0.38, 0, -0.12);
    nemGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.12, 0.022, 14), ceramicMat));
    const lettuce = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.008, 10), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
    lettuce.position.y = 0.014; nemGroup.add(lettuce);
    const rollMat = new THREE.MeshStandardMaterial({ color: 0xc27803, roughness: 0.55 });
    for (let i = 0; i < 5; i += 1) {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.11, 8), rollMat);
      roll.rotation.set(Math.PI / 2, 0, (i - 2) * 0.22); roll.position.set((i - 2) * 0.036, 0.032 + (i % 2) * 0.012, 0);
      nemGroup.add(roll);
    }
    const dipBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.028, 10), ceramicMat);
    dipBowl.position.set(-0.18, 0.014, 0.12); nemGroup.add(dipBowl);
    const fishSauce = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.006, 8), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
    fishSauce.position.set(-0.18, 0.026, 0.12); nemGroup.add(fishSauce);
    g.add(nemGroup);

    // 4. Back-Right (+0.32, +0.25): Dia Banh Chung Boc La Buoc Lat Giang
    const banhGroup = new THREE.Group(); banhGroup.position.set(0.32, 0, 0.25);
    banhGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.02, 14), ceramicMat));
    const cake = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.052, 0.21), new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.7 }));
    cake.position.y = 0.036; banhGroup.add(cake);
    const stringMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    for (const rotY of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.056, 0.008), stringMat);
      str.position.y = 0.036; str.rotation.y = rotY; banhGroup.add(str);
    }
    g.add(banhGroup);

    // 5. Five porcelain rice bowls with fluffy white rice (each a clearable 3D group)
    const riceMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    const bowls = [];
    for (const [bx, bz] of [[-0.62, 0.0], [0.62, 0.0], [-0.45, -0.45], [0.45, -0.45], [0, 0.48]]) {
      const bg = new THREE.Group(); bg.position.set(bx, 0, bz);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.045, 0.058, 12), ceramicMat);
      bowl.position.y = 0.029; bg.add(bowl);
      const rice = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 6), riceMat);
      rice.scale.y = 0.45; rice.position.y = 0.052; bg.add(rice);
      g.add(bg); bowls.push(bg);
    }

    scene.add(g);
    return [soupGroup, porkGroup, nemGroup, banhGroup, ...bowls];
  }
}
