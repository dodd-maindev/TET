import { TetWaterShaderFactory } from "../infrastructure/TetWaterShaderFactory.js";
import { TetSkyDomeFactory } from "../infrastructure/TetSkyDomeFactory.js";
import { PondKoiSteeringController } from "./PondKoiSteeringController.js";
import { PondFrogBehaviorController } from "./PondFrogBehaviorController.js";
import { PondSwimVfxController } from "./PondSwimVfxController.js";
import { RiverWildlifeController } from "./RiverWildlifeController.js";

/**
 * Updates ambient village animations including organic free-roaming Koi, pond frogs on lotus pads,
 * 3-part swim water trail VFX, water clock, sky dome, boat, petals, and lanterns.
 */
export class VillageAnimationSystem {
  /** Initializes animation targets, Koi/Frog AI controllers, and soft swim water VFX. */
  constructor({ scene = null, carpList, boat, petals, swayTargets, twinkleMats = [] }) {
    this.scene = scene; this.carpList = carpList; this.boat = boat;
    this.petals = petals; this.swayTargets = swayTargets; this.twinkleMats = twinkleMats;
    this.elapsed = 0;
    const wildlife = scene?.userData?.pondWildlife;
    this.koiCtrl = new PondKoiSteeringController(carpList, wildlife?.bounds, wildlife?.lotusPads || [], wildlife?.frogs || []);
    this.frogCtrl = new PondFrogBehaviorController(wildlife?.frogs || [], wildlife?.lotusPads || [], wildlife?.bounds, carpList);
    this.swimVfx = scene ? new PondSwimVfxController(scene, carpList, wildlife?.frogs || [], this.frogCtrl) : null;
    this.riverWildlife = scene ? new RiverWildlifeController(scene) : null;
  }

  /** Advances all ambient world animations, organic fish/frog AI, and soft water trail VFX. */
  update(deltaSeconds, playerPose = null, isOverview = false) {
    this.elapsed += deltaSeconds;
    const nearPond = !playerPose || isOverview || Math.hypot(playerPose.x + 8, playerPose.z - 46) <= 62;
    const nearRiver = !playerPose || isOverview || Math.hypot(playerPose.x - 46, playerPose.z - 55) <= 68;
    if (nearPond) {
      this.koiCtrl.update(deltaSeconds);
      this.frogCtrl.update(deltaSeconds, this.elapsed);
      this.swimVfx?.update(deltaSeconds, this.elapsed);
    }
    if (nearRiver) this.riverWildlife?.update(deltaSeconds, this.boat?.userData?.activeWake || null);

    if (this.boat && !this.boat.userData?.isControlled) {
      this.boat.position.y = 0.34 + Math.sin(this.elapsed * 1.8) * 0.05;
      this.boat.rotation.z = Math.sin(this.elapsed * 1.3) * 0.032;
    }
    for (const petal of this.petals) {
      petal.position.y -= deltaSeconds * petal.userData.speed;
      petal.position.x += Math.sin(this.elapsed * 2 + petal.userData.phase) * 0.008;
      petal.rotation.x += deltaSeconds * 1.4;
      if (petal.position.y < 0.1) petal.position.y = 5.0;
    }
    this.swayTargets.forEach((lantern, idx) => { lantern.rotation.z = Math.sin(this.elapsed * 2.1 + idx) * 0.06; });
    for (const item of this.twinkleMats) item.mat.emissiveIntensity = 0.85 + Math.sin(this.elapsed * 3.8 + item.phase) * 0.65;
    TetWaterShaderFactory.updateTime(this.scene, this.elapsed);
    TetSkyDomeFactory.updateTime(this.scene, this.elapsed);
  }
}
