import * as THREE from "three";

/**
 * Renders a subtle, softly glowing golden dashed trail along the ground from the player's feet to the active quest target.
 */
export class QuestWaypointBeacon {
  /** Builds the instanced ground-dash trail and soft destination ring (no vertical sky beam). */
  constructor(scene) {
    this.target = null; this.elapsed = 0; this.maxDashes = 40;
    this.dummy = new THREE.Object3D();
    const dashGeo = new THREE.PlaneGeometry(0.16, 0.62); dashGeo.rotateX(-Math.PI / 2);
    const dashMat = new THREE.MeshBasicMaterial({
      color: 0xfde047, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide,
    });
    this.dashes = new THREE.InstancedMesh(dashGeo, dashMat, this.maxDashes);
    this.dashes.renderOrder = 12; this.dashes.userData.noCollide = true; this.dashes.userData.noBatch = true;
    this.dashes.frustumCulled = false; this.dashes.visible = false;
    scene.add(this.dashes);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.88, 24), ringMat);
    this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = 0.14; this.ring.visible = false;
    this.ring.renderOrder = 12; this.ring.userData.noCollide = true; this.ring.userData.noBatch = true;
    scene.add(this.ring);
  }

  /** Sets the active quest target { x, z } or hides the trail when null. */
  setTarget(target) {
    this.target = target;
    this.dashes.visible = Boolean(target); this.ring.visible = Boolean(target);
    if (target) this.ring.position.set(target.x, 0.14, target.z);
  }

  /** Updates the softly flowing dashed ground trail from the player's feet to the destination. */
  update(dt, playerPose = null) {
    if (!this.target || !playerPose) { this.dashes.visible = false; return; }
    this.elapsed += dt;
    const dx = this.target.x - playerPose.x, dz = this.target.z - playerPose.z, total = Math.hypot(dx, dz);
    if (total < 2.2) { this.dashes.visible = false; this.ring.visible = true; return; }
    this.dashes.visible = true; this.ring.visible = true;

    const dirX = dx / total, dirZ = dz / total, yaw = Math.atan2(dirX, dirZ);
    const spacing = 1.65, flow = (this.elapsed * 1.1) % spacing;
    let count = 0;
    for (let d = 1.5 + flow; d < total - 1.2 && count < this.maxDashes; d += spacing) {
      this.dummy.position.set(playerPose.x + dirX * d, 0.14, playerPose.z + dirZ * d);
      this.dummy.rotation.set(0, yaw, 0);
      const edgeFade = Math.min(1, (d - 1.2) / 2.0) * Math.min(1, (total - d) / 2.5);
      this.dummy.scale.setScalar(0.55 + edgeFade * 0.45);
      this.dummy.updateMatrix();
      this.dashes.setMatrixAt(count++, this.dummy.matrix);
    }
    this.dashes.count = count;
    this.dashes.instanceMatrix.needsUpdate = true;
    const pulse = 1 + Math.sin(this.elapsed * 2.6) * 0.10;
    this.ring.scale.set(pulse, pulse, 1);
  }
}
