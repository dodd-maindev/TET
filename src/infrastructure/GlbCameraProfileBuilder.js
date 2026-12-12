import * as THREE from "three";

/**
 * Extracts vertical elliptical cylinder slices from normalized GLB trees/props so
 * the Third-Person camera avoids trunks, flared roots, and dense canopies.
 */
export class GlbCameraProfileBuilder {
  /** Builds vertical elliptical collider bands in wrapper local space across the GLB height. */
  static buildSlices(wrapper, root, trunkRadius = 0, sliceCount = 4) {
    wrapper.updateMatrixWorld(true);
    const invWrapper = new THREE.Matrix4().copy(wrapper.matrixWorld).invert();
    const bounds = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    bounds.getSize(size);
    if (size.y < 0.8) return [];

    const minY = bounds.min.y;
    const bandH = size.y / sliceCount;
    const bands = Array.from({ length: sliceCount }, () => ({
      minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity, cxList: [], czList: [], count: 0,
    }));
    const v = new THREE.Vector3();
    const toWrapper = new THREE.Matrix4();

    root.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry?.attributes?.position) return;
      const pos = obj.geometry.attributes.position;
      const stride = Math.max(1, Math.floor(pos.count / 3500));
      toWrapper.multiplyMatrices(invWrapper, obj.matrixWorld);
      for (let i = 0; i < pos.count; i += stride) {
        v.fromBufferAttribute(pos, i).applyMatrix4(toWrapper);
        const k = Math.max(0, Math.min(sliceCount - 1, Math.floor((v.y - minY) / bandH)));
        const b = bands[k];
        if (v.x < b.minX) b.minX = v.x; if (v.x > b.maxX) b.maxX = v.x;
        if (v.z < b.minZ) b.minZ = v.z; if (v.z > b.maxZ) b.maxZ = v.z;
        b.cxList.push(v.x); b.czList.push(v.z); b.count += 1;
      }
    });

    const slices = [];
    for (let k = 0; k < sliceCount; k += 1) {
      const b = bands[k];
      if (b.count === 0) continue;
      const cx = (b.minX + b.maxX) * 0.5, cz = (b.minZ + b.maxZ) * 0.5;
      let rx = Math.max(0.28, (b.maxX - b.minX) * 0.5 * 0.94);
      let rz = Math.max(0.28, (b.maxZ - b.minZ) * 0.5 * 0.94);
      if (k === 0 && trunkRadius > 0 && b.count >= 20) {
        const dx = b.cxList.map((x) => Math.abs(x - cx)).sort((a, c) => a - c);
        const dz = b.czList.map((z) => Math.abs(z - cz)).sort((a, c) => a - c);
        const idx = Math.floor(b.count * 0.90);
        rx = Math.max(trunkRadius, Math.min(rx, dx[idx] * 0.98));
        rz = Math.max(trunkRadius, Math.min(rz, dz[idx] * 0.98));
      } else if (k === 0 && trunkRadius > 0) {
        rx = Math.max(rx, trunkRadius); rz = Math.max(rz, trunkRadius);
      }
      slices.push({ minY: minY + k * bandH, maxY: minY + (k + 1) * bandH, cx, cz, rx, rz, isFoliage: k > 0 });
    }
    return slices;
  }
}
