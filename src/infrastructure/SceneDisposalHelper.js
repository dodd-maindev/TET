/**
 * Safely disposes retired Three.js interior scenes (geometries, materials, and textures) to prevent VRAM leaks.
 */
export class SceneDisposalHelper {
  /** Disposes all GPU resources in a scene except a preserved object (e.g. the player VRM). */
  static disposeScene(scene, preserveObject = null) {
    if (!scene) return;
    const preserved = new Set();
    if (preserveObject) preserveObject.traverse((o) => preserved.add(o));
    const disposedMats = new Set();
    scene.traverse((obj) => {
      if (preserved.has(obj) || !obj.isMesh) return;
      obj.geometry?.dispose?.();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat || disposedMats.has(mat)) continue;
        disposedMats.add(mat);
        for (const key of ["map", "emissiveMap", "normalMap", "roughnessMap"]) {
          if (mat[key]?.isCanvasTexture) mat[key].dispose();
        }
        mat.dispose?.();
      }
    });
  }
}
