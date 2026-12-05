import * as THREE from "three";

/**
 * Builds authentic Day 23 Village Photographer props: neck-strap SLR camera for Bac Pho Nhay,
 * mahogany-brass tripod bellows camera with silver flash dish, A-frame photo easel & posing carpets.
 */
export class Day23PhotographerPropsBuilder {
  /** Attaches a leather neck-strap SLR camera neatly onto the photographer NPC's chest. */
  static attachPhotographerOutfit(npc) {
    const leather = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.52 });
    const silver = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.25 });
    if (!npc.stylizedRoot) return;
    const rig = new THREE.Group(); rig.position.set(0, 1.07, 0.145);
    rig.add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.068, 0.045), leather));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.046, 12), silver);
    lens.rotation.x = Math.PI / 2; lens.position.z = 0.036; rig.add(lens);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.85, roughness: 0.12 }));
    glass.position.z = 0.061; rig.add(glass);
    for (const s of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.28, 0.012), leather);
      strap.position.set(s * 0.058, 0.13, -0.045); strap.rotation.set(-0.32, 0, -s * 0.16); rig.add(strap);
    }
    npc.stylizedRoot.add(rig);
  }

  /** Creates a grounded mahogany-and-brass tripod camera plus a wooden sample-photo easel. */
  static createTripodAndEasel() {
    const wood = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.58 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.72, roughness: 0.25 });
    const leather = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.48 });
    const silver = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.82, roughness: 0.18, side: THREE.DoubleSide });
    const flashBulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.15, roughness: 0.2 });

    const tripod = new THREE.Group();
    for (let i = 0; i < 3; i += 1) {
      const holder = new THREE.Group(); holder.rotation.y = (i / 3) * Math.PI * 2 + 0.5;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 1.40, 8), wood);
      leg.position.set(0, 0.68, 0.21); leg.rotation.x = -0.245;
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 0.08, 8), brass);
      tip.position.set(0, -0.66, 0); leg.add(tip); holder.add(leg); tripod.add(holder);
    }
    const spreader = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.008, 6, 18), brass);
    spreader.rotation.x = Math.PI / 2; spreader.position.y = 0.56; tripod.add(spreader);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.075, 12), brass); head.position.y = 1.38; tripod.add(head);
    const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), leather); camBox.position.y = 1.48; tripod.add(camBox);
    const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.035, 10), leather);
    eyepiece.rotation.x = Math.PI / 2; eyepiece.position.set(0, 1.50, -0.125); tripod.add(eyepiece);
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.042, 0.105, 14), brass);
    hood.rotation.x = Math.PI / 2; hood.position.set(0, 1.48, 0.155); tripod.add(hood);
    const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.048, 14), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.1 }));
    lensGlass.position.set(0, 1.48, 0.209); tripod.add(lensGlass);

    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.08, 6), brass); stalk.position.set(0, 1.57, 0.03); tripod.add(stalk);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.022, 0.042, 14, 1, true), silver);
    dish.rotation.x = Math.PI / 2; dish.position.set(0, 1.63, 0.045); tripod.add(dish);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 8), flashBulbMat); bulb.position.set(0, 1.63, 0.052); tripod.add(bulb);

    const easel = this.createEasel(wood);
    return { tripod, easel, flashBulbMat };
  }

  /** Builds a wooden A-frame photo showcase easel with pinned Tet sample portraits. */
  static createEasel(wood) {
    const g = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.25, 0.04), wood); back.position.set(0, 0.60, -0.22); back.rotation.x = -0.35; g.add(back);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.28, 0.04), wood); leg.position.set(s * 0.25, 0.62, 0.04); leg.rotation.set(0.16, 0, -s * 0.12); g.add(leg);
    }
    const c = document.createElement("canvas"); c.width = 256; c.height = 192;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#991b1b"; ctx.fillRect(0, 0, 256, 192);
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 6; ctx.strokeRect(8, 8, 240, 176);
    ctx.fillStyle = "#fef08a"; ctx.textAlign = "center"; ctx.font = 'bold 21px "Times New Roman", "Segoe UI", serif'; ctx.fillText("📸 ẢNH KỶ NIỆM XUÂN", 128, 38);
    ctx.fillStyle = "#fde68a"; ctx.font = '15px "Times New Roman", "Segoe UI", serif'; ctx.fillText("Cổng Làng · Chợ Tết · Ao Cá", 128, 66);
    [["#fca5a5", 24, 92], ["#fcd34d", 94, 86], ["#6ee7b7", 164, 92]].forEach(([col, x, y]) => {
      ctx.fillStyle = "#fffbeb"; ctx.fillRect(x, y, 64, 72); ctx.fillStyle = col; ctx.fillRect(x + 6, y + 6, 52, 46);
    });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.03), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
    board.position.set(0, 0.78, 0.06); board.rotation.x = -0.16; g.add(board);
    return g;
  }

  /** Creates a festive crimson-and-gold round posing carpet for photographer photo spots. */
  static createPoseCarpet() {
    const g = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.78 }));
    pad.position.y = 0.011; g.add(pad);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.67, 24), new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide }));
    rim.rotation.x = -Math.PI / 2; rim.position.y = 0.025; g.add(rim);
    return g;
  }
}
