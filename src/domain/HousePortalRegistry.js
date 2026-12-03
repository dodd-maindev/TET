import { FamilyHomeDefinition } from "./FamilyHomeDefinition.js";

/**
 * Computes exact world doorway trigger and exit coordinates for every enterable house in the village.
 */
export class HousePortalRegistry {
  /** Returns all enterable houses (Character Home + 6 Extended-Family & Friend Homes). */
  static getAllPortals() {
    const portals = [
      this.buildPortal("character-home", "Nhà Nhân Vật", 0, -1, Math.PI + 0.04, -0.35, 0xf472b6),
    ];
    for (const h of FamilyHomeDefinition.getAllHomes()) {
      const localDoorZ = -1.8 + h.d / 2 + 0.55;
      portals.push(this.buildPortal(h.id, h.title, h.x, h.z, h.rotY, localDoorZ, h.treeColor));
    }
    return portals;
  }

  /** Transforms a house's local front-door Z offset into world trigger and doorstep exit points. */
  static buildPortal(id, title, originX, originZ, rotY, localDoorZ, treeColor) {
    const sin = Math.sin(rotY);
    const cos = Math.cos(rotY);
    return {
      id,
      title,
      treeColor,
      doorX: originX + sin * localDoorZ,
      doorZ: originZ + cos * localDoorZ,
      exitX: originX + sin * (localDoorZ + 1.35),
      exitZ: originZ + cos * (localDoorZ + 1.35),
      exitYaw: rotY,
    };
  }
}
