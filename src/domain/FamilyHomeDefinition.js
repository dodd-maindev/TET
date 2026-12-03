/**
 * Single source of truth for the 6 extended-family and friend homesteads in the village.
 */
export class FamilyHomeDefinition {
  /**
   * Returns metadata, world coordinates, and dimensions for each family homestead.
   * @returns {Array<{ id: string, title: string, x: number, z: number, rotY: number, w: number, d: number, h: number, treeColor: number }>}
   */
  static getAllHomes() {
    return [
      { id: "grandparents", title: "Nhà Ông Bà Nội", x: 25, z: -14, rotY: Math.PI + 0.18, w: 8.6, d: 4.8, h: 2.6, treeColor: 0xf472b6 },
      { id: "eldest-uncle", title: "Nhà Bác Cả", x: 24, z: -36, rotY: Math.PI + 0.35, w: 7.8, d: 4.5, h: 2.5, treeColor: 0xfacc15 },
      { id: "second-uncle", title: "Nhà Bác Hai", x: -28, z: -18, rotY: Math.PI - 0.22, w: 7.6, d: 4.4, h: 2.4, treeColor: 0xfacc15 },
      { id: "third-aunt", title: "Nhà Cô Ba", x: -29, z: 22, rotY: Math.PI - 0.3, w: 7.2, d: 4.2, h: 2.3, treeColor: 0xf472b6 },
      { id: "fourth-uncle", title: "Nhà Chú Tư", x: 28, z: 24, rotY: Math.PI + 0.25, w: 7.4, d: 4.3, h: 2.4, treeColor: 0xfacc15 },
      { id: "best-friend", title: "Nhà Bạn Thân", x: -26, z: 48, rotY: Math.PI - 0.45, w: 6.6, d: 4.0, h: 2.2, treeColor: 0xf472b6 },
    ];
  }
}
