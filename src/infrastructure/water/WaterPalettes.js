/**
 * Day / sunset / night colour palettes for the physically inspired crystal-clear pond & river water.
 * Bed colours stay natural (wet earth, moss, dark silt); clear jade hue comes from in-water scattering.
 */
export const WATER_PALETTES = {
  day: {
    bedShallow: 0x7b6d4c, bedMoss: 0x4b633c, bedDeep: 0x1e3830, caustic: 0xfff1c6,
    scatterShallow: 0x389c8a, scatterDeep: 0x145250, skyZenith: 0x5b93c8, skyHorizon: 0xb9d0d9,
    shoreReflect: 0x22381f, sunColor: 0xfff6e0, fog: 0xe6e2d6, fogD: 0.0024, night: 0.0, skyBoost: 1.12,
  },
  sunset: {
    bedShallow: 0x6a573d, bedMoss: 0x444c30, bedDeep: 0x1b2823, caustic: 0xffc98e,
    scatterShallow: 0x407b6e, scatterDeep: 0x16423d, skyZenith: 0x56689a, skyHorizon: 0xd99a6c,
    shoreReflect: 0x231f19, sunColor: 0xffb070, fog: 0xf2ba86, fogD: 0.0030, night: 0.22, skyBoost: 1.05,
  },
  night: {
    bedShallow: 0x2b2f2a, bedMoss: 0x1a2420, bedDeep: 0x0a1210, caustic: 0x6f8fb0,
    scatterShallow: 0x17363c, scatterDeep: 0x08212a, skyZenith: 0x0b1530, skyHorizon: 0x1e2b48,
    shoreReflect: 0x05080a, sunColor: 0x9fb4d8, fog: 0x111526, fogD: 0.0042, night: 0.9, skyBoost: 0.85,
  },
};
