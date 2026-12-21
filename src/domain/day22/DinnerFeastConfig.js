import { readDialogue } from "../../domain/dialogue/scene.js";
import * as THREE from "three";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { storyState } from "../StoryState.js";

export const DAY22_SIDE_DISHES = [
  { id: "pickles", vi: "Dưa món", en: "Pickled vegetables", x: 7.29, z: 2.13, color: 0xe6a153 },
  { id: "pork-roll", vi: "Giò lụa", en: "Pork roll", x: 7.70, z: 1.30, color: 0xefcead },
  { id: "vegetables", vi: "Rau luộc", en: "Steamed greens", x: 8.46, z: 2.15, color: 0x67883c },
];

/**
 * Defines bilingual (VI/EN) dishes, bowls, and 3D bamboo chopsticks for the Day 22 family dinner activity.
 */
export class DinnerFeastConfig {
  static seats = {
    grandpa: [6.28, 1.80, Math.PI / 2, [5.45, 0.4]],
    grandma: [9.12, 1.80, -Math.PI / 2, [9.65, 0.2]],
    dad: [7.25, 0.78, 0],
    mom: [8.15, 0.78, 0],
  };

  static getMealLines(name = "Con") {
    return readDialogue("22.dinner",{player:name},action=>{
      if(action==="hide")storyState.hideCount++;
      if(action==="speak")storyState.trySpeakCount++;
    });
  }
  /** Returns localized interactive 3D dish coordinates and colors on the dining table. */
  static getDishes() {
    const p = (vi, en) => i18n.pick(vi, en);
    return [
      { id: "pork", name: p("Thịt kho tiêu", "Pepper Braised Pork"), x: 7.30, z: 1.77, color: 0xb45309 },
      { id: "soup", name: p("Canh măng nóng", "Bamboo Shoot Soup"), x: 7.70, z: 1.80, color: 0xf59e0b },
      { id: "nem", name: p("Nem rán giòn", "Crispy Spring Rolls"), x: 8.10, z: 1.77, color: 0xd97706 },
      { id: "banh", name: p("Bánh chưng", "Bánh chưng"), x: 8.07, z: 2.14, color: 0x638233 },
      ...DAY22_SIDE_DISHES.map((dish) => ({ ...dish, name: p(dish.vi, dish.en) })),
    ];
  }

  /** Returns localized family bowl coordinates (Grandpa, Grandma, Dad, Mom) and warm reactions. */
  static getBowls() {
    const serving=id=>{const [l]=readDialogue(id);return i18n.pick(l.text,l.enText);};
    const p = (vi, en) => i18n.pick(vi, en);
    return [
      { id: "grandpa", label: p("Bát Ông", "Grandpa"), x: 6.89, z: 1.80, npcIdx: 2, line: serving("22.serveGrandpa") },
      { id: "grandma", label: p("Bát Bà", "Grandma"), x: 8.51, z: 1.80, npcIdx: 1, line: serving("22.serveGrandma") },
      { id: "dad", label: p("Bát Bố", "Dad"), x: 7.25, z: 1.35, npcIdx: 3, line: serving("22.serveDad") },
      { id: "mom", label: p("Bát Mẹ", "Mom"), x: 8.15, z: 1.35, npcIdx: 0, line: serving("22.serveMom") },
    ];
  }

  /** Creates a pair of 3D bamboo chopsticks with an attachable food morsel mesh at the tip. */
  static createChopsticks() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xd99b52, roughness: 0.45 });
    for (const sx of [-0.014, 0.014]) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.34, 6), mat);
      stick.rotation.set(0.75, 0, sx * 1.8); stick.position.set(sx, 0.12, 0.11); g.add(stick);
    }
    const morsel = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
    morsel.visible = false; g.add(morsel);
    return { chopsticks: g, morsel };
  }
}
