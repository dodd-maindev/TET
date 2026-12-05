import * as THREE from "three";
import { MarketTextureFactory } from "../day23/MarketTextureFactory.js";
import { MarketFoodStallGoodsBuilder } from "./MarketFoodStallGoodsBuilder.js";
import { MarketFestiveStallGoodsBuilder } from "./MarketFestiveStallGoodsBuilder.js";

const STALL_TITLES = {
  banh_chung: "BÁNH CHƯNG · GIÒ CHẢ",
  dong_rice: "LÁ DONG · GẠO NẾP",
  five_fruit: "MÂM NGŨ QUẢ TẾT",
  incense_scroll: "HƯƠNG TRẦM · CÂU ĐỐI",
  tea_jam: "TRÀ SEN · MỨT TẾT",
};

/**
 * Attaches hanging wooden Tet signboards and delegates rich artisanal merchandise assembly per stall.
 */
export class MarketStallGoodsFactory {
  /** Populates merchandise and optional wooden signboard for a stall theme. */
  static populate(stall, theme) {
    const decor = [];
    const weaveMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getWeaveTexture("#b45309", "#fde047", 2), roughness: 0.78 });
    const leafMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getLeafVeinTexture(), roughness: 0.52 });
    const add = (m, keep = false) => { stall.add(m); if (!keep) decor.push(m); return m; };
    const mkTray = (x, z, r = 0.42) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, 0.04, 18), weaveMat);
      t.position.set(x, 0.90, z); return add(t);
    };

    if (STALL_TITLES[theme]) {
      const signMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getStallSignTexture(STALL_TITLES[theme]), roughness: 0.48 });
      const sign = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.42, 0.06), signMat);
      sign.position.set(0, 2.24, 0.88); add(sign, true);
    }

    if (theme === "banh_chung") MarketFoodStallGoodsBuilder.buildBanhChung(add, mkTray, leafMat, weaveMat);
    else if (theme === "dong_rice") MarketFoodStallGoodsBuilder.buildDongRice(add, leafMat, weaveMat);
    else if (theme === "five_fruit") MarketFoodStallGoodsBuilder.buildFiveFruit(add, mkTray);
    else if (theme === "incense_scroll") MarketFestiveStallGoodsBuilder.buildIncenseScroll(add);
    else if (theme === "tea_jam") MarketFestiveStallGoodsBuilder.buildTeaJam(add);
    return decor;
  }
}
