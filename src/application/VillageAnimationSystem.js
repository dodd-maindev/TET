/**
 * Updates ambient village animations including swimming carp, bobbing boat, petals, and lanterns.
 */
export class VillageAnimationSystem {
  /**
   * Initializes animation target collections.
   * @param {{ carpList: Array<import("three").Group>, boat: import("three").Group | null, petals: Array<import("three").Mesh>, swayTargets: Array<import("three").Object3D> }} targets
   */
  constructor({ carpList, boat, petals, swayTargets, twinkleMats = [] }) {
    this.carpList = carpList;
    this.boat = boat;
    this.petals = petals;
    this.swayTargets = swayTargets;
    this.twinkleMats = twinkleMats;
    this.elapsed = 0;
  }

  /**
   * Advances all ambient world animations by delta time in seconds.
   * @param {number} deltaSeconds
   */
  update(deltaSeconds) {
    this.elapsed += deltaSeconds;

    for (const carp of this.carpList) {
      carp.userData.angle += deltaSeconds * carp.userData.speed;
      const a = carp.userData.angle;
      const r = carp.userData.radius;
      carp.position.x = -3 + Math.cos(a) * r;
      carp.position.z = 48 + Math.sin(a) * r;
      carp.rotation.y = -a + Math.sin(this.elapsed * 5 + carp.userData.wiggleOffset) * 0.08;
      if (carp.userData.tailPivot) {
        carp.userData.tailPivot.rotation.y = Math.sin(this.elapsed * 9.5 + carp.userData.wiggleOffset) * 0.48;
      }
    }

    if (this.boat) {
      this.boat.position.y = 0.3 + Math.sin(this.elapsed * 1.8) * 0.08;
      this.boat.rotation.z = Math.sin(this.elapsed * 1.3) * 0.04;
    }

    for (const petal of this.petals) {
      petal.position.y -= deltaSeconds * petal.userData.speed;
      petal.position.x += Math.sin(this.elapsed * 2 + petal.userData.phase) * 0.008;
      petal.rotation.x += deltaSeconds * 1.4;
      if (petal.position.y < 0.1) petal.position.y = 5.0;
    }

    this.swayTargets.forEach((lantern, idx) => {
      lantern.rotation.z = Math.sin(this.elapsed * 2.1 + idx) * 0.06;
    });

    for (const item of this.twinkleMats) {
      item.mat.emissiveIntensity = 0.85 + Math.sin(this.elapsed * 3.8 + item.phase) * 0.65;
    }
  }
}
