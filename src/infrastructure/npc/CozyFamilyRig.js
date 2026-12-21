import { fitVillagerLayers } from "./VillagerLayers.js";
import { loadCrowdIndices } from "./CrowdIndices.js";
import { createCrowdDetail } from "./CrowdDetail.js";
import { GarmentCloth } from "./GarmentCloth.js";
import { FamilyPose } from "./FamilyPose.js";
import { FabricMaterialLibrary } from "./FabricMaterialLibrary.js";
import { CharacterWardrobeService } from "./CharacterWardrobeService.js";
import { CozyNpcPaletteHelper } from "./CozyNpcPaletteHelper.js";
import { sampleSpeech } from "../../domain/DialogueSpeech.js";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const zAxis = new THREE.Vector3(0, 0, 1);
const templates = new Map();

// The existing chore controllers rotate downward-facing limbs. Convert their
// local rotations to the Blender rig's T-pose, preserving each bone's roll.
export class CozyFamilyRig {
  static async attach(npc, shadows) {
    const cfg = CozyNpcPaletteHelper.resolveConfig(npc);
    if (!cfg) return;
    if (!templates.has(cfg.url)) {
      templates.set(cfg.url, new GLTFLoader().loadAsync(cfg.url).catch(error => {
        templates.delete(cfg.url);
        throw error;
      }));
    }
    const crowd = npc.cozyModel && /^(shop-|d23-)/.test(npc.id);
    const [template, indices] = await Promise.all([templates.get(cfg.url), crowd ? loadCrowdIndices() : null]);
    const model = clone(template.scene);
    if (crowd && npc.cozyModel === "villager_woman") fitVillagerLayers(model);
    const rig = new CozyFamilyRig(model, npc.limbs, shadows && !npc.disableShadows, cfg.role, cfg.enableCloth);
    CozyNpcPaletteHelper.applyPalette(model, npc);
    if (npc.tearsGroup) {
      const headBone = model.getObjectByName("head");
      if (headBone) { npc.tearsGroup.position.set(0, 0.125, 0.005); headBone.add(npc.tearsGroup); }
    }
    if (crowd) rig.updateDetail = createCrowdDetail(model, indices);
    model.scale.setScalar(cfg.scale);
    npc.applyLimbPose(npc.state === "walking_task" || npc.state === "walking_indoor");
    rig.sync(npc);
    npc.stylizedRoot.visible = false;
    // The live grip sockets are already on the GLB. Only local proxy rotations drive this rig.
    if (crowd) npc.stylizedRoot.removeFromParent();
    npc.group.add(model);
    npc.familyRig = rig;
  }

  constructor(model, limbs, shadows, role = "", enableCloth = true) {
    this.model = model;
    this.links = [];
    this.faces = [];
    this.speech = { AA: 0, OU: 0, EE: 0 };
    model.updateMatrixWorld(true);
    model.traverse(mesh => {
      if (!mesh.isSkinnedMesh) return;
      FabricMaterialLibrary.applyToMesh(mesh, role);
      mesh.castShadow = shadows;
      mesh.userData.isDynamicCharacterShadow = true;
      // Whole-body envelope includes outstretched arms, bowed poses and seated legs.
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.65).applyMatrix4(mesh.matrixWorld.clone().invert());
      mesh.frustumCulled = true;
      if (mesh.morphTargetInfluences) this.faces.push(mesh);
    });
    const rest = node => node.getWorldQuaternion(new THREE.Quaternion());
    const link = (name, source, before = new THREE.Quaternion(), after = new THREE.Quaternion()) => {
      const bone = model.getObjectByName(name);
      const pre = rest(bone.parent).invert().multiply(before);
      const post = after.clone().multiply(rest(bone));
      this.links.push({ bone, source, pre, post });
    };
    link("head", limbs.head);
    for (const [side, sign] of [["left", 1], ["right", -1]]) {
      const down = new THREE.Quaternion().setFromAxisAngle(zAxis, -sign * Math.PI / 2);
      link(side + "UpperArm", limbs[side + "Arm"], undefined, down);
      link(side + "LowerArm", limbs[side + "Elbow"], down.clone().invert(), down);
      link(side + "UpperLeg", limbs[side + "Leg"]);
      link(side + "LowerLeg", limbs[side + "Knee"]);
    }
    this.front = new THREE.Object3D();
    this.back = new THREE.Object3D();
    this.hem = new THREE.Object3D();
    this.rearHem = new THREE.Object3D();
    link("panelFront", this.front);
    link("panelBack", this.back);
    link("hemFront", this.hem);
    link("hemBack", this.rearHem);
    this.rearPanel = model.getObjectByName("panelBack");

