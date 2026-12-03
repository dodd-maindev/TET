import * as THREE from "three";

/**
 * Defines dishes, bowls, and builds 3D bamboo chopsticks for the Day 22 family dinner activity.
 */
export class DinnerFeastConfig {
  /** Returns interactive 3D dish coordinates and colors on the dining table. */
  static getDishes() {
    return [
      { id: "pork", name: "Thịt kho tàu", x: 7.32, z: 1.65, color: 0xb45309 },
      { id: "soup", name: "Canh măng nóng", x: 7.70, z: 1.80, color: 0xf59e0b },
      { id: "nem", name: "Nem rán giòn", x: 8.08, z: 1.68, color: 0xd97706 },
      { id: "banh", name: "Bánh chưng xanh", x: 8.02, z: 2.05, color: 0x4d7c0f },
    ];
  }

  /** Returns family bowl coordinates (Ong, Ba, Bo, Me) and warm spoken reactions. */
  static getBowls() {
    return [
      { id: "grandpa", label: "Bát Ông", x: 7.08, z: 1.80, npcIdx: 2, line: "Ông cười hiền: \"Ông cảm ơn cháu! Miếng này mềm ngon lắm!\"" },
      { id: "grandma", label: "Bát Bà", x: 8.32, z: 1.80, npcIdx: 1, line: "Bà gật gù: \"Cháu khéo quá, con cũng gắp ăn nhiều vào nhé!\"" },
      { id: "dad", label: "Bát Bố", x: 7.25, z: 1.35, npcIdx: 3, line: "Bố gật đầu vui vẻ: \"Cảm ơn con! Ăn mạnh vào cho có sức mai đón Tết nhé!\"" },
      { id: "mom", label: "Bát Mẹ", x: 8.15, z: 1.35, npcIdx: 0, line: "Mẹ mỉm cười: \"Cả năm mẹ chỉ mong bữa cơm đông đủ thế này thôi!\"" },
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
