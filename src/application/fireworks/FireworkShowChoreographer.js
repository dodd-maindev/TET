import * as THREE from "three";
import { FireworkBurstPatterns } from "../../infrastructure/fireworks/FireworkBurstPatterns.js";
import { FireworkSecondaryBurstHelper } from "../../infrastructure/fireworks/FireworkSecondaryBurstHelper.js";
import { FireworkTimelineBuilder } from "./FireworkTimelineBuilder.js";
import { fireworkSfx } from "../../infrastructure/audio/FireworkSoundSynthesizer.js";

const G = 9.2;
const SHARD_DRAG = 1.95;
const SHARD_GRAV = 5.6;

/**
 * Orchestrates firework launch timelines, ascending shells, and GPU-synchronized primary shards
 * whose exact trajectory tips trigger 2nd-stage aerial mini-blossoms.
 */
export class FireworkShowChoreographer {
  /** Initializes timeline queue, active projectile list, and sub-shell audio throttle. */
  constructor(particles) {
    this.particles = particles;
    this.events = [];
    this.projectiles = [];
    this.elapsed = 0;
    this.duration = 0;
    this.lastSubSfxT = -1;
  }

  /** Builds timed launch cues for the requested ground firework tier at launcherPos & viewYaw. */
  start(itemId, launcherGroup, viewYaw) {
    this.events = [];
    this.projectiles = [];
    this.elapsed = 0;
    this.lastSubSfxT = -1;
    FireworkTimelineBuilder.build(this, itemId, launcherGroup, viewYaw);
  }

  /** Launches one ground-fired ascending comet solved analytically to peak at apexY at flightT. */
  launchShell(startPos, apexY, flightT, driftX, driftZ, colorHex, audioTier, onBurst) {
    if (audioTier === "low") fireworkSfx.playZ121Launch(flightT);
    else fireworkSfx.playShellLaunch(flightT);
    const vy0 = (apexY - startPos.y) / flightT + 0.5 * G * flightT;
    this.projectiles.push({ isSubShell: false, pos: startPos.clone(), vel: new THREE.Vector3(driftX, vy0, driftZ), age: 0, flightT, colorHex, audioTier, onBurst });
  }

  /** Emits 14 continuous glowing primary shards whose exact analytical tips spawn 2nd-stage bursts. */
  launchSubShells(origin, count, colorPalette, primaryHex = colorPalette[0]) {
    const dirs = FireworkSecondaryBurstHelper.buildSubShellDirections(count);
    for (let i = 0; i < dirs.length; i++) {
      const subCol = colorPalette[i % colorPalette.length];
      const vel = dirs[i].multiplyScalar(16.0 + Math.random() * 2.2);
      const flightT = 0.94 + Math.random() * 0.22;
      FireworkSecondaryBurstHelper.emitDoubleBreakShard(this.particles, origin, vel, flightT, primaryHex, subCol, 1.0);
      const endPos = FireworkSecondaryBurstHelper.computeTrajectoryPoint(origin, vel, SHARD_DRAG, SHARD_GRAV, flightT);
      this.projectiles.push({
        isSubShell: true, pos: origin.clone(), endPos, vel, age: 0, flightT, colorHex: subCol,
        onBurst: (pos) => FireworkSecondaryBurstHelper.emitSecondaryMiniBlossom(this.particles, pos, subCol, 0.96),
      });
    }
  }

  /** Steps launch cues, ground shells, and GPU-synced ray-tip sub-bursts; returns true when done. */
  update(dt) {
    this.elapsed += dt;
    for (const ev of this.events) if (!ev.fired && this.elapsed >= ev.at) { ev.fired = true; ev.fn(); }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.age += dt;
      if (p.isSubShell) {
        if (p.age < p.flightT) continue;
        p.onBurst(p.endPos);
        if (this.elapsed - this.lastSubSfxT >= 0.065) { this.lastSubSfxT = this.elapsed; fireworkSfx.playSubShellBurst(); }
        this.projectiles.splice(i, 1);
      } else {
        p.vel.y -= G * dt;
        p.pos.addScaledVector(p.vel, dt);
        FireworkBurstPatterns.emitRocketTrail(this.particles, p.pos, p.vel, p.colorHex, p.audioTier === "low" ? 0.055 : 0.085);
        if (p.age < p.flightT && p.vel.y > 0.4) continue;
        p.onBurst(p.pos);
        fireworkSfx.playShellBurst(p.audioTier, p.audioTier === "low" ? 0.05 : 0.12);
        this.projectiles.splice(i, 1);
      }
    }
    return this.elapsed >= this.duration && this.projectiles.length === 0;
  }
}
