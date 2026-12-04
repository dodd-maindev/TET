import { TetStreetDecorFactory } from "../TetStreetDecorFactory.js";
import { FoliagePropFactory } from "../FoliagePropFactory.js";

/**
 * Decorates the main village roads, courtyard entrances, and market avenue with festive Vietnamese Tet props.
 */
export class TetVillageDecorZoneBuilder {
  /** Places lantern/LED arches, Cay Neu poles, marigold & kumquat clusters, and New Year banners. */
  build(scene, swayTargets) {
    const twinkleMats = [];

    // 1. Festive lantern + twinkling LED arches spanning the main Village Gate -> Home road
    for (const [z, span] of [[-48, 9.6], [-34, 9.4], [-20, 9.4]]) {
      const arch = TetStreetDecorFactory.createLanternArch(span, twinkleMats, swayTargets);
      arch.position.set(-2.5, 0, z);
      scene.add(arch);
    }

    // 2. Festive lantern arches along the West road leading toward the Tet Market (Day 23)
    for (const x of [-18, -32, -46]) {
      const arch = TetStreetDecorFactory.createLanternArch(8.6, twinkleMats, swayTargets);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(x, 0, 8);
      scene.add(arch);
    }

    // 3. Painted brocade "CHUC MUNG NAM MOI" overhead banners above the Village Gate & Market arches
    const gateBanner = TetStreetDecorFactory.createBanner();
    gateBanner.position.set(-2.5, 5.75, -48); scene.add(gateBanner);
    const mktBanner = TetStreetDecorFactory.createBanner();
    mktBanner.rotation.y = Math.PI / 2; mktBanner.position.set(-46, 5.75, 8); scene.add(mktBanner);

    // 4. Tall traditional Cay Neu bamboo poles beside Character Home courtyard & Communal House
    for (const [nx, nz] of [[9.2, -9.5], [22.5, 22.0]]) {
      const neu = TetStreetDecorFactory.createCayNeu(swayTargets);
      neu.position.set(nx, 0, nz); scene.add(neu);
    }

    // 5. Golden Marigold pots (Cuc Mam Xoi) & Kumquat trees lining the main avenues
    const potCoords = [
      [-7.2, -52], [2.2, -52], [-7.2, -38], [2.2, -38], [-7.2, -24], [2.2, -24],
      [-7.4, -10.5], [7.4, -10.5], [-16, 4.2], [-16, 11.8], [-34, 4.2], [-34, 11.8],
    ];
    for (const [px, pz] of potCoords) {
      const pot = TetStreetDecorFactory.createMarigoldPot();
      pot.position.set(px, 0, pz); scene.add(pot);
    }
    for (const [kx, kz] of [[-7.6, -45], [2.6, -45], [-25, 3.8], [-25, 12.2], [-42, 3.8], [-42, 12.2]]) {
      const kumquat = FoliagePropFactory.createKumquatTree();
      kumquat.scale.setScalar(0.75); kumquat.position.set(kx, 0, kz); scene.add(kumquat);
    }
    return twinkleMats;
  }
}
