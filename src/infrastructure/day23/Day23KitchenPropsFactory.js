import * as THREE from "three";
import { FlowerBetelBuilder } from "./FlowerBetelBuilder.js";
import { Day23KitchenFoodProps } from "./Day23KitchenFoodProps.js";
import { Day23AltarTrayBuilder } from "./Day23AltarTrayBuilder.js";
import { Day23NightstandPhotoHelper } from "./Day23NightstandPhotoHelper.js";
import { day23State } from "../../domain/day23/Day23StateService.js";

/**
 * Builds Day 23 indoor 3D assets: interactive Xoi Gac platter + 4 family bowls, 6 stove grease
 * patches, ornate Kitchen Gods tray, Grandma's marigold dish, Mom's La Dong bundle & calligraphy.
 */
export class Day23KitchenPropsFactory {
  /** Populates all Day 23 indoor props and returns interactive handles. */
  static build(scene) {
    const root = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.28 });
    const red = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 });

    const { breakfast, xoiDome, breakfastBowls } = Day23KitchenFoodProps.buildBreakfastSet(gold, !day23State.breakfastDone);
    root.add(breakfast);

    const greasePatches = [[7.68, -5.78], [7.94, -5.74], [7.84, -5.48], [7.62, -5.36], [7.34, -5.34], [8.00, -5.36]].map(([gx, gz]) => {
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.085, 12), new THREE.MeshBasicMaterial({ color: 0x78350f, transparent: true, opacity: 0.72, depthWrite: false }));
      p.rotation.x = -Math.PI / 2; p.position.set(gx, 1.028, gz); p.visible = !day23State.stoveCleaned;
      p.userData.clean = day23State.stoveCleaned ? 1 : 0; root.add(p); return p;
    });

    const altar = Day23AltarTrayBuilder.build(gold, red);
    root.add(altar.group);

    const grandmaVase = FlowerBetelBuilder.createMarigoldBetelDish("lush");
    grandmaVase.scale.setScalar(0.85); grandmaVase.position.set(0.0, 0.63, -0.45);
    grandmaVase.visible = day23State.grandmaFlowerGiven; root.add(grandmaVase);

    const momDongBundle = Day23KitchenFoodProps.buildMomDongBundle();
    momDongBundle.position.set(8.66, 0.90, -5.56);
    momDongBundle.visible = day23State.hasCarp && day23State.hasCrowns && day23State.hasFlowers;
    root.add(momDongBundle);

    const scroll = this.buildCalligraphyScroll(gold, day23State.calligraphyWord);
    scroll.position.set(-2.95, 2.25, -6.16); scroll.visible = Boolean(day23State.calligraphyWord); root.add(scroll);
    const newMomPhoto = Day23NightstandPhotoHelper.build(scene, gold);

    scene.add(root);
    return { root, breakfast, xoiDome, breakfastBowls, greasePatches, altarGroup: altar.group, offeringItems: altar.items, trayMeta: { center: altar.trayCenter, innerRadius: altar.innerRadius, outerRadius: altar.outerRadius }, fishList: altar.fishList, grandmaVase, momDongBundle, scroll, newMomPhoto };
  }

  /** Renders a hanging vermilion calligraphy scroll displaying Han-Nom + Vietnamese script. */
  static buildCalligraphyScroll(gold, word) {
    const g = new THREE.Group(), c = document.createElement("canvas"); c.width = 256; c.height = 512;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 10; ctx.strokeRect(14, 14, 228, 484);
    const [glyph, sub] = { AN: ["安", "Bình An"], HIEU: ["孝", "Hiếu Thảo"], LOC: ["祿", "Phúc Lộc"] }[word] || ["福", "Tết"];
    ctx.fillStyle = "#fef3c7"; ctx.font = 'bold 124px "KaiTi", "Times New Roman", "Segoe UI", serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(glyph, 128, 225);
    ctx.font = 'bold 36px "Times New Roman", "Segoe UI", serif'; ctx.fillStyle = "#fde68a"; ctx.fillText(sub, 128, 365);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.15), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })));
    for (const ry of [0.58, -0.58]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.64, 8), gold); r.rotation.z = Math.PI / 2; r.position.y = ry; g.add(r); }
    return g;
  }
}
