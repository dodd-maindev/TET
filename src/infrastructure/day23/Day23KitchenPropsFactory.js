import * as THREE from "three";
import { FlowerBetelBuilder } from "./FlowerBetelBuilder.js";
import { Day23KitchenFoodProps } from "./Day23KitchenFoodProps.js";
import { Day23AltarTrayBuilder } from "./Day23AltarTrayBuilder.js";
import { Day23NightstandPhotoHelper } from "./Day23NightstandPhotoHelper.js";
import { CalligraphyPlaqueFactory } from "./CalligraphyPlaqueFactory.js";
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
    const surface=scene.getObjectByName("dining-table")?.userData.surface;
    if (surface && breakfast.visible) for (const item of breakfast.children) {
      surface.place(item,item.position.x,item.position.z);
    }

    const greasePatches = [[7.68, -5.78], [7.94, -5.74], [7.84, -5.48], [7.62, -5.36], [7.34, -5.34], [8.00, -5.36]].map(([gx, gz]) => {
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.085, 12), new THREE.MeshBasicMaterial({ color: 0x78350f, transparent: true, opacity: 0.72, depthWrite: false }));
      p.rotation.x = -Math.PI / 2; p.position.set(gx, 1.028, gz); p.visible = !day23State.stoveCleaned;
      p.userData.clean = day23State.stoveCleaned ? 1 : 0; root.add(p); return p;
    });

    const altar = Day23AltarTrayBuilder.build(gold, red);
    root.add(altar.group);

    scene.getObjectByName("tea-ceremony")?.traverse(item=>{
      item.visible=false;
      const entity=item.userData.entity;
      entity?.parentEntity?.meshRoot.userData.surface?.items.delete(item);
      entity?.dispose();
    });
    const grandmaVase = FlowerBetelBuilder.createBetelTrayOnly();
    grandmaVase.scale.setScalar(0.95); grandmaVase.position.set(0.0, 0.53, -0.15);
    grandmaVase.visible = day23State.grandmaFlowerGiven; root.add(grandmaVase);
    scene.getObjectByName("tea-table")?.userData.surface.place(grandmaVase,0,-.15);

    const momDongBundle = Day23KitchenFoodProps.buildMomDongBundle();
    momDongBundle.position.set(8.66, 0.90, -5.56);
    momDongBundle.visible = day23State.hasCarp && day23State.hasCrowns && day23State.hasFlowers;
    root.add(momDongBundle);

    const scroll = CalligraphyPlaqueFactory.createWallHoanhPhi(day23State.calligraphyWord || "AN");
    scroll.position.set(-2.75, 2.38, -6.14); scroll.visible = Boolean(day23State.calligraphyWord); root.add(scroll);
    const newMomPhoto = Day23NightstandPhotoHelper.build(scene, gold);

    scene.add(root);
    return { root, breakfast, xoiDome, breakfastBowls, greasePatches, altarGroup: altar.group, offeringItems: altar.items, trayMeta: { center: altar.trayCenter, innerRadius: altar.innerRadius, outerRadius: altar.outerRadius }, fishList: altar.fishList, grandmaVase, momDongBundle, scroll, newMomPhoto };
  }
}
