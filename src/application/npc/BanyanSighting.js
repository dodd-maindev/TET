import { banyanPrompt, interactWithBanyan } from "./BanyanSightingInteraction.js";
import * as THREE from "three";
import { NpcCharacterAgent } from "./NpcCharacterAgent.js";
import { storyState } from "../../domain/StoryState.js";
import { createBanyanEvidence } from "../../infrastructure/BanyanEvidenceFactory.js";
import { playBanyanRoadCue } from "../../presentation/BanyanRoadCue.js";
import { BANYAN_ROAD_ROUTE, stepBanyanFigure } from "./BanyanDepartureMotion.js";

const STONE = { x: -13.3, z: -55.4 };
const PATH = [[-10.4, -58.55], [-11.85, -58.4], [-13.48, -58.2]];
const IN_VIEW = new THREE.Vector3();

/** Reuses Chú Tư's silhouette at the banyan across the three story beats. */
export class BanyanSighting {
  constructor(scene, collision, roadCue = playBanyanRoadCue) {
    this.collision = collision;
    this.roadCue = roadCue;
    this.figure = new NpcCharacterAgent({
      id: "banyan-sighting", name: "", role: "dad", avatar: "cozy-family",
      cozyModel: "chu_tu", disableShadows: true, homePos: [PATH[0][0], 0, PATH[0][1]],
      greetPos: [PATH[0][0], 0, PATH[0][1]], scene,
    });
    this.figure.group.visible = false;
    this.figure.nameplate.visible = false;
    this.figure.speechBubble.visible = false;
    collision?.physicsWorld.registerEntity(this.figure.entity);
    this.evidence = createBanyanEvidence(scene, collision?.physicsWorld, STONE);
    this.finished = new Set();
    this.figure.modelReady.then(() => {
      this.shadowMaterial = new THREE.MeshBasicMaterial({ color: 0x211f2c, fog: true });
      this.figure.familyRig?.model.traverse((mesh) => { if (mesh.isMesh) mesh.material = this.shadowMaterial; });
      this.ready = Boolean(this.figure.familyRig);
    });
  }

  get day() { return storyState.day; }
  get route() { return this.activeDay === 22 ? BANYAN_ROAD_ROUTE : PATH; }
  near(pose, radius) { return Math.hypot(pose.x - STONE.x, pose.z - STONE.z) < radius; }

  update(dt, pose, camera, minutes, isOverview) {
    this.evidence.bowl.visible = this.day === 22;
    this.evidence.bell.visible = this.day === 26;
    this.evidence.pinwheel.visible = Boolean(!this.activeDay && this.day === 29 && this.leftPinwheel && !storyState.keepsakes.has("K07"));
    if (this.activeDay && this.activeDay !== this.day) this.end(false);
    const atGateExit = !isOverview && this.day === 22 && pose.x >= -8 && pose.x <= 1 && pose.z >= -59.3 && pose.z <= -52;
    if (isOverview || !this.ready) { this.figure.group.visible = false; return; }
    if (!this.activeDay && !this.finished.has(this.day)) {
      if (atGateExit) this.start();
      const auto = this.day === 29 && minutes >= 1050 && minutes < 1095;
      if (auto && camera && this.near(pose, 16) && !this.near(pose, 3)) {
        IN_VIEW.set(PATH[0][0], 1.2, PATH[0][1]).project(camera);
        if (Math.abs(IN_VIEW.x) < .80 && Math.abs(IN_VIEW.y) < .8 && Math.abs(IN_VIEW.z) < 1) this.start();
      }
    }
    if (!this.activeDay) return;
    this.figure.group.visible = true;
    this.elapsed += dt;
    if (this.activeDay !== 22 && !this.near(pose, 22)) { this.end(this.day !== 29); return; }
    if (this.activeDay === 29 && !this.whistled) return;
    const wait = this.activeDay === 22 ? .28 : this.activeDay === 26 ? .75 : 1.35;
    this.evidence.bell.rotation.z = this.activeDay === 26 && this.elapsed < .75 ? Math.sin(this.elapsed * 35) * (.75 - this.elapsed) : 0;
    if (this.elapsed < wait) return;
    stepBanyanFigure(this, dt, pose);
  }

  start() {
    this.activeDay = this.day; this.elapsed = 0; this.whistled = false;
    this.gateRoute = null;
    const [[x, z], [nextX, nextZ]] = this.route;
    this.figure.group.position.set(x, 0, z);
    this.figure.group.rotation.y = Math.atan2(nextX - x, nextZ - z);
    if (this.shadowMaterial) {
      Object.assign(this.shadowMaterial, { opacity: 1, transparent: false, depthWrite: true, needsUpdate: true });
    }
    this.figure.group.visible = true;
    if (this.day === 22) this.roadCue();
    if (this.day !== 29) this.walkAway();
  }

  walkAway() {
    const [x, z] = this.route.at(-1);
    const [prevX, prevZ] = this.route.at(-2);
    this.figure.assignTask(x, z, Math.atan2(x - prevX, z - prevZ), false, this.route.slice(1, -1));
  }

  end(complete) {
    if (complete) this.finished.add(this.activeDay);
    this.figure.group.visible = false;
    this.activeDay = null;
  }

  prompt(pose) { return banyanPrompt(this, pose); }
  interact(key, pose, dialogue) { return interactWithBanyan(this, key, pose, dialogue); }
}
