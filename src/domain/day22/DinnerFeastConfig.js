import * as THREE from "three";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Defines bilingual (VI/EN) dishes, bowls, and 3D bamboo chopsticks for the Day 22 family dinner activity.
 */
export class DinnerFeastConfig {
  /** Returns localized interactive 3D dish coordinates and colors on the dining table. */
  static getDishes() {
    const p = (vi, en) => i18n.pick(vi, en);
    return [
      { id: "pork", name: p("Thịt kho tàu", "Braised Pork"), x: 7.32, z: 1.65, color: 0xb45309 },
      { id: "soup", name: p("Canh măng nóng", "Bamboo Shoot Soup"), x: 7.70, z: 1.80, color: 0xf59e0b },
      { id: "nem", name: p("Nem rán giòn", "Crispy Spring Rolls"), x: 8.08, z: 1.68, color: 0xd97706 },
      { id: "banh", name: p("Bánh chưng xanh", "Square Tet Cake"), x: 8.02, z: 2.05, color: 0x4d7c0f },
    ];
  }

  /** Returns localized family bowl coordinates (Grandpa, Grandma, Dad, Mom) and warm reactions. */
  static getBowls() {
    const p = (vi, en) => i18n.pick(vi, en);
    return [
      { id: "grandpa", label: p("Bát Ông", "Grandpa"), x: 7.08, z: 1.80, npcIdx: 2, line: p("Ông cười hiền: \"Ông cảm ơn cháu! Miếng này mềm ngon lắm!\"", "Grandpa smiles warmly: \"Thank you, dear! This is so tender and delicious!\"") },
      { id: "grandma", label: p("Bát Bà", "Grandma"), x: 8.32, z: 1.80, npcIdx: 1, line: p("Bà gật gù: \"Cháu khéo quá, con cũng gắp ăn nhiều vào nhé!\"", "Grandma nods happily: \"How thoughtful — make sure you eat plenty too!\"") },
      { id: "dad", label: p("Bát Bố", "Dad"), x: 7.25, z: 1.35, npcIdx: 3, line: p("Bố gật đầu vui vẻ: \"Cảm ơn con! Ăn mạnh vào cho có sức mai đón Tết nhé!\"", "Dad grins: \"Thanks! Eat up so you have energy for tomorrow's Tet preparations!\"") },
      { id: "mom", label: p("Bát Mẹ", "Mom"), x: 8.15, z: 1.35, npcIdx: 0, line: p("Mẹ mỉm cười: \"Cả năm mẹ chỉ mong bữa cơm đông đủ thế này thôi!\"", "Mom smiles softly: \"All year long, this reunion dinner is all I wished for!\"") },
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
