import { Box3, Frustum, Matrix4, Sphere, Vector3 } from "three";
import { filterInstances, restoreInstances } from "./VisibleInstances.js";

export const VIEW_RADIUS = 48;

/** Shared gameplay view. Three.js updates matrices before the scene's render callback. */
export class PlayerView {
  constructor() {
    this.frustum = new Frustum(); this.clip = new Matrix4(); this.center = new Vector3();
    this.sphere = new Sphere(); this.box = new Box3(); this.viewRadius = VIEW_RADIUS;
    this.hidden = []; this.masks = []; this.batches = [];
    this._origBeforeRender = null; this._env = null; this._scene = null; this._player = null;
    this._onBeforeRender = (...args) => {
      this._origBeforeRender.apply(this._scene, args); this.restore();
      const sh = this._env.renderer.shadowMap, p = this._player;
      this.apply(this._scene, this._cam, p?.parent === this._scene ? p : null, sh.enabled && (sh.needsUpdate || sh.autoUpdate));
    };
    this.visit = (obj) => {
      if (!obj.frustumCulled || !obj.layers.test(this.camera.layers)) return;
      if (obj.isSprite) {
        const p = this.sphere.center.setFromMatrixPosition(obj.matrixWorld), sr = this.viewRadius * 0.58;
        if ((p.x - this.center.x) ** 2 + (p.z - this.center.z) ** 2 > sr * sr) this.hide(obj);
        return;
      }
      if (!obj.isMesh && !obj.isLine && !obj.isPoints) return;
      if (obj.isInstancedMesh) {
        if (!obj.count) return;
        if (!obj.boundingSphere) obj.computeBoundingSphere();
        const s = this.sphere.copy(obj.boundingSphere).applyMatrix4(obj.matrixWorld);
        if (!this.inRadius(s)) return this.hide(obj);
        if (obj.castShadow || obj.userData?.skipInstanceFilter || obj.count <= 48) {
          if (!(this.shadow && obj.castShadow) && !this.frustum.intersectsSphere(s)) this.hide(obj);
          return;
        }
        return filterInstances(obj, this);
      }
      const g = obj.geometry;
      if (obj.isSkinnedMesh && !obj.boundingSphere) return;
      if (!g.boundingSphere) g.computeBoundingSphere();
      const s = this.sphere.copy(obj.boundingSphere ?? g.boundingSphere).applyMatrix4(obj.matrixWorld);
      if (!this.inRadius(s)) return this.hide(obj);
      if (this.shadow && obj.castShadow) return;
      if (!this.frustum.intersectsSphere(s)) return this.hide(obj);
      if (s.radius > 3 && g.boundingBox && !obj.isSkinnedMesh &&
          !this.frustum.intersectsBox(this.box.copy(g.boundingBox).applyMatrix4(obj.matrixWorld))) this.hide(obj);
    };
  }

  /** Tests horizontal distance using full radius for landmarks (>=3.5m) and 0.62x for smaller props. */
  inRadius(s) {
    const eff = s.radius >= 3.5 ? this.viewRadius : this.viewRadius * 0.62;
    const x = this.center.x - s.center.x, z = this.center.z - s.center.z;
    return x * x + z * z <= (eff + s.radius) ** 2;
  }

  /** Returns true when an instanced batch sphere fits entirely inside radius and all 6 frustum planes. */
  containsBatch(s) {
    const lim = (s.radius >= 3.5 ? this.viewRadius : this.viewRadius * 0.62) - s.radius;
    if (lim <= 0) return false;
    const x = this.center.x - s.center.x, z = this.center.z - s.center.z;
    if (x * x + z * z > lim * lim) return false;
    for (let i = 0, pl = this.frustum.planes; i < 6; i += 1) if (pl[i].distanceToPoint(s.center) < s.radius) return false;
    return true;
  }

  intersects(s) { return this.inRadius(s) && this.frustum.intersectsSphere(s); }

  hide(obj) { this.hidden.push(obj); this.masks.push(obj.layers.mask); obj.layers.mask = 0; }

  apply(scene, camera, player, shadow) {
    this.camera = camera; this.shadow = shadow;
    if (player) this.center.setFromMatrixPosition(player.matrixWorld);
    else this.center.setFromMatrixPosition(camera.matrixWorld);
    this.frustum.setFromProjectionMatrix(this.clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    scene.traverseVisible(this.visit);
  }

  restore() {
    for (const mesh of this.batches) restoreInstances(mesh);
    for (let i = 0; i < this.hidden.length; i++) this.hidden[i].layers.mask = this.masks[i];
    this.batches.length = this.hidden.length = this.masks.length = 0;
  }

  render(env, scene, camera, dt) {
    const original = scene.onBeforeRender;
    const enabled = camera.isPerspectiveCamera && !env.wideView;
    this.viewRadius = env.viewRadius || VIEW_RADIUS;
    if (enabled) {
      this._origBeforeRender = original; this._env = env; this._scene = scene; this._cam = camera;
      this._player = env.viewPlayer?.(); scene.onBeforeRender = this._onBeforeRender;
    }
    try { env.postProcessor.render(scene, camera, dt); }
    finally {
      scene.onBeforeRender = original; this._origBeforeRender = this._env = this._scene = this._cam = this._player = null;
      this.restore();
    }
  }
}
