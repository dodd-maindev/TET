import * as THREE from "three";
import { BusModelFactory } from "../../infrastructure/intro/BusModelFactory.js";
import { BusStopSceneBuilder } from "../../infrastructure/intro/BusStopSceneBuilder.js";
import { WiredEarphonePropFactory } from "../../infrastructure/intro/WiredEarphonePropFactory.js";
import { VrmCharacterLoader } from "../../infrastructure/VrmCharacterLoader.js";
import { NameplateSpriteFactory } from "../../infrastructure/NameplateSpriteFactory.js";
import { MixamoVrmRetargeter } from "../../infrastructure/MixamoVrmRetargeter.js";
import { VrmCutscenePoseController } from "./VrmCutscenePoseController.js";
import { IntroCutsceneTimeline } from "./IntroCutsceneTimeline.js";
import { IntroSoundEffects } from "../../infrastructure/intro/IntroSoundEffects.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Orchestrates the self-playing 3D bus-ride intro scene, MP3 audio, and transition to the village.
 */
export class IntroCutsceneController {
  /** Initializes the intro scene, camera, audio element, and overlay presenter. */
  constructor(renderer, overlayPresenter, onComplete) {
    this.renderer = renderer; this.overlay = overlayPresenter; this.onComplete = onComplete;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.05, 360);
    this.timeline = new IntroCutsceneTimeline();
    this.sfx = new IntroSoundEffects();
    this.audio = new Audio("/music/Di-De-Tro-Ve-Soobin-Hoang-Son.mp3");
    this.audio.volume = 0.85;
    this.isActive = true; this.isPlaying = false; this.elapsed = 0;
    this.mixer = null; this.actions = new Map(); this.currentClip = null;
    this.nameplate = null; this.playerName = "Người Con Xa Quê";
  }

  /** Builds the sunset bus stop, bus, props, and loads the VRM character + walk/idle clips. */
  async initialize() {
    const { scrollingProps, busStopGroup, arrivalGateGroup, cityGround, paddyGround, paddyTex, horizonBackdrop, skyAtmosphere } = BusStopSceneBuilder.build(this.scene);
    const { busGroup, doorMesh, wheels } = BusModelFactory.createBus(); busGroup.position.set(1.8, 0, -185); this.scene.add(busGroup);
    const suitcase = WiredEarphonePropFactory.createSuitcase(); suitcase.position.set(5.9, 0.16, 1.55); this.scene.add(suitcase);

    const vrm = await new VrmCharacterLoader().load("/models/player_home.vrm");
    vrm.scene.scale.setScalar(1.05); this.nameplate = NameplateSpriteFactory.create(this.playerName);
    vrm.scene.add(this.nameplate); this.scene.add(vrm.scene);

    const { phone, screenRenderer } = WiredEarphonePropFactory.createSmartphone(); this.scene.add(phone);
    const earphones = WiredEarphonePropFactory.createWiredEarphones(); vrm.humanoid?.getNormalizedBoneNode("head")?.add(earphones);

    this.mixer = new THREE.AnimationMixer(vrm.scene);
    const retargeter = new MixamoVrmRetargeter();
    for (const [name, url] of [["Idle", "/animations/Standing Idle.fbx"], ["Walk", "/animations/Walking.fbx"]]) {
      try { this.actions.set(name, this.mixer.clipAction(await retargeter.loadClip(url, vrm, name))); }
      catch (err) { console.warn(`Intro skip ${name}:`, err.message); }
    }

    this.ctx = {
      busGroup, doorMesh, wheels, scrollingProps, busStopGroup, arrivalGateGroup, cityGround, paddyGround, paddyTex, horizonBackdrop, skyAtmosphere,
      vrm, poseCtrl: new VrmCutscenePoseController(vrm),
      phone, screenRenderer, earphones, suitcase, camera: this.camera, overlay: this.overlay, sfx: this.sfx, audio: this.audio,
      playClip: (n) => this.playClip(n),
      stopMixer: () => { if (this.currentClip) { this.currentClip.stop(); this.currentClip = null; } },
      onStartMusic: () => this.audio.play().catch(() => {}),
      onFinish: () => this.finishIntro(),
    };
    if (this.renderer.compileAsync) await this.renderer.compileAsync(this.scene, this.camera);
    else this.renderer.compile(this.scene, this.camera);
  }

  /** Updates the floating nameplate text on the intro VRM character. */
  setPlayerName(name) { this.playerName = name || "Người Con Xa Quê"; if (this.nameplate) NameplateSpriteFactory.updateSpriteText(this.nameplate, this.playerName); }
  /** Starts the intro playback after the user clicks the Start button (unlocking audio). */
  startPlayback() { this.isPlaying = true; this.overlay.hideTitleScreen(); this.audio.load(); this.sfx.updateEngine(0, 0, 0); }
  /** Smoothly fades out the intro song before pausing so music never cuts abruptly. */
  fadeOutIntroAudio(durationMs = 950) {
    const startVol = this.audio.volume;
    if (this.audio.paused || startVol <= 0.01) { this.audio.pause(); this.audio.currentTime = 0; return; }
    let i = 0; const steps = 18;
    const timer = setInterval(() => {
      i += 1; this.audio.volume = Math.max(0, startVol * (1 - i / steps));
      if (i >= steps) { clearInterval(timer); this.audio.pause(); this.audio.currentTime = 0; }
    }, Math.max(20, durationMs / steps));
  }
  /** Skips to the bus-arrival disembark beat (t=138s); pressing Skip again enters the village directly. */
  skipToDisembark() {
    if (!this.isActive || !this.ctx) return;
    if (this.elapsed >= 137.0) { this.finishIntro(); return; }
    this.isPlaying = true; this.overlay.hideTitleScreen();
    const { busGroup, doorMesh, busStopGroup, arrivalGateGroup, cityGround, paddyGround, horizonBackdrop, scrollingProps, phone, earphones, sfx } = this.ctx;
    busGroup.position.set(1.8, 0, 0); doorMesh.position.z = 2.3;
    busStopGroup.visible = false; cityGround.visible = false; paddyGround.visible = true;
    if (horizonBackdrop) horizonBackdrop.horizonGroup.visible = true;
    for (const p of scrollingProps) { p.userData.cityGroup.visible = false; p.userData.countryGroup.visible = true; }
    arrivalGateGroup.position.z = 3.7; phone.visible = false; earphones.visible = false;
    this.timeline.countrysideSwitched = true; this.timeline.arrivalHissPlayed = true; this.timeline.snaps.delete("exit");
    this.fadeOutIntroAudio(700); sfx.stopAll(); sfx.playDoorHiss();
    this.elapsed = 138.0;
    const btn = document.getElementById("skip-intro-button"); if (btn) btn.textContent = i18n.t("intro.skipToVillage");
  }
  /** Skips or finishes the intro with smooth audio fade-out and hands control to Tet Village. */
  skipIntro() { this.finishIntro(); }
  finishIntro() { if (!this.isActive) return; this.isActive = false; this.fadeOutIntroAudio(950); this.sfx.stopAll(); this.overlay.hideAll(); this.onComplete(); }
  /** Plays a looping Mixamo clip during the bus-stop waiting and boarding beats. */
  playClip(name) {
    const next = this.actions.get(name);
    if (!next || next === this.currentClip) return;
    next.reset().setLoop(THREE.LoopRepeat, Infinity).play();
    if (this.currentClip) this.currentClip.crossFadeTo(next, 0.2, true);
    this.currentClip = next;
  }
  /** Updates timeline, animations, VRM physics, and renders the intro frame. */
  updateAndRender(dt) {
    if (!this.isActive || !this.ctx) return;
    if (this.isPlaying) this.elapsed += dt;
    this.timeline.update(this.elapsed, dt, this.ctx, this.isPlaying);
    if (this.nameplate) this.nameplate.visible = this.elapsed < 30 || this.elapsed >= 144;
    if (this.currentClip) this.mixer.update(dt);
    if (((this.elapsed >= 19 && this.elapsed < 23.5) || (this.elapsed >= 144 && this.elapsed < 154)) && this.ctx.suitcase.visible) this.ctx.poseCtrl.applySuitcasePullPose(this.ctx.suitcase, this.ctx.vrm.scene.position.y);
    this.ctx.vrm.update(dt); this.renderer.render(this.scene, this.camera);
  }
  /** Updates intro camera aspect ratio on window resize. */
  handleResize(width, height) { this.camera.aspect = width / height; this.camera.updateProjectionMatrix(); }
}
