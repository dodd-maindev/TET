import { IntroSubtitleScript } from "../../domain/day22/IntroSubtitleScript.js";
import { IntroCameraDirector } from "./IntroCameraDirector.js";
import { IntroBoardingBeats } from "./IntroBoardingBeats.js";

/**
 * Directs the unhurried ~2m35s (155s) emotional bus-ride-home intro with zero abrupt cuts.
 */
export class IntroCutsceneTimeline {
  /** Initializes one-shot sound, scenery transition, camera director, and completion flags. */
  constructor() {
    this.flags = { hornPlayed: false, hissPlayed: false };
    this.arrivalHissPlayed = false; this.musicStarted = false;
    this.countrysideSwitched = false; this.completed = false;
    this.snaps = new Set();
    this.cam = new IntroCameraDirector();
  }

  /** Evaluates one frame of the 155s cutscene with smooth transitions across every beat. */
  update(t, dt, ctx, isPlaying = false) {
    const { busGroup, doorMesh, wheels, scrollingProps, busStopGroup, arrivalGateGroup, vrm, poseCtrl, phone, screenRenderer, earphones, suitcase, camera, overlay, sfx, onStartMusic, onFinish, skyAtmosphere } = ctx;
    overlay.setSubtitle(IntroSubtitleScript.getSubtitleAt(t));
    skyAtmosphere?.update(t);

    // Slow, gentle smoothstep fades (~2s each) across every major camera cut so nothing whips
    const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
    const dip = (center, half) => (t >= center - half && t <= center + half ? smooth(t < center ? (t - (center - half)) / half : (center + half - t) / half) : 0);
    const fade = Math.max(dip(36.0, 1.0), dip(72.5, 1.2), dip(106.0, 1.0), dip(128.0, 1.0), dip(138.0, 1.0), t >= 151.0 ? smooth((t - 151.0) / 2.2) : 0);
    overlay.setFadeOpacity(fade);
    const snapOnce = (key, time, ...args) => { if (t >= time && !this.snaps.has(key)) { this.snaps.add(key); this.cam.snapTo(camera, ...args); } };
    snapOnce("seat", 36.0, 1.98, 1.92, 1.62, 1.06, 1.78, 0.12);
    snapOnce("ext", 106.0, -4.8, 2.45, 6.2, 1.8, 1.8, 0.0);
    snapOnce("arr", 128.0, 1.92, 1.95, 1.42, 1.06, 1.82, 0.05);
    snapOnce("exit", 138.0, 1.85, 2.25, -1.2, 1.85, 1.75, 0.2);

    if (t < 19) { IntroBoardingBeats.updateWaiting(t, dt, ctx, this.cam, this.flags, isPlaying); return; }
    if (t < 36) { IntroBoardingBeats.updateBoardingAndAisle(t, dt, ctx, this.cam, isPlaying); return; }
    if (t >= 138) {
      if (ctx.audio) ctx.audio.volume = Math.max(0, 0.35 * (1 - smooth((t - 144.0) / 8.8)));
      IntroBoardingBeats.updateExitAndDisembark(t, dt, ctx, this.cam, isPlaying);
      if (t >= 153.2 && !this.completed) { this.completed = true; onFinish(); }
      return;
    }

    // Beats 4 - 9 (36 - 138s): Sit smoothly down, earphones, MP3 zoom, eyes closed, City -> Countryside
    ctx.stopMixer(); suitcase.visible = false; busGroup.position.set(1.8, 0, 0);
    if (t >= 68) busStopGroup.visible = false;
    if (t >= 132) arrivalGateGroup.position.z = 3.7;
    if (t >= 136.5 && !this.arrivalHissPlayed) { this.arrivalHissPlayed = true; sfx.playDoorHiss(); }
    doorMesh.position.z = t >= 136.5 ? 3.7 - Math.min(1, (t - 136.5) / 1.2) * 1.4 : 3.7 - Math.max(0, 1 - (t - 56) / 1.2) * 1.4;

    const busSpeed = t < 59 ? 0 : t < 130 ? Math.min(18, (t - 59) * 3.2) : Math.max(0, 18 * (1 - (t - 130) / 6.0));
    const earphonesIn = t >= 44.4 && t < 131.0;
    if (isPlaying) {
      sfx.updateCityAmbience(earphonesIn ? 0.0 : t >= 131.0 ? 0.2 : 0.42);
      sfx.updateEngine(earphonesIn ? 0.0 : 1.0, earphonesIn ? 0.0 : busSpeed / 18, earphonesIn ? 0.0 : 0.52);
    }
    if (ctx.audio) {
      const duck = smooth((t - 129.5) / 3.0);
      ctx.audio.volume = 0.88 - duck * 0.53;
    }
    const busSway = busSpeed > 0.5 ? Math.sin(t * 2.8) * Math.min(1, busSpeed / 12) : 0;

    if (t >= 72.5 && !this.countrysideSwitched) {
      this.countrysideSwitched = true; ctx.cityGround.visible = false; ctx.paddyGround.visible = true;
      if (ctx.horizonBackdrop) ctx.horizonBackdrop.horizonGroup.visible = true;
      for (const prop of scrollingProps) { prop.userData.cityGroup.visible = false; prop.userData.countryGroup.visible = true; }
      this.cam.snapTo(camera, 2.05, 1.98, -0.35, -6.0, 1.65, 2.0);
    }
    if (busSpeed > 0) {
      if (ctx.paddyTex && ctx.paddyGround.visible) ctx.paddyTex.offset.y -= (dt * busSpeed * 16) / 380;
      ctx.horizonBackdrop?.updateParallax(dt, busSpeed);
      wheels.forEach((w) => { w.rotation.x += dt * busSpeed * 0.9; });
      for (const prop of scrollingProps) { prop.position.z -= dt * busSpeed; if (prop.position.z < -110) prop.position.z += 200; }
    }

    vrm.scene.position.set(1.06, 0.50 + busSway * 0.01, 0.04); vrm.scene.rotation.y = 0;
    const phase = t < 40 ? "sit" : t < 49 ? "earphones" : t < 59 ? "phone" : t < 62.5 ? "listenOpen" : t < 68.5 ? "eyesClosed" : "window";
    phone.visible = t >= 40.5; earphones.visible = t >= 44.4;
    phone.position.set(1.06, (phase === "phone" || phase === "earphones" ? 1.64 : 1.46) + busSway * 0.01, 0.50);
    phone.rotation.set(-0.58, Math.PI, 0); poseCtrl.applySeatedPose({ phase, t, dt, busSway, sitProgress: 1, earphones });

    if (t >= 54 && !this.musicStarted) { this.musicStarted = true; onStartMusic(); overlay.showMusicToast(); }
    if (t >= 48 && t < 60) screenRenderer.render(this.musicStarted, Math.max(0, (t - 54) / 247), t);
    this.cam.updateCabinCamera(t, dt, camera, vrm.scene.position);
  }
}
