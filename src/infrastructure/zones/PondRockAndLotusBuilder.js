import { WaterDecorFactory } from "./WaterDecorFactory.js";
import { UnderwaterFloraBuilder } from "./UnderwaterFloraBuilder.js";
import { UnderwaterTintPatcher } from "../water/UnderwaterTintPatcher.js";

const ROCKS = [[-13.4, -2.0], [-10.8, -8.8], [-5.2, -10.8], [5.8, -10.4], [10.6, -8.2], [13.5, 0.4], [10.4, 9.2], [0.5, 11.4], [-11.0, 8.4], [-13.4, 3.6], [-7.8, 3.8], [7.2, 4.6], [7.6, -2.0], [-7.2, -2.5]];
const PADS = [[-8.8, -5.2], [-10.2, 1.5], [-7.5, 7.6], [-2.2, 8.8], [5.8, 7.8], [9.6, 2.2], [8.5, -5.4], [-5.4, 5.2], [5.2, -3.5]];

/** Places pond boulders rooted on the real bed (emergent tops, tinted submerged bases) and lily pads. */
export class PondRockAndLotusBuilder {
  /** Stretches a boulder downward so its base sits on the bed while keeping its emergent top. */
  static rootOnBed(rock, bedY) {
    rock.geometry.computeBoundingBox();
    const { min, max } = rock.geometry.boundingBox, top = rock.position.y + max.y * rock.scale.y;
    const bottom = Math.min(rock.position.y + min.y * rock.scale.y, bedY - 0.05);
    rock.scale.y = (top - bottom) / (max.y - min.y);
    rock.position.y = top - max.y * rock.scale.y;
  }

  /** Adds boulders + faint lapping rings and returns lily-pad descriptors used by frogs and koi. */
  static build(scene, pondZone, body, origin) {
    ROCKS.forEach(([x, z], idx) => {
      const isInner = idx >= 10, rad = isInner ? 0.78 + (idx % 2) * 0.14 : 0.92 + (idx % 3) * 0.16;
      const rock = WaterDecorFactory.createMossyBoulder(rad, idx + 1);
      UnderwaterTintPatcher.apply(rock.material, { waterY: body.surfaceY, strength: 2.2 });
      rock.position.set(x, isInner ? 0.19 : 0.24, z);
      this.rootOnBed(rock, body.sampleBedY(origin[0] + x, origin[1] + z));
      pondZone.add(rock);
      if (isInner || idx % 2 === 0) {
        const halo = UnderwaterFloraBuilder.createRippleHalo(scene, rad * 1.9, rad * 1.75, 0.228, idx * 1.37, isInner ? 0.14 : 0.1);
        halo.position.set(x, 0.228, z); pondZone.add(halo);
      }
    });
    return PADS.map(([lx, lz], idx) => {
      const r = 0.66 + (idx % 3) * 0.07, hasFlower = idx % 2 === 0;
      const lotus = WaterDecorFactory.createDetailedLotus(r, hasFlower);
      lotus.position.set(lx, 0.235, lz); pondZone.add(lotus);
      const wx = origin[0] + lx, wz = origin[1] + lz, { flowerOffset: fo, perchOffset: po } = lotus.userData;
      return { mesh: lotus, x: wx, z: wz, radius: r, hasFlower, flowerX: wx + fo[0], flowerZ: wz + fo[1], perchX: wx + po[0], perchZ: wz + po[1], bobPhase: idx * 1.15, dip: 0 };
    });
  }
}
