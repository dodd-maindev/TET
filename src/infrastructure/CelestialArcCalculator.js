import * as THREE from "three";

const PAL = {
  morning: { zenith: 0x1b5eb0, mid: 0x62a8e2, horizon: 0xead8b5, ground: 0xcab998, sun: 0xffefc0, night: 0.0 },
  noon: { zenith: 0x1855a8, mid: 0x5ca4e0, horizon: 0xdeecf8, ground: 0xc9b999, sun: 0xfff6d6, night: 0.0 },
  sunset: { zenith: 0x2a3b6e, mid: 0x8f5d78, horizon: 0xf09459, ground: 0xb57249, sun: 0xffb357, night: 0.22 },
  night: { zenith: 0x050a1b, mid: 0x0e1836, horizon: 0x1a2645, ground: 0x0a0e1b, sun: 0x9bb5e8, night: 0.96 },
};

const tmpA = new THREE.Color(), tmpB = new THREE.Color();
const lerpHex = (a, b, t) => tmpA.setHex(a).lerp(tmpB.setHex(b), t).getHex();

/**
 * Computes real East-West solar & opposite lunar unit directions and time-of-day sky palettes.
 */
export class CelestialArcCalculator {
  /** Resolves effective clock minutes synced to mode, falling back cleanly on manual Settings toggles. */
  static getEffectiveMinutes(minutesOfDay, mode = "day") {
    const m = typeof minutesOfDay === "number" && Number.isFinite(minutesOfDay) ? ((minutesOfDay % 1440) + 1440) % 1440 : null;
    if (m !== null) {
      if (mode === "day" && m >= 370 && m <= 1070) return m;
      if (mode === "sunset" && m >= 1000 && m <= 1100) return m;
      if (mode === "night" && (m >= 1095 || m <= 345)) return m;
    }
    return mode === "night" ? 1230 : mode === "sunset" ? 1055 : 570;
  }

  /** Computes normalized sunDir, opposite moonDir, and smoothly blended palette colors for the sky dome. */
  static computeCelestialState(minutesOfDay = null, mode = "day") {
    const effMin = this.getEffectiveMinutes(minutesOfDay, mode);
    const sunAngle = ((effMin - 360) / 720) * Math.PI;
    const moonAngle = sunAngle - Math.PI;

    const sunDir = new THREE.Vector3(Math.cos(sunAngle), Math.sin(sunAngle) * 0.90, 0.36 + 0.14 * Math.sin(sunAngle)).normalize();
    const moonDir = new THREE.Vector3(Math.cos(moonAngle), Math.sin(moonAngle) * 0.88, 0.38 + 0.12 * Math.sin(moonAngle)).normalize();

    let a = PAL.morning, b = PAL.noon, t = 0;
    if (mode === "night") {
      a = PAL.night; b = PAL.night; t = 1;
    } else if (mode === "sunset" || sunDir.y < 0.28) {
      const sunH = THREE.MathUtils.clamp((sunDir.y - 0.05) / 0.23, 0, 1);
      a = PAL.sunset; b = PAL.morning; t = mode === "sunset" ? 0.12 : sunH * 0.85;
    } else {
      t = THREE.MathUtils.clamp((sunDir.y - 0.45) / 0.42, 0, 1);
    }

    return {
      effMin,
      sunDir: [sunDir.x, sunDir.y, sunDir.z],
      moonDir: [moonDir.x, moonDir.y, moonDir.z],
      zenith: lerpHex(a.zenith, b.zenith, t),
      mid: lerpHex(a.mid, b.mid, t),
      horizon: lerpHex(a.horizon, b.horizon, t),
      ground: lerpHex(a.ground, b.ground, t),
      sunColor: lerpHex(a.sun, b.sun, t),
      nightMix: mode === "night" ? 0.96 : THREE.MathUtils.lerp(a.night, b.night, t),
    };
  }
}
