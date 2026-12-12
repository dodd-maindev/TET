import * as THREE from "three";
import { TetWaterShaderFactory } from "../infrastructure/TetWaterShaderFactory.js";
import { TetSkyDomeFactory } from "../infrastructure/TetSkyDomeFactory.js";
import { tetClockService } from "./TetClockAndFireworkService.js";
import { PondKoiSteeringController } from "./PondKoiSteeringController.js";
import { PondFrogBehaviorController } from "./PondFrogBehaviorController.js";
import { PondSwimVfxController } from "./PondSwimVfxController.js";
import { RiverWildlifeController } from "./RiverWildlifeController.js";
import { FishLeapVfxPool } from "./FishLeapVfxPool.js";
import { PlayerWaterInteractionController } from "./PlayerWaterInteractionController.js";
import { GlbDistanceCuller } from "./GlbDistanceCuller.js";
import { BlossomPetalFallSystem } from "../infrastructure/BlossomPetalFallSystem.js";
import { GlbLanternSwayHook } from "../infrastructure/GlbLanternSwayHook.js";

/**
 * Updates ambient village animations with distance culling for pond wildlife, petals, and lanterns.
 */
export class VillageAnimationSystem {
  /** Initializes animation targets, cached world positions, Koi/Frog AI, and soft swim water VFX. */
  constructor({ scene = null, carpList, boat, petals, swayTargets, twinkleMats = [] }) {
    this.scene = scene; this.carpList = carpList; this.boat = boat;
    this.petals = petals; this.swayTargets = swayTargets; this.twinkleMats = twinkleMats;
    this.elapsed = 0; this._pondVisible = true; this._gardenVisible = true; this._petalDummy = new THREE.Object3D();
    this.grass = scene?.userData?.interactiveGrass || null;
    this.fireflies = scene?.userData?.fireflies || null;
    this.dayWildlife = scene?.userData?.dayWildlife || null;
    this._isMob = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)")?.matches)));
    const wildlife = scene?.userData?.pondWildlife; this.wildlife = wildlife;
    this._swayCoords = swayTargets.map((s) => {
      const wp = new THREE.Vector3(); s.updateWorldMatrix(true, false); s.getWorldPosition(wp); return [wp.x, wp.z];
    });
    this.fishSplashVfx = scene ? new FishLeapVfxPool(scene) : null;
    this.koiCtrl = new PondKoiSteeringController(carpList, wildlife?.bounds, wildlife?.lotusPads || [], wildlife?.frogs || [], this.fishSplashVfx);
    this.frogCtrl = new PondFrogBehaviorController(wildlife?.frogs || [], wildlife?.lotusPads || [], wildlife?.bounds, carpList);
    this.swimVfx = scene ? new PondSwimVfxController(scene, carpList, wildlife?.frogs || [], this.frogCtrl) : null;
    this.riverWildlife = scene ? new RiverWildlifeController(scene, this.fishSplashVfx) : null;
    this.playerWater = scene ? new PlayerWaterInteractionController(scene) : null;
    this.glbCuller = scene ? new GlbDistanceCuller(scene) : null;
    this.blossomPetals = scene ? new BlossomPetalFallSystem(scene) : null;
  }

  /** Toggles dynamic pond wildlife mesh visibility when entering or leaving pond render range. */
  setPondVisible(visible) {
    if (this._pondVisible === visible) return;
    this._pondVisible = visible;
    for (const c of this.carpList) c.visible = visible;
    for (const f of (this.wildlife?.frogs || [])) f.visible = visible;
    for (const p of (this.wildlife?.lotusPads || [])) if (p.mesh) p.mesh.visible = visible;
    if (this.swimVfx?.root) this.swimVfx.root.visible = visible;
  }

  /** Advances ambient world animations with distance culling for pond, spring garden, lanterns, and grass. */
  update(deltaSeconds, playerPose = null, isOverview = false, npcs = null) {
    this.elapsed += deltaSeconds;
    const pRad = this._isMob ? 46 : 62, rRad = this._isMob ? 52 : 68;
    const nearPond = !playerPose || isOverview || Math.hypot(playerPose.x + 8, playerPose.z - 46) <= pRad;
    this.setPondVisible(nearPond);
    if (nearPond) {
      this.koiCtrl.update(deltaSeconds, playerPose);
      this.frogCtrl.update(deltaSeconds, this.elapsed);
      this.swimVfx?.update(deltaSeconds, this.elapsed);
    }
    const nearRiver = !playerPose || isOverview || Math.hypot(playerPose.x - 46, playerPose.z - 55) <= rRad;
    if (nearRiver) this.riverWildlife?.update(deltaSeconds, this.boat?.userData?.activeWake || null, playerPose);
    this.fishSplashVfx?.update(deltaSeconds);
    if (!isOverview) this.playerWater?.update(deltaSeconds, playerPose);

    if (this.boat && !this.boat.userData?.isControlled) {
      this.boat.position.y = 0.34 + Math.sin(this.elapsed * 1.8) * 0.05;
      this.boat.rotation.z = Math.sin(this.elapsed * 1.3) * 0.032;
    }
    for (let i = 0; i < this.swayTargets.length; i += 1) {
      if (playerPose && !isOverview) {
        const dx = playerPose.x - this._swayCoords[i][0], dz = playerPose.z - this._swayCoords[i][1];
        if (dx * dx + dz * dz > 2025) continue;
      }
      this.swayTargets[i].rotation.z = Math.sin(this.elapsed * 2.1 + i) * 0.06;
    }
    for (const item of this.twinkleMats) item.mat.emissiveIntensity = 0.85 + Math.sin(this.elapsed * 3.8 + item.phase) * 0.65;
    GlbLanternSwayHook.update(this.elapsed);
    TetWaterShaderFactory.updateTime(this.scene, this.elapsed);
    TetSkyDomeFactory.updateTime(this.scene, this.elapsed, tetClockService.minutesOfDay);
    this.grass?.update(deltaSeconds, playerPose, isOverview, npcs);
    const fc = this.scene?.fog?.color;
    const isNight = Boolean(fc && fc.r < 0.25), isSunset = Boolean(fc && fc.r > 0.85 && fc.b < 0.62);
    this.blossomPetals?.update(this.elapsed, playerPose, isOverview, isNight, isSunset, this.scene?.fog);
    this.scene?.userData?.lanternEffects?.update(this.elapsed, playerPose, isNight, isSunset, this.scene?.fog?.density ?? 0.0024);
    this.fireflies?.update(deltaSeconds, playerPose, isNight ? 1.0 : isSunset ? 0.32 : 0.0, this.scene?.fog);
    this.dayWildlife?.update(deltaSeconds, isNight ? 0.0 : isSunset ? 0.78 : 1.0, this.scene?.fog, playerPose, isOverview);
    this.glbCuller?.update(playerPose, isOverview);
  }
}
