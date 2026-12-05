import * as THREE from "three";
import { CayNeuEarthAltarFactory } from "./CayNeuEarthAltarFactory.js";

const STAKE_ANGLES = [0.35, -1.75, 2.25];
const UP = new THREE.Vector3(0, 1, 0);

/**
 * Builds ground-level ceremonial Tet Cay Neu props: packed earth mound, 3 anchored bamboo stakes
 * with taut guy ropes, hand-sprinkled white lime powder markings, and the Earth-Deity tray.
 */
export class CayNeuBaseRitualFactory {
  /** Paints an organic hand-sprinkled white lime powder circle and outward bow-and-arrow. */
  static createLimePowderTexture() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 512;
    const ctx = c.getContext("2d"), dot = (x, y, r, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(248, 250, 252, ${a})`); g.addColorStop(0.55, `rgba(241, 245, 249, ${a * 0.55})`); g.addColorStop(1, "rgba(248, 250, 252, 0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    };
    const sprinkle = (x1, y1, x2, y2, steps, spread) => {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps, jx = Math.sin(i * 19.3) * spread, jy = Math.cos(i * 23.7) * spread;
        dot(x1 + (x2 - x1) * u + jx, y1 + (y2 - y1) * u + jy, 5.5 + (i % 4) * 1.8, 0.36);
        dot(x1 + (x2 - x1) * u - jy * 0.8, y1 + (y2 - y1) * u + jx * 0.8, 9.5, 0.12);
      }
    };
    for (let i = 0; i < 240; i++) {
      const a = (i / 240) * Math.PI * 2, r = 148 + Math.sin(i * 5.7) * 5.5 + Math.cos(i * 11.3) * 3.5;
      dot(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 7 + (i % 3) * 2.2, 0.32);
      if (i % 3 === 0) dot(256 + Math.cos(a) * (r + (i % 2 ? 12 : -11)), 256 + Math.sin(a) * (r + (i % 2 ? -9 : 11)), 4.5, 0.14);
    }
    for (let i = 0; i <= 56; i++) {
      const a = Math.PI * 1.18 + (i / 56) * Math.PI * 0.64, r = 92 + Math.sin(i * 4.1) * 3;
      dot(256 + Math.cos(a) * r, 180 + Math.sin(a) * r, 6.2, 0.34);
    }
    sprinkle(256, 152, 256, 46, 52, 4.5);
    sprinkle(256, 40, 232, 68, 22, 3.8);
    sprinkle(256, 40, 280, 68, 22, 3.8);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
  }

  /** Attaches base mound, 3 guy stakes/ropes, powdery lime markings, and Earth-Deity offering stand. */
  static build(root, erected) {
    const soil = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.94 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0x3b2313, roughness: 0.96 });
    const stakeMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.75 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.88 });
    const guideMat = new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });

    const baseMound = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 0.14, 16), soil);
    baseMound.position.y = 0.07; root.add(baseMound);
    const baseCollar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 16), collarMat);
    baseCollar.rotation.x = Math.PI / 2; baseCollar.position.y = 0.14; root.add(baseCollar);

    const anchor = new THREE.Vector3(0, 2.15, 0);
    const guyStakes = STAKE_ANGLES.map((ang, idx) => {
      const sx = Math.cos(ang) * 0.88, sz = Math.sin(ang) * 0.88;
      const stakePivot = new THREE.Group(); stakePivot.position.set(sx, 0, sz); stakePivot.rotation.y = -ang;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.034, 0.56, 8), stakeMat); post.position.set(0.05, 0.22, 0); post.rotation.z = -0.22; stakePivot.add(post);
      const hitRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.21, 18), guideMat); hitRing.rotation.x = -Math.PI / 2; hitRing.position.y = 0.04; hitRing.visible = false; stakePivot.add(hitRing);
      const hitTarget = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 10), new THREE.MeshBasicMaterial({ visible: false })); hitTarget.position.y = 0.32; stakePivot.add(hitTarget);
      root.add(stakePivot);

      const knot = new THREE.Vector3(sx, 0.34, sz), diff = new THREE.Vector3().subVectors(anchor, knot);
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, diff.length(), 6), ropeMat);
      rope.position.copy(knot).addScaledVector(diff, 0.5); rope.quaternion.setFromUnitVectors(UP, diff.clone().normalize()); rope.visible = erected; root.add(rope);
      return { idx, stakePivot, post, rope, hitRing, hitTarget, tied: erected };
    });

    const limeMat = new THREE.MeshStandardMaterial({ map: this.createLimePowderTexture(), transparent: true, opacity: erected ? 0.94 : 0, roughness: 0.98, depthWrite: false });
    const limeGroup = new THREE.Group(); limeGroup.position.y = 0.018; limeGroup.visible = erected;
    const limeSheet = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), limeMat); limeSheet.rotation.x = -Math.PI / 2; limeGroup.add(limeSheet);
    const limeRingGuide = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.09, 32), guideMat); limeRingGuide.rotation.x = -Math.PI / 2; limeRingGuide.position.y = 0.025; limeRingGuide.visible = false; root.add(limeRingGuide);
    const limeHitTarget = new THREE.Mesh(new THREE.CircleGeometry(1.22, 24), new THREE.MeshBasicMaterial({ visible: false })); limeHitTarget.rotation.x = -Math.PI / 2; limeHitTarget.position.y = 0.03; root.add(limeHitTarget);
    root.add(limeGroup);

    const earthAltarGroup = CayNeuEarthAltarFactory.build(erected);
    root.add(earthAltarGroup);
    return { baseMound, guyStakes, limeGroup, limeMat, limeRingGuide, limeHitTarget, earthAltarGroup };
  }
}
