import * as THREE from "three";
import { ContactShadowFactory } from "../ContactShadowFactory.js";

/**
 * Builds an articulated stylized 3D Vietnamese green pond frog ("Ech xanh") with pulsing throat sac,
 * glossy golden eyes, splayed forelimbs, and jointed hind legs for sitting, leaping, and swimming.
 */
export class PondFrogFactory {
  /** Creates a complete 3D pond frog mesh facing +Z with limb pivots stored in userData.limbs. */
  static createFrog(scale = 1.0) {
    const frog = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x3b9b42, roughness: 0.45 });
    const spotMat = new THREE.MeshStandardMaterial({ color: 0x1e5c26, roughness: 0.55 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xeef5a6, roughness: 0.6 });
    const irisMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });

    const body = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), skinMat);
    torso.scale.set(0.96, 0.72, 1.32); torso.position.set(0, 0.075, 0); torso.castShadow = true; body.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), bellyMat);
    belly.scale.set(0.90, 0.45, 1.15); belly.position.set(0, 0.048, 0.01); body.add(belly);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), skinMat);
    head.scale.set(1.08, 0.65, 1.05); head.position.set(0, 0.105, 0.105); head.castShadow = true; body.add(head);
    const throat = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), bellyMat);
    throat.scale.set(1.0, 0.55, 0.9); throat.position.set(0, 0.072, 0.115); body.add(throat);

    for (const [sx, sy, sz, sr] of [[-0.04, 0.14, -0.02, 0.025], [0.05, 0.135, -0.05, 0.022], [-0.03, 0.125, -0.09, 0.020]]) {
      const spot = new THREE.Mesh(new THREE.SphereGeometry(sr, 6, 5), spotMat);
      spot.scale.set(1.1, 0.45, 1.2); spot.position.set(sx, sy, sz); body.add(spot);
    }

    const leftArm = new THREE.Group(), rightArm = new THREE.Group();
    const leftHind = new THREE.Group(), rightHind = new THREE.Group();
    for (const [side, arm, hind] of [[-1, leftArm, leftHind], [1, rightArm, rightHind]]) {
      const brow = new THREE.Mesh(new THREE.SphereGeometry(0.030, 8, 8), skinMat); brow.position.set(side * 0.052, 0.155, 0.118);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), irisMat); iris.position.set(side * 0.056, 0.162, 0.128);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), pupilMat); pupil.position.set(side * 0.060, 0.165, 0.138);
      body.add(brow, iris, pupil);

      arm.position.set(side * 0.072, 0.075, 0.075);
      const fLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.095, 6), skinMat);
      fLeg.position.set(side * 0.022, -0.035, 0.02); fLeg.rotation.set(-0.35, 0, -side * 0.35);
      const fFoot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), skinMat); fFoot.scale.set(1.3, 0.32, 1.5); fFoot.position.set(side * 0.038, -0.068, 0.042);
      arm.add(fLeg, fFoot); body.add(arm);

      hind.position.set(side * 0.078, 0.065, -0.065);
      const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
      thigh.scale.set(0.68, 0.72, 1.55); thigh.position.set(side * 0.032, 0.0, 0.025); thigh.rotation.y = side * 0.32;
      const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.115, 6), skinMat);
      calf.position.set(side * 0.048, -0.022, -0.025); calf.rotation.x = 0.85;
      const web = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.085, 5), spotMat);
      web.scale.set(1.15, 0.25, 1.0); web.rotation.set(Math.PI / 2, 0, side * 0.25); web.position.set(side * 0.055, -0.054, 0.032);
      hind.add(thigh, calf, web); body.add(hind);
    }

    const shadowDisc = ContactShadowFactory.createDisc(0.18, 0.38, 0.006);
    frog.add(body, shadowDisc);
    frog.userData.limbs = { body, throat, leftArm, rightArm, leftHind, rightHind };
    frog.userData.shadowDisc = shadowDisc;
    frog.scale.setScalar(scale);
    return frog;
  }

  /** Poses the frog limbs cleanly for perched sitting, mid-air leap stretch, or breaststroke kick. */
  static pose(frog, mode, phase, crouch = 0) {
    const l = frog.userData.limbs; if (!l) return;
    if (frog.userData.shadowDisc) frog.userData.shadowDisc.visible = mode === "sitting";
    l.throat.scale.setScalar(1.0 + Math.sin(phase * 3.2) * 0.12);
    if (mode === "sitting" || mode === "crouch") {
      l.body.position.y = -crouch * 0.025; l.body.rotation.x = crouch * 0.35;
      l.leftHind.rotation.set(0, 0, 0); l.rightHind.rotation.set(0, 0, 0);
      l.leftArm.rotation.set(0, 0, 0); l.rightArm.rotation.set(0, 0, 0);
    } else if (mode === "jumping_in" || mode === "jumping_out") {
      l.body.position.y = 0; l.body.rotation.x = -0.22;
      l.leftHind.rotation.set(0.95, 0, -0.14); l.rightHind.rotation.set(0.95, 0, 0.14);
      l.leftArm.rotation.set(-0.5, 0, 0); l.rightArm.rotation.set(-0.5, 0, 0);
    } else {
      const kick = Math.max(0, Math.sin(phase * 4.4));
      l.body.position.y = 0; l.body.rotation.x = -0.08;
      l.leftHind.rotation.set(0.5 + kick * 0.85, 0, -0.22 - kick * 0.28);
      l.rightHind.rotation.set(0.5 + kick * 0.85, 0, 0.22 + kick * 0.28);
      l.leftArm.rotation.set(0.25, 0, -0.35); l.rightArm.rotation.set(0.25, 0, 0.35);
    }
  }
}
