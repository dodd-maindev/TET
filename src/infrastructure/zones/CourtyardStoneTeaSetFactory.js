import * as THREE from "three";

/**
 * Sculpts an heirloom 5-seat Vietnamese carved granite courtyard stone tea table & 5 cushioned
 * stools with lacquer tea tray, celadon teapot, 5 porcelain cups & Tet candied-fruit tray.
 */
export class CourtyardStoneTeaSetFactory {
  /** Paints speckled warm pearl-granite CanvasTexture with engraved lotus-petal ring accent. */
  static createGraniteTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#b8b0a4"; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i += 1) {
      ctx.fillStyle = i % 3 === 0 ? "#8d867a" : i % 3 === 1 ? "#cfc8bc" : "#6f695f";
      ctx.fillRect((i * 73) % 256, (i * 137) % 256, (i % 2) + 2, (i % 3) + 1);
    }
    ctx.strokeStyle = "#7c7366"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(128, 128, 96, 0, Math.PI * 2); ctx.stroke();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
  }

  /** Constructs the 5-seat sculpted granite tea set + local seat offsets around (2.75, 3.05). */
  static createFiveSeatSet() {
    const g = new THREE.Group(), cx = 2.75, cz = 3.05;
    g.position.set(cx, 0.10, cz);
    const tex = this.createGraniteTexture();
    const stone = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.05 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x7c7468, roughness: 0.65 });
    const lacquer = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.35 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.55, roughness: 0.3 });
    const celadon = new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.25 });
    const porc = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 });
    const addM = (parent, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };

    const pedPts = [new THREE.Vector2(0.46, 0), new THREE.Vector2(0.42, 0.07), new THREE.Vector2(0.24, 0.24), new THREE.Vector2(0.22, 0.42), new THREE.Vector2(0.36, 0.54), new THREE.Vector2(0.44, 0.60)];
    addM(g, new THREE.LatheGeometry(pedPts, 20), stone, 0, 0, 0);
    addM(g, new THREE.CylinderGeometry(0.90, 0.86, 0.075, 28), stone, 0, 0.62, 0);
    addM(g, new THREE.CylinderGeometry(0.84, 0.88, 0.03, 28), trim, 0, 0.67, 0);
    addM(g, new THREE.TorusGeometry(0.86, 0.014, 8, 32), gold, 0, 0.65, 0).rotation.x = Math.PI / 2;

    addM(g, new THREE.CylinderGeometry(0.36, 0.32, 0.024, 20), lacquer, -0.08, 0.695, -0.04);
    addM(g, new THREE.TorusGeometry(0.35, 0.010, 6, 22), gold, -0.08, 0.708, -0.04).rotation.x = Math.PI / 2;
    addM(g, new THREE.SphereGeometry(0.085, 12, 10), celadon, -0.10, 0.77, -0.06);
    addM(g, new THREE.CylinderGeometry(0.04, 0.055, 0.03, 10), celadon, -0.10, 0.845, -0.06);
    addM(g, new THREE.CylinderGeometry(0.012, 0.022, 0.08, 6), celadon, -0.02, 0.78, -0.06).rotation.z = -0.9;
    addM(g, new THREE.CylinderGeometry(0.016, 0.016, 0.022, 10), porc, -0.18, 0.745, -0.22);
    addM(g, new THREE.SphereGeometry(0.012, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 }), -0.18, 0.768, -0.22);

    addM(g, new THREE.CylinderGeometry(0.18, 0.16, 0.045, 6), lacquer, 0.34, 0.71, 0.24);
    [0xf97316, 0xfacc15, 0x22c55e, 0xef4444, 0xf472b6].forEach((col, i) => {
      const a = (i / 5) * Math.PI * 2; addM(g, new THREE.SphereGeometry(0.032, 8, 6), new THREE.MeshStandardMaterial({ color: col }), 0.34 + Math.cos(a) * 0.08, 0.74, 0.24 + Math.sin(a) * 0.08);
    });

    const stlPts = [new THREE.Vector2(0.24, 0), new THREE.Vector2(0.20, 0.06), new THREE.Vector2(0.13, 0.20), new THREE.Vector2(0.15, 0.32), new THREE.Vector2(0.25, 0.38)];
    const localSeats = Array.from({ length: 5 }, (_, i) => {
      const ang = -Math.PI * 0.1 + (i / 5) * Math.PI * 2, r = 1.48;
      const sx = Math.cos(ang) * r, sz = Math.sin(ang) * r;
      const sg = new THREE.Group(); sg.position.set(sx, 0, sz); g.add(sg);
      addM(sg, new THREE.LatheGeometry(stlPts, 16), stone, 0, 0, 0);
      addM(sg, new THREE.CylinderGeometry(0.27, 0.25, 0.055, 18), trim, 0, 0.41, 0);
      addM(sg, new THREE.CylinderGeometry(0.23, 0.23, 0.028, 16), lacquer, 0, 0.45, 0);
      const ca = (i / 5) * Math.PI * 2;
      addM(g, new THREE.CylinderGeometry(0.028, 0.020, 0.034, 10), porc, -0.08 + Math.cos(ca) * 0.20, 0.725, -0.04 + Math.sin(ca) * 0.20);
      return { lx: cx + sx, lz: cz + sz, localYaw: Math.atan2(-sx, -sz) };
    });
    return { group: g, localCenter: [cx, cz], localSeats };
  }

  /** Attaches the 5-seat stone tea set to courtyardGroup & publishes world coords on scene. */
  static attachToCourtyard(courtyardGroup, scene) {
    const teaSet = this.createFiveSeatSet();
    courtyardGroup.add(teaSet.group); courtyardGroup.updateMatrixWorld(true);
    const cW = new THREE.Vector3(teaSet.localCenter[0], 0.1, teaSet.localCenter[1]).applyMatrix4(courtyardGroup.matrixWorld);
    scene.userData.courtyardStoneTeaSet = {
      center: [cW.x, cW.y, cW.z],
      seats: teaSet.localSeats.map((s) => {
        const w = new THREE.Vector3(s.lx, 0.1, s.lz).applyMatrix4(courtyardGroup.matrixWorld);
        return { x: Number(w.x.toFixed(2)), y: 0.1, z: Number(w.z.toFixed(2)), yaw: s.localYaw + courtyardGroup.rotation.y, label: "Ngồi đôn đá uống trà ngoài sân" };
      }),
    };
  }
}
