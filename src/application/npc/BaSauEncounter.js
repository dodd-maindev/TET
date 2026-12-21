import { readDialogue } from "../../domain/dialogue/scene.js";
import * as THREE from "three";
import { NpcCharacterAgent } from "./NpcCharacterAgent.js";
import { FurnitureEntity } from "../../domain/entity/StructureEntity.js";

/** Day 22 chè stall near the banyan by the village gate. */
export class BaSauEncounter {
  constructor(scene, physicsWorld) {
    this.npc = new NpcCharacterAgent({
      id: "ba-sau-22", name: "Bà Sáu", role: "vendor", propType: "none",
      avatar: "cozy-family", cozyModel: "ba_sau",
      homePos: [-12.2, 0, -56.7], greetPos: [-12.2, 0, -56.7], scene,
    });
    this.npc.state = "busy";
    this.npc.currentChoreAnim = "arrange";
    this.npc.group.rotation.y = Math.PI / 2;
    this.stall = new THREE.Group();
    this.stall.position.set(-11.52, 0, -56.7);
    const wood = new THREE.MeshLambertMaterial({ color: 0x71472c });
    const box = (x, y, z, w, h, d) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood);
      mesh.position.set(x, y, z);
      this.stall.add(mesh);
      return mesh;
    };
    box(0, .36, 0, .52, .72, 1.1).userData.solidCollider = true;
    box(0, .75, 0, .62, .07, 1.25);
    const porcelain = new THREE.MeshLambertMaterial({ color: 0xf4e8cc });
    const closingCloth = new THREE.Mesh(new THREE.BoxGeometry(.36, .022, .31),
      new THREE.MeshLambertMaterial({ color: 0x9a755c }));
    closingCloth.position.set(0, .805, -.30);
    this.stall.add(closingCloth);
    // Washed bowls are turned over and gathered at one end for closing.
    for (let i = 0; i < 3; i++) {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.10, .057, .075, 16), porcelain);
      bowl.position.set(0, .824 + i * .026, .31);
      bowl.rotation.z = Math.PI;
      this.stall.add(bowl);
    }
    scene.add(this.stall);
    new FurnitureEntity({ id: "ba-sau-stall", domain: "outdoor", meshRoot: this.stall }).attachPhysics(physicsWorld);
  }

  talk(dialogue) {
    this.npc.beginConversation();
    const lines = readDialogue("22.sau");
    dialogue.startDialogue(lines, () => {
      this.npc.endConversation();
      this.npc.choreYaw = Math.PI / 2;
    });
  }
}