    // Keep the same sockets when a chore swaps its prop after the GLB loads.
    for (const [side, sign] of [["left", 1], ["right", -1]]) {
      const hand = model.getObjectByName(side + "Hand");
      const grip = limbs[side + "Grip"];
      const basis = rest(hand).invert();
      grip.position.set(sign * 0.055, 0, 0.025).applyQuaternion(basis);
      grip.quaternion.copy(basis).multiply(new THREE.Quaternion().setFromAxisAngle(zAxis, sign * Math.PI / 2));
      hand.add(grip);
    }
    this.cloth = enableCloth ? new GarmentCloth(model) : null;
    this.wardrobe = new CharacterWardrobeService(model, role, shadows);
    this.pose = new FamilyPose(model, limbs);
    this.blend = [...this.links.map(link => link.bone), this.pose.spine, this.pose.left.hand, this.pose.right.hand,
      ...this.pose.left.fingers.map(f => f.bone), ...this.pose.right.fingers.map(f => f.bone),
      limbs.leftGrip, limbs.rightGrip]
      .map(node => ({ node, previous: new THREE.Quaternion(), start: new THREE.Quaternion() }));

  }

  // Blend from a fixed snapshot. A second sync during a scripted activity
  // must not advance the transition twice in one frame.
  transition(npc) {
    const key = [npc.state, npc.isWalking, npc.isSeated, npc.currentChoreAnim, npc.isTalkingFlag, npc.conversationPose].join("/");
    if (this.lastPose !== key) {
      this.duration = this.lastPose == null ? 0 : this.wasSeated !== npc.isSeated ? 0.38 : 0.2;
      this.started = npc.elapsed;
      this.lastPose = key;
      this.wasSeated = npc.isSeated;
      this.startHeight = this.previousHeight;
      for (const part of this.blend) part.start.copy(part.previous);
    }
    const k = this.duration ? THREE.MathUtils.smoothstep(npc.elapsed - this.started, 0, this.duration) : 1;
    if (k < 1) this.model.position.y = THREE.MathUtils.lerp(this.startHeight, this.model.position.y, k);
    this.previousHeight = this.model.position.y;
    for (const { node, previous, start } of this.blend) {
      if (k < 1) node.quaternion.slerp(start, 1 - k);
      previous.copy(node.quaternion);
    }
  }

  sync(npc) {
    const { isSeated, elapsed, limbs } = npc;
    this.model.rotation.copy(npc.stylizedRoot.rotation);
    const crouch = !isSeated && !npc.isWalking && !npc.conversationPose && npc.currentChoreAnim === "wipe" && npc.workHeight < 0.6;
    const g = !isSeated && !crouch ? npc._gait : null;
    this.model.position.x = g ? g.swayX : 0;
    this.model.position.y = isSeated ? npc.seatHeight - 0.76 * this.model.scale.y : crouch ? -0.11 : (g ? g.bobY : 0);
    const legFwd = Math.min(limbs.leftLeg.rotation.x, limbs.rightLeg.rotation.x);
    const legBack = Math.max(limbs.leftLeg.rotation.x, limbs.rightLeg.rotation.x);
    const hasCloth = Boolean(this.cloth?.flaps.length);
    this.front.rotation.x = isSeated ? (hasCloth ? -1.08 : 0) : (hasCloth && legFwd < -0.02 ? legFwd * 0.85 : 0);
    this.hem.rotation.x = isSeated ? 1.05 : (legFwd < -0.02 ? -legFwd * 0.35 : 0);
    this.back.rotation.x = isSeated ? (hasCloth ? 0.55 : 0.08) : (legBack > 0.02 ? legBack * (hasCloth ? 0.85 : 1.18) : 0);
    this.rearHem.rotation.x = isSeated ? 0.35 : (legBack > 0.02 ? -legBack * 0.35 : 0);
    const dt = Math.max(0, elapsed - (this.lastClothTime ?? elapsed));
    this.rearPanel.scale.y = THREE.MathUtils.lerp(this.rearPanel.scale.y, 1, this.lastClothTime == null ? 1 : 1-Math.exp(-dt*12));
    this.lastClothTime = elapsed;
    if (crouch) {
      limbs.leftLeg.rotation.x = limbs.rightLeg.rotation.x = -0.55;
      limbs.leftKnee.rotation.x = limbs.rightKnee.rotation.x = 1.10;
    }
    if (npc.lookYaw) limbs.head.rotation.y = npc.lookYaw * 0.35;
    for (const { bone, pre, source, post } of this.links) {
      bone.quaternion.copy(pre).multiply(source.quaternion).multiply(post);
    }
    this.pose.apply(npc);
    this.transition(npc);
    this.cloth?.update(npc);
    sampleSpeech(npc, this.speech);
    for (const mesh of this.faces) {
      const { morphTargetDictionary: keys, morphTargetInfluences: values } = mesh;
      values[keys.Blink] = Math.max(0, 1 - Math.abs(elapsed % 4.37 - 0.1) * 10);
      values[keys.AA] = this.speech.AA;
      values[keys.OU] = this.speech.OU;
      values[keys.EE] = this.speech.EE;
      values[keys.Smile] = npc.state === "greeting" ? 1 - this.speech.AA - this.speech.OU - this.speech.EE : 0;
    }
  }
}
