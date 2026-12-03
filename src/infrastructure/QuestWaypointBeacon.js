import * as THREE from "three";

/**
 * Renders a glowing golden 3D quest beacon (vertical light beam, bobbing diamond, ground ring).
 */
export class QuestWaypointBeacon {
  /** Builds the 3D beacon group and adds it to the Tet Village scene. */
  constructor(scene) {
    this.group = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfde047, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide,
    });
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.55, 22, 12, 1, true), beamMat);
    this.beam.position.y = 11;
    this.group.add(this.beam);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.05, 24), ringMat);
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.16;
    this.group.add(this.ring);

    const gemMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    this.diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), gemMat);
    this.diamond.position.y = 3.6;
    this.group.add(this.diamond);

    this.elapsed = 0;
    scene.add(this.group);
  }

  /** Positions the beacon at a world (x, z) target or hides it if null. */
  setTarget(target) {
    this.group.visible = Boolean(target);
    if (target) this.group.position.set(target.x, 0, target.z);
  }

  /** Animates the floating diamond rotation, bobbing height, and pulsing ground ring. */
  update(dt) {
    if (!this.group.visible) return;
    this.elapsed += dt;
    this.diamond.rotation.y += dt * 1.9;
    this.diamond.position.y = 3.5 + Math.sin(this.elapsed * 3.0) * 0.35;
    const pulse = 1 + Math.sin(this.elapsed * 3.5) * 0.14;
    this.ring.scale.set(pulse, pulse, 1);
  }
}
