import * as THREE from "three";
import { WiredEarphonePropFactory } from "../../infrastructure/intro/WiredEarphonePropFactory.js";
import { BedroomNightAmbience } from "../../infrastructure/interior/BedroomNightAmbience.js";
import { BedroomCutsceneBeats } from "./BedroomCutsceneBeats.js";
import { BedroomSleepBeats } from "./BedroomSleepBeats.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
const dip = (t, center, half) => (t >= center - half && t <= center + half
  ? smooth(t < center ? (t - (center - half)) / half : (center + half - t) / half) : 0);

/**
 * Self-playing ~68s 3D Cinematic Ending Film for Day 22: Wardrobe -> Sit Desk -> Window -> Photo -> Sleep.
 */
export class Day22BedroomCutscene {
  /** Initializes timeline state, night sound synthesizer, and space-free moonlit_lullaby.mp3 audio. */
  constructor() {
    this.isActive = false; this.elapsed = 0; this.finished = false;
    this.flags = {}; this.camLook = new THREE.Vector3(-9.6, 1.22, 1.8);
    this.ambience = new BedroomNightAmbience();
    this.lullaby = new Audio("/music/chapter/day_22/moonlit_lullaby.mp3");
    this.lullaby.loop = true; this.lullaby.preload = "auto"; this.lullaby.volume = 0.05;
  }

  /** Starts the 68s bedroom film (skipping Beat 1 wardrobe store if the player already tidied up). */
  start({ interiorScene, playerCtrl, roomRefs, skipWardrobe = false, setCinematicMode, setSubtitle, setFade, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.elapsed = skipWardrobe ? 14.0 : 0; this.finished = false;
    this.flags = { wardOpen: false, wardClose: false, deskSit: false, deskStand: false, phoneSet: false, lampClicked: false };
    this.scene = interiorScene; this.playerCtrl = playerCtrl; this.roomRefs = roomRefs;
    this.setCinematic = setCinematicMode; this.setSub = setSubtitle; this.setFade = setFade; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();

    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d";
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    this.suitcase = WiredEarphonePropFactory.createSuitcase(); this.suitcase.position.set(-5.0, 0, 0.1); interiorScene.add(this.suitcase);
    this.deskPhone = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.19), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 }));
    this.deskPhone.position.set(-6.15, 0.77, 4.62); this.deskPhone.rotation.y = 0.25; this.deskPhone.visible = false; interiorScene.add(this.deskPhone);
    if (roomRefs?.moonLight) roomRefs.moonLight.intensity = 0;

    this.ambience.startNightAmbience();
    this.lullaby.currentTime = 0; this.lullaby.volume = 0.05; this.lullaby.play().catch((err) => console.warn("Lullaby:", err));
    this.setCinematic(true);
  }

  /** Advances the 5 emotional beats, dip-to-black cuts, and smooth audio crossfade envelopes. */
  update(dt, camera) {
    if (!this.isActive) return;
    this.elapsed += dt;
    const t = this.elapsed, vrm = this.playerCtrl.vrm;
    const ctx = {
      vrm, playerCtrl: this.playerCtrl, roomRefs: this.roomRefs, suitcase: this.suitcase,
      deskPhone: this.deskPhone, ambience: this.ambience, flags: this.flags, camLook: this.camLook, setSub: this.setSub,
    };

    const introIn = smooth(t / 2.6), sleepDip = dip(t, 61.0, 1.15), endFade = t >= 67.5 ? smooth((t - 67.5) / 4.2) : 0;
    this.setFade(Math.max(sleepDip, endFade));
    this.lullaby.volume = Math.max(0, 0.55 * (0.08 + 0.92 * introIn) * (1 - endFade));

    if (t < 14.0) BedroomCutsceneBeats.beatWardrobeStore(t, dt, ctx, camera);
    else if (t < 28.0) BedroomCutsceneBeats.beatSitAtDesk(t, dt, ctx, camera);
    else if (t < 44.0) BedroomCutsceneBeats.beatWindowGaze(t, dt, ctx, camera);
    else if (t < 56.0) BedroomSleepBeats.beatFamilyPhoto(t, dt, ctx, camera);
    else BedroomSleepBeats.beatSleepAndCrane(t, dt, ctx, camera);

    vrm.update(dt);
    if (t >= 72.0 && !this.finished) { this.finished = true; this.finish(); }
  }

  /** Cleans up cutscene props, closes wardrobe doors, stops audio, and hands off to Morning 23. */
  finish() {
    this.isActive = false; this.lullaby.pause(); this.ambience.stop();
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    const r = this.roomRefs;
    if (r?.wardrobeDoors) { r.wardrobeDoors.leftDoor.rotation.y = 0; r.wardrobeDoors.rightDoor.rotation.y = 0; }
    if (r?.quilt) { r.quilt.position.set(-7.1, 0.65, -2.95); r.quilt.scale.set(1, 1, 1); }
    if (this.suitcase) this.scene.remove(this.suitcase); if (this.deskPhone) this.scene.remove(this.deskPhone);
    if (r?.moonLight) r.moonLight.intensity = 0; if (r?.bedroomLight) r.bedroomLight.intensity = 14;
    if (r?.mainLight) r.mainLight.intensity = 24; if (r?.lampShade?.material) r.lampShade.material.emissiveIntensity = 0.9;
    this.setSub(""); this.setFade(0); this.setCinematic(false); this.onComplete?.();
  }
}
