import * as THREE from "three";
import { FireworkBurstPatterns } from "../../infrastructure/fireworks/FireworkBurstPatterns.js";
import { FireworkSecondaryBurstHelper } from "../../infrastructure/fireworks/FireworkSecondaryBurstHelper.js";
import { FireworkColorPalette } from "../../infrastructure/fireworks/FireworkColorPalette.js";

const FINALE_RAYS = [0xff1744, 0x1e88ff, 0x00e676, 0xc83cff, 0xff2ec4, 0x00f0ff];

/**
 * Builds multicolor view-aligned launch timelines for Z121 Fountain, Tier 3 Chrysanthemum
 * (crescendo + 3-ray finale), and Tier 4 Grand Finale (long crescendo + 6-ray 2-stage finale).
 */
export class FireworkTimelineBuilder {
  /** Populates choreo.events and choreo.duration aligned horizontally to viewYaw. */
  static build(choreo, itemId, launcherGroup, viewYaw = 0) {
    const base = launcherGroup.position, jewelPairs = FireworkColorPalette.getAllPairs(), combos = FireworkColorPalette.getShowCombos();
    const tubes = launcherGroup.userData?.tubeOffsets || [new THREE.Vector3(0, 0.25, 0)];
    const tubeWorld = (idx) => tubes[idx % tubes.length].clone().applyAxisAngle(THREE.Object3D.DEFAULT_UP, viewYaw).add(base);
    const rx = Math.cos(viewYaw), rz = -Math.sin(viewYaw), fx = Math.sin(viewYaw), fz = Math.cos(viewYaw);
    const fanLaunch = (idx, at, h, t, sx, sz, col, tier, onBurst) => {
      choreo.events.push({ at, fired: false, fn: () => choreo.launchShell(tubeWorld(idx), h, t, rx * sx + fx * sz, rz * sx + fz * sz, col, tier, onBurst) });
    };

    if (itemId === "fountain") {
      choreo.duration = 23.5;
      for (let i = 0; i < 25; i++) {
        const at = i < 20 ? i * 0.88 : 20 * 0.88 + (i - 19) * 0.48, col = jewelPairs[i % jewelPairs.length].core;
        fanLaunch(i, at, 11.5 + (i % 5) * 1.1, 1.05, (Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.8, col, "low",
          (p) => FireworkBurstPatterns.emitZ121Cluster(choreo.particles, p, col));
      }
      return;
    }

    if (itemId === "chrysanthemum") {
      choreo.duration = 21.0;
      [0.2, 2.2, 4.2, 6.2].forEach((at, i) => {
        const [out, inn] = combos[i % combos.length];
        fanLaunch(i, at, 16.5 + (i % 3) * 1.3, 1.18, (i % 2 === 0 ? -1.4 : 1.4), (i - 1.5) * 0.3, out, "medium",
          (p) => FireworkBurstPatterns.emitChrysanthemumBurst(choreo.particles, p, out, inn, 1.16));
      });
      const rapidSx = [-3.6, 3.6, -2.1, 2.1, -0.8, 0.8, 0.0];
      [8.0, 8.85, 9.6, 10.25, 10.8, 11.3, 11.75].forEach((at, i) => {
        const [out, inn] = combos[(i + 2) % combos.length];
        fanLaunch(i + 4, at, 17.5 + (i % 4) * 1.1, 1.12, rapidSx[i], (i % 2 - 0.5) * 0.9, out, "medium",
          (p) => FireworkBurstPatterns.emitChrysanthemumBurst(choreo.particles, p, out, inn, 1.2));
      });
      [[-4.6, 19.5, 1.28, 1.22, 0xff1744, 0x00f0ff], [0.0, 23.0, 1.36, 1.38, 0xc83cff, 0x00e676], [4.6, 19.5, 1.28, 1.22, 0x1e88ff, 0xff2ec4]].forEach(([sx, h, ft, sc, out, inn], i) => {
        fanLaunch(i * 3, 13.4, h, ft, sx, 0, out, "grand", (p) => FireworkBurstPatterns.emitChrysanthemumBurst(choreo.particles, p, out, inn, sc));
      });
      return;
    }

    choreo.duration = 36.0;
    for (let i = 0; i < 5; i++) {
      const col = jewelPairs[i].core;
      fanLaunch(i, 0.2 + i * 1.05, 18.5 + (i % 2) * 2.2, 1.24, (i - 2) * 3.4, 0, col, "medium",
        (p) => FireworkBurstPatterns.emitSpecialtyBurst(choreo.particles, p, "peony", 1.2, col));
    }
    [["willow", 0x1e88ff], ["brocade", 0x00e676], ["willow", 0xff2ec4], ["chrysanthemum", 0xc83cff]].forEach(([st, col], i) => {
      fanLaunch(i + 5, 6.2 + i * 1.7, 21.8 + (i % 2) * 2.0, 1.34, (i % 2 === 0 ? -3.8 : 3.8), 0, col, "grand",
        (p) => st === "chrysanthemum" ? FireworkBurstPatterns.emitChrysanthemumBurst(choreo.particles, p, col, 0x00f0ff, 1.3) : FireworkBurstPatterns.emitSpecialtyBurst(choreo.particles, p, st, 1.28, col));
    });
    const rStyles = ["peony", "willow", "chrysanthemum", "brocade", "peony", "willow", "chrysanthemum", "brocade", "peony", "willow", "chrysanthemum", "brocade"];
    const rTimes = [13.0, 13.85, 14.6, 15.25, 15.85, 16.4, 16.9, 17.35, 17.75, 18.1, 18.45, 18.78];
    const rSx = [-5.8, 5.8, -4.2, 4.2, -2.8, 2.8, -6.2, 6.2, -1.6, 1.6, -3.5, 3.5];
    rTimes.forEach((at, i) => {
      const st = rStyles[i], [c1, c2] = combos[i % combos.length], col = jewelPairs[i % jewelPairs.length].core;
      fanLaunch(i, at, 20.5 + (i % 4) * 1.6, 1.30, rSx[i], (i % 2 - 0.5) * 1.1, col, "grand",
        (p) => st === "chrysanthemum" ? FireworkBurstPatterns.emitChrysanthemumBurst(choreo.particles, p, c1, c2, 1.32) : FireworkBurstPatterns.emitSpecialtyBurst(choreo.particles, p, st, 1.34, col));
    });
    const fSx = [-6.5, -3.9, -1.3, 1.3, 3.9, 6.5], fH = [21.0, 24.5, 27.5, 27.5, 24.5, 21.0], fT = [1.44, 1.52, 1.60, 1.60, 1.52, 1.44];
    for (let k = 0; k < 6; k++) {
      const rayCol = FINALE_RAYS[k], subPal = [0, 1, 2, 3, 4, 5].map((j) => jewelPairs[(k + j + 1) % jewelPairs.length].core);
      fanLaunch(k, 21.0, fH[k], fT[k], fSx[k], 0, rayCol, "grand", (p) => {
        FireworkSecondaryBurstHelper.emitPrimaryDoubleBreak(choreo.particles, p, rayCol, 1.25);
        choreo.launchSubShells(p, 14, subPal, rayCol);
      });
    }
  }
}
