import * as THREE from "three";
import { CarpFishFactory } from "../CarpFishFactory.js";
import { TaoQuanCrownBuilder } from "./TaoQuanCrownBuilder.js";
import { FlowerBetelBuilder } from "./FlowerBetelBuilder.js";
import { Day23KitchenFoodProps } from "./Day23KitchenFoodProps.js";
import { Day23AltarDishesFactory } from "./Day23AltarDishesFactory.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { ALTAR_COORDS } from "../interior/AncestralAltarBuilder.js";

/**
 * Builds the 0.45m lacquer Kitchen Gods tray with 9 offerings, restores saved layouts onto
 * Ban Tho Gia Tien, spawns incense in the main censer, and builds the handheld carp basin.
 */
export class Day23AltarTrayBuilder {
  /** Constructs the tray and 9 offerings on the table, or restored atop An Gian Tho right wing. */
  static build(gold, red) {
    const group = new THREE.Group();
    if (day23State.kitchenAltarDone) { group.position.set(...ALTAR_COORDS.TRAY_POS); group.scale.setScalar(ALTAR_COORDS.TRAY_SCALE); }
    else group.position.set(7.70, 0.74, 1.80);
    group.visible = Boolean(day23State.stoveCleaned || day23State.kitchenAltarDone);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.43, 0.028, 36), gold); rim.position.y = 0.014; group.add(rim);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.425, 0.425, 0.032, 36), red); tray.position.y = 0.018; group.add(tray);

    const { xoiDome } = Day23KitchenFoodProps.buildBreakfastSet(gold, false); xoiDome.scale.setScalar(0.58);
    const xoiWrap = new THREE.Group(); xoiWrap.add(new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.014, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })), xoiDome);
    const flw = FlowerBetelBuilder.createMarigoldBetelDish("lush"); flw.scale.setScalar(0.54);
    const crw = TaoQuanCrownBuilder.createCrownSetTray([true, false, true], gold); crw.scale.setScalar(0.25);
    const cBasin = this.createCarpBasin(gold), fishList = cBasin.userData.fishList;
    const saved = new Map((day23State.altarLayout || []).map((e) => [e.id, e]));

    const defs = [
      ["chicken", "feast", 5, 0.115, Day23AltarDishesFactory.buildBoiledChicken(red), [-0.68, 0.01, -0.34]],
      ["xoi", "feast", 4, 0.105, xoiWrap, [-0.74, 0.01, 0.00]],
      ["soup", "feast", 3, 0.095, Day23AltarDishesFactory.buildSoupBowl(), [-0.68, 0.01, 0.34]],
      ["savory", "feast", 3, 0.112, Day23AltarDishesFactory.buildNemGioPlate(), [-0.36, 0.01, 0.50]],
      ["riceSalt", "feast", 2, 0.088, Day23AltarDishesFactory.buildRiceSaltDish(), [0.00, 0.01, 0.52]],
      ["noodles", "feast", 2, 0.095, Day23AltarDishesFactory.buildNoodlesBowl(), [0.36, 0.01, 0.50]],
      ["carp", "core", 0, 0.095, cBasin, [0.66, 0.01, -0.34]],
      ["crowns", "core", 0, 0.125, crw, [0.74, 0.01, 0.00]],
      ["flower", "core", 0, 0.100, flw, [0.66, 0.01, 0.34]],
    ];
    const items = defs.map(([id, category, points, footprintR, mesh, home]) => {
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(footprintR + 0.02, footprintR + 0.02, 0.15, 10), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = 0.07; mesh.add(hit); mesh.traverse((o) => { o.userData.itemId = id; });
      const rec = saved.get(id), prePlaced = day23State.kitchenAltarDone && Boolean(rec);
      mesh.position.set(...(prePlaced ? [rec.x, 0.034, rec.z] : home));
      if (day23State.kitchenAltarDone && (!rec || (id === "carp" && (day23State.carpPickedFromAltar || day23State.carpReleased)))) mesh.visible = false;
      group.add(mesh);
      return { id, category, points, footprintR, mesh, homePos: new THREE.Vector3(...home), placed: prePlaced };
    });
    return { group, items, fishList, trayCenter: new THREE.Vector3(7.70, 0.774, 1.80), innerRadius: 0.425, outerRadius: 0.50 };
  }
  /** Builds a water-filled brass carp basin with 3 swimming orange carp (shared by altar & handheld carry). */
  static createCarpBasin(gold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.28 })) {
    const g = new THREE.Group();
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.056, 18), gold); cup.position.y = 0.028;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.005, 8, 22), gold); rim.rotation.x = Math.PI / 2; rim.position.y = 0.056;
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.09, 18), new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72, roughness: 0.15 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.048; g.add(cup, rim, water);
    const fishList = [0, 1, 2].map((i) => { const f = CarpFishFactory.createCarp("orange", 0.092); f.position.set((i - 1) * 0.032, 0.054, (i % 2) * 0.016); g.add(f); return f; });
    g.userData.fishList = fishList; return g;
  }
  /** Plants 3 glowing incense sticks into the living-room Ban Tho Gia Tien Bat Huong. */
  static spawnIncense(scene) {
    const g = new THREE.Group(); g.position.set(...ALTAR_COORDS.INCENSE_TOP);
    const body = new THREE.MeshStandardMaterial({ color: 0x78350f }), tip = new THREE.MeshBasicMaterial({ color: 0xff5722 });
    for (const ox of [-0.018, 0, 0.018]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.22, 5), body); s.position.set(ox, 0.11, 0); g.add(s); const t = new THREE.Mesh(new THREE.SphereGeometry(0.005, 5, 5), tip); t.position.set(ox, 0.22, 0); g.add(t); }
    scene.add(g); return g;
  }
  /** Shows or removes the golden confirm button once enough offerings sit on the tray. */
  static syncConfirmButton(show, onConfirm) {
    let btn = document.getElementById("altar-confirm-btn");
    if (show && !btn) {
      btn = document.createElement("button"); btn.id = "altar-confirm-btn"; btn.textContent = "🙏 Hoàn tất & Bê mâm lên Ban Thờ";
      Object.assign(btn.style, { position: "fixed", bottom: "94px", left: "50%", transform: "translateX(-50%)", zIndex: "92", padding: "10px 22px", borderRadius: "999px", border: "2px solid #facc15", background: "linear-gradient(135deg,#b91c1c,#991b1b)", color: "#fef08a", fontWeight: "700", cursor: "pointer", boxShadow: "0 8px 24px rgba(0,0,0,0.4)" });
      btn.addEventListener("click", onConfirm); document.body.appendChild(btn);
    } else if (!show && btn) btn.remove();
  }
  /** Animates reach-forward gestures, carrying, lifting onto Ban Tho, or 3 respectful bows. */
  static animateVrm(vrm, mode, param, elapsed) {
    const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    if (mode === "place" && param >= 0) {
      const w = Math.sin(Math.min(1, param / 0.45) * Math.PI);
      b("spine", 0.14 * w, 0, 0); b("leftUpperArm", 0.2, -0.75 * w, -1.1); b("rightUpperArm", 0.2, 0.75 * w, 1.1);
    } else if (mode === "carry") {
      b("spine", 0.04, 0, 0); b("leftUpperArm", 0.22, -0.85, -1.05); b("rightUpperArm", 0.22, 0.85, 1.05); b("leftLowerArm", 0, -0.75, 0); b("rightLowerArm", 0, 0.75, 0);
    } else if (mode === "set_tray") {
      const arc = Math.sin(Math.min(1, Math.max(0, param)) * Math.PI);
      b("spine", 0.04 + 0.16 * arc, 0, 0);
      b("leftUpperArm", 0.22 - 0.18 * arc, -0.85 - 0.48 * arc, -1.05 + 0.56 * arc);
      b("rightUpperArm", 0.22 - 0.18 * arc, 0.85 + 0.48 * arc, 1.05 - 0.56 * arc);
      b("leftLowerArm", 0, -0.75 + 0.48 * arc, 0); b("rightLowerArm", 0, 0.75 - 0.48 * arc, 0);
    } else if (mode === "bow") {
      const bow = 0.5 - 0.5 * Math.cos((Math.min(elapsed, 4.2) / 4.2) * Math.PI * 6);
      b("spine", 0.22 * bow, 0, 0); b("chest", 0.14 * bow, 0, 0); b("head", 0.20 * bow, 0, 0);
      b("leftUpperArm", 0.2, -1.05, -0.75); b("rightUpperArm", 0.2, 1.05, 0.75); b("leftLowerArm", 0, -1.3, 0); b("rightLowerArm", 0, 1.3, 0);
    }
  }
}
