import * as THREE from "three";

const MAT_CACHE = new Map();
let sharedRadialTex = null;

/** Creates soft cached radial contact shadow discs & sun-aligned dynamic character shadows. */
export class ContactShadowFactory {
  /** Returns a shared 128px radial alpha CanvasTexture for smooth ground shadow discs. */
  static getRadialTexture() {
    if (sharedRadialTex) return sharedRadialTex;
    if (typeof document !== "undefined") {
      const c = document.createElement("canvas"); c.width = 128; c.height = 128;
      const ctx = c.getContext?.("2d");
      if (ctx) {
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
        grad.addColorStop(0.0, "rgba(28, 18, 10, 1.0)");
        grad.addColorStop(0.55, "rgba(28, 18, 10, 0.55)");
        grad.addColorStop(1.0, "rgba(28, 18, 10, 0.0)");
        ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
        sharedRadialTex = new THREE.CanvasTexture(c);
        sharedRadialTex.colorSpace = THREE.SRGBColorSpace;
        return sharedRadialTex;
      }
    }
    sharedRadialTex = new THREE.DataTexture(new Uint8Array([28, 18, 10, 180]), 1, 1);
    sharedRadialTex.needsUpdate = true;
    return sharedRadialTex;
  }

  /** Returns a cached transparent MeshBasicMaterial keyed by shadow opacity for clean batching. */
  static getSharedMaterial(opacity = 0.48) {
    const key = opacity.toFixed(2);
    if (!MAT_CACHE.has(key)) {
      MAT_CACHE.set(key, new THREE.MeshBasicMaterial({
        map: this.getRadialTexture(), transparent: true, opacity, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      }));
    }
    return MAT_CACHE.get(key);
  }

  /** Builds a batchable horizontal radial shadow disc placed beneath props, boats, and NPCs. */
  static createDisc(radius = 0.4, opacity = 0.48, y = 0.016) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), this.getSharedMaterial(opacity));
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = y; mesh.renderOrder = 3;
    return mesh;
  }

  /** Builds a 2-part dynamic character ground shadow (contact disc + sun-angled directional streak). */
  static createCharacterShadow() {
    const group = new THREE.Group();
    group.userData.isCharacterContactShadow = true;
    const disc = this.createDisc(0.42, 0.48, 0.016);
    const sunYaw = Math.atan2(-54, -38);
    const cast = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.48), this.getSharedMaterial(0.32));
    cast.rotation.order = "YXZ";
    cast.rotation.set(-Math.PI / 2, sunYaw, 0);
    cast.position.set(Math.sin(sunYaw) * 0.46, 0.015, Math.cos(sunYaw) * 0.46);
    cast.renderOrder = 3;
    cast.userData.isFakeCastStreak = true;
    group.add(disc, cast);
    return group;
  }
}
