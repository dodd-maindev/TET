import * as THREE from "three";
import { CarpFishFactory } from "../CarpFishFactory.js";

/**
 * Builds the River Dock copper carp basin (with 3 animated carp) and generous-hitbox eco basket
 * used by the Day 23 CarpReleaseActivity mini-game.
 */
export class CarpReleasePropBuilder {
  /** Builds the basin, 3 carp inside it, and the tappable eco basket, and attaches them to scene. */
  static create(scene) {
    const copper = new THREE.MeshLambertMaterial({ color: 0xd97706, side: THREE.DoubleSide });
    const waterM = new THREE.MeshLambertMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 });
    const propGroup = new THREE.Group();
    const basin = new THREE.Group();
    basin.position.set(44.08, 0.98, 53.60); basin.visible = false;
    basin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.12, 16, 1, true), copper));
    const bot = new THREE.Mesh(new THREE.CircleGeometry(0.18, 14), copper); bot.rotation.x = -Math.PI / 2; bot.position.y = -0.055;
    const wat = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), waterM); wat.rotation.x = -Math.PI / 2; wat.position.y = 0.03;
    basin.add(bot, wat);
    const basinFish = [0, 1, 2].map((i) => {
      const f = CarpFishFactory.createCarp("orange", 0.22); f.position.set((i - 1) * 0.08, 0.02, 0); basin.add(f); return f;
    });

    const ecoBag = new THREE.Group(); ecoBag.position.set(43.80, 0.62, 52.85); ecoBag.visible = false;
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.22, 12), new THREE.MeshLambertMaterial({ color: 0x92400e }));
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshLambertMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82 }));
    bag.position.set(0.26, 0.02, 0.08);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 18), new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -0.04;
    const hitSphere = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    ecoBag.add(basket, bag, ring, hitSphere);
    propGroup.add(basin, ecoBag); scene.add(propGroup);
    return { propGroup, basin, basinFish, ecoBag };
  }

  /** Spawns one leaping orange carp and its expanding water ripple ring on the river surface. */
  static spawnLeapEffect(propGroup, idx) {
    const f = CarpFishFactory.createCarp("orange", 0.34), tz = 53.7 + idx * 0.55;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.18, 20), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(45.5, 0.14, tz);
    propGroup.add(f, ring);
    return { leap: { fish: f, t: 0, targetZ: tz }, ripple: { mesh: ring, t: 0 } };
  }

  /** Animates leaping carp parabolic dives and expanding river water ripples. */
  static updateFX(dt, now, basinFish, leaping, ripples) {
    basinFish.forEach((f, i) => { if (f.userData.tailPivot) f.userData.tailPivot.rotation.y = Math.sin(now * 2 + i) * 0.32; });
    for (const lp of leaping) { lp.t = Math.min(1, lp.t + dt * 1.45); lp.fish.position.set(44.08 + lp.t * 1.45, 0.98 - lp.t * 0.82 + Math.sin(lp.t * Math.PI) * 0.50, 53.60 + (lp.targetZ - 53.60) * lp.t); lp.fish.rotation.set((lp.t - 0.45) * 1.35, 1.15, 0); if (lp.fish.userData.tailPivot) lp.fish.userData.tailPivot.rotation.y = Math.sin(now * 3) * 0.45; if (lp.t >= 1) lp.fish.visible = false; }
    for (const r of ripples) { r.t = Math.min(1, r.t + dt * 0.7); r.mesh.scale.setScalar(1 + r.t * 5.2); r.mesh.material.opacity = 0.85 * (1 - r.t); }
  }
}
