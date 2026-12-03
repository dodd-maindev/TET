/**
 * Defines spacious organic coordinates and camera viewpoints for the expanded Tet village.
 */
export class VillageZoneDefinition {
  /**
   * Returns the 9 primary zone definitions matching the 3x3 HUD grid.
   * @returns {Array<{ id: string, title: string, subtitle: string, color: string, target: [number, number, number], cameraOffset: [number, number, number] }>}
   */
  static getAllZones() {
    return [
      {
        id: "spring-garden",
        title: "Vườn xuân",
        subtitle: "Đào · Mai · Quất",
        color: "#2b593f",
        target: [-54, 1.5, -40],
        cameraOffset: [-34, 18, -60],
      },
      {
        id: "village-gate",
        title: "Cổng làng",
        subtitle: "Spawn",
        color: "#7a5c3c",
        target: [-4, 2.5, -60],
        cameraOffset: [-4, 16, -86],
      },
      {
        id: "village-shrine",
        title: "Chùa · Miếu",
        subtitle: "Tâm linh",
        color: "#2b593f",
        target: [52, 3.0, -44],
        cameraOffset: [32, 18, -70],
      },
      {
        id: "tet-market",
        title: "Chợ Tết",
        subtitle: "Mua sắm",
        color: "#8b4730",
        target: [-56, 1.5, 8],
        cameraOffset: [-36, 18, -14],
      },
      {
        id: "character-home",
        title: "Nhà nhân vật",
        subtitle: "Trung tâm",
        color: "#8f6b32",
        target: [0, 1.8, -2],
        cameraOffset: [2, 16, -26],
      },
      {
        id: "communal-house",
        title: "Đình làng",
        subtitle: "Sân hội",
        color: "#7a5c3c",
        target: [54, 3.0, 4],
        cameraOffset: [30, 20, -24],
      },
      {
        id: "bamboo-grove",
        title: "Vườn tre",
        subtitle: "Cảnh quan",
        color: "#2b593f",
        target: [-48, 1.5, 48],
        cameraOffset: [-30, 17, 26],
      },
      {
        id: "carp-pond",
        title: "Ao cá",
        subtitle: "Thả cá chép",
        color: "#1e5c72",
        target: [-3, 1.2, 48],
        cameraOffset: [-3, 17, 24],
      },
      {
        id: "river-dock",
        title: "Bến sông",
        subtitle: "Thuyền · Sông",
        color: "#1e5c72",
        target: [44, 1.2, 50],
        cameraOffset: [24, 18, 26],
      },
    ];
  }
}
