import * as THREE from "three";
import { FurnitureEntity } from "../domain/entity/StructureEntity.js";

/** Builds the low stone, unfinished chè serving and folded calendar pinwheel. */
export function createBanyanEvidence(scene, world, { x, z }) {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  scene.add(root);
  const stone = new THREE.Mesh(new THREE.CylinderGeometry(.40, .51, .31, 7),
    new THREE.MeshLambertMaterial({ color: 0x75736d }));
  stone.scale.z = .80;
  stone.position.y = .155;
  root.add(stone);
  new FurnitureEntity({ id: "banyan-stone", domain: "outdoor", meshRoot: stone }).attachPhysics(world);
  const bowl = new THREE.Group();
  const porcelain = new THREE.Mesh(new THREE.CylinderGeometry(.12, .066, .078, 16),
    new THREE.MeshLambertMaterial({ color: 0xffe8cd }));
  porcelain.position.set(-.12, .35, 0);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(.101, 16), new THREE.MeshLambertMaterial({ color: 0xa16638 }));
  tea.position.set(-.12, .392, 0); tea.rotation.x = -Math.PI / 2;
  bowl.add(porcelain, tea);
  const bronze = new THREE.MeshStandardMaterial({ color: 0xb99752, roughness: .51, metalness: .38 });
  for (const [cx, cz] of [[.07, .068], [.13, .022], [.182, .075]]) {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, .008, 12), bronze);
    coin.position.set(cx, .316, cz); bowl.add(coin);
  }
  const pinwheel = new THREE.Group();
  const paper = new THREE.MeshLambertMaterial({ color: 0xeddcba, side: THREE.DoubleSide });
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .32, 6), bronze);
  stick.position.y = -.105; pinwheel.add(stick);
  for (let i = 0; i < 4; i++) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([0,0,0, .135,.075,0, .07,-.06,.026], 3));
    geometry.computeVertexNormals();
    const blade = new THREE.Mesh(geometry, paper);
    blade.rotation.z = i * Math.PI / 2; pinwheel.add(blade);
  }
  const ink = new THREE.Mesh(new THREE.TorusGeometry(.020, .003, 5, 12), new THREE.MeshBasicMaterial({ color: 0xa53630 }));
  ink.position.set(.075, .006, .016); pinwheel.add(ink);
  pinwheel.position.set(.055, .59, .02); pinwheel.rotation.y = Math.PI / 3;
  pinwheel.visible = false;
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(.048, .087, .095, 12), bronze);
  bell.position.set(.03, .365, .03); bell.visible = false;
  const lamp = new THREE.Group();
  lamp.position.set(.23, .31, -.11);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(.038, .056, .043, 10), bronze);
  lampBase.position.y = .022;
  const glass = new THREE.Mesh(new THREE.SphereGeometry(.041, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0xffb757 }));
  glass.scale.y = 1.55;
  glass.position.y = .105;
  lamp.add(lampBase, glass);
  root.add(bowl, pinwheel, bell, lamp);
  return { bowl, pinwheel, bell };
}
