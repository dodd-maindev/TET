import * as THREE from "three";

const COLOR_SUNSET = new THREE.Color(0xf2a679);
const COLOR_DUSK = new THREE.Color(0x6b456d);
const COLOR_NIGHT = new THREE.Color(0x131628);
const SUN_WARM = new THREE.Color(0xffb470);
const SUN_DUSK = new THREE.Color(0xf97316);
const SUN_MOON = new THREE.Color(0x8ea4d2);

/**
 * Transitions the intro sky, fog, sun/moon lighting, and arrival gate lanterns from sunset to 19:30 night.
 */
export class IntroSkyAtmosphere {
  /** Binds the intro scene lights and optional arrival gate lantern lights. */
  constructor(scene, hemiLight, sunLight, gateLights = []) {
    this.scene = scene; this.hemiLight = hemiLight;
    this.sunLight = sunLight; this.gateLights = gateLights;
  }

  /** Smoothly interpolates sky, fog, and lighting from 17:30 sunset to 19:30 village arrival night. */
  update(t) {
    const duskP = Math.max(0, Math.min(1, (t - 72) / 34));
    const nightP = Math.max(0, Math.min(1, (t - 106) / 30));

    const sky = COLOR_SUNSET.clone().lerp(COLOR_DUSK, duskP).lerp(COLOR_NIGHT, nightP);
    this.scene.background.copy(sky);
    this.scene.fog.color.copy(sky);
    this.scene.fog.density = 0.0105 - nightP * 0.0045;

    this.hemiLight.intensity = 1.25 - duskP * 0.47 - nightP * 0.36;
    this.sunLight.intensity = 2.1 - duskP * 0.95 - nightP * 0.77;
    this.sunLight.color.copy(SUN_WARM).lerp(SUN_DUSK, duskP).lerp(SUN_MOON, nightP);
    for (const light of this.gateLights) light.intensity = t >= 131 ? 2.5 + nightP * 7.5 : 0;
  }
}
