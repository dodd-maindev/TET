import * as THREE from "three";
import { MeadowBoundaryMask } from "./MeadowBoundaryMask.js";
import { FamilyHomeDefinition } from "../domain/FamilyHomeDefinition.js";

const BFLY_PAL = [0xff7a18, 0xfde047, 0xf472b6, 0x38bdf8, 0xfff8e6];
const DFLY_PAL = [0x0ea5e9, 0x22d3ee, 0xef4444, 0xa3e635];

/**
 * Generates altitude-safe, habitat-accurate anchor & flight parameters for daytime village wildlife.
 */
export class WildlifeHabitatSpawner {
  /** Allocates typed attribute arrays for n instanced creatures. */
  static allocAttrs(n) {
    return { anc: new Float32Array(n * 3), orb: new Float32Array(n * 3), col: new Float32Array(n * 3), ph: new Float32Array(n) };
  }

  /** Writes one creature anchor, orbit radii/speed, random phase, and hex color. */
  static writeSlot(a, i, x, y, z, r, b, spd, hex, rand) {
    a.anc[i * 3] = x; a.anc[i * 3 + 1] = y; a.anc[i * 3 + 2] = z;
    a.orb[i * 3] = r; a.orb[i * 3 + 1] = b; a.orb[i * 3 + 2] = spd; a.ph[i] = rand() * Math.PI * 2;
    const c = new THREE.Color().setHex(hex);
    a.col[i * 3] = c.r; a.col[i * 3 + 1] = c.g; a.col[i * 3 + 2] = c.b;
  }

  /** Populates vibrant Butterflies evenly across all 4 meadows well above the grass surface. */
  static fillButterflies(a, n, rand) {
    const boxes = MeadowBoundaryMask.getZoneBoxes(), perZone = Math.floor(n / 4);
    let i = 0;
    for (let z = 0; z < 4; z += 1) {
      const target = z === 3 ? n : i + perZone, [minX, maxX, minZ, maxZ] = boxes[z];
      for (let t = 0; t < 500 && i < target; t += 1) {
        const x = minX + rand() * (maxX - minX), pz = minZ + rand() * (maxZ - minZ);
        if (MeadowBoundaryMask.getZoneIndex(x, pz, 0.5) === z) {
          this.writeSlot(a, i, x, 1.05 + rand() * 1.25, pz, 1.3 + rand() * 1.6, 0.20 + rand() * 0.15, 0.75 + rand() * 0.55, BFLY_PAL[i % BFLY_PAL.length], rand);
          i += 1;
        }
      }
    }
  }

  /** Populates Honeybees around Spring Garden blossoms, courtyards, and meadow wildflowers. */
  static fillBees(a, n, rand) {
    const hubs = [[-54, -40, 14], [-5.1, -3.2, 2.2], [5.1, -3.0, 2.2], [-46, 48, 7], [-5, 48, 7], [52, -44, 6], ...FamilyHomeDefinition.getAllHomes().map((h) => [h.x + Math.sin(h.rotY) * 2.2, h.z + Math.cos(h.rotY) * 2.2, 2.5])];
    for (let i = 0; i < n; i += 1) {
      const [bx, bz, rad] = hubs[i % hubs.length], ang = rand() * Math.PI * 2, d = rand() * rad;
      this.writeSlot(a, i, bx + Math.cos(ang) * d, 1.15 + rand() * 1.2, bz + Math.sin(ang) * d, 0.6 + rand() * 0.75, 0.16 + rand() * 0.14, 1.9 + rand() * 1.2, 0xfbbf24, rand);
    }
  }

  /** Populates iridescent Dragonflies skimming safely above Carp Pond, River Dock, and Bamboo Grove. */
  static fillDragonflies(a, n, rand) {
    const waters = [[-3, 51.5, 9.5], [54, 60, 14.0], [-48, 48, 10.0], [-44, 54, 8.0]];
    for (let i = 0; i < n; i += 1) {
      const [wx, wz, wr] = waters[i % waters.length], ang = rand() * Math.PI * 2, d = 1.5 + rand() * wr;
      this.writeSlot(a, i, wx + Math.cos(ang) * d, 0.95 + rand() * 1.15, wz + Math.sin(ang) * d, 1.6 + rand() * 2.4, 0.16 + rand() * 0.12, 1.3 + rand() * 0.8, DFLY_PAL[i % DFLY_PAL.length], rand);
    }
  }

  /** Populates Vietnamese Spring Swallows soaring gracefully high above village roofs (y >= 7m). */
  static fillSwallows(a, n, rand) {
    const skies = [[0, -25], [32, -8], [-38, 10], [-45, 45], [5, 38], [46, 42]];
    for (let i = 0; i < n; i += 1) {
      const [sx, sz] = skies[i % skies.length];
      this.writeSlot(a, i, sx + (rand() - 0.5) * 14, 8.0 + rand() * 6.5, sz + (rand() - 0.5) * 14, 14 + rand() * 12, 0.7 + rand() * 0.7, 0.42 + rand() * 0.25, 0x1e293b, rand);
    }
  }
}
