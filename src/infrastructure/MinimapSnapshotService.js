import {mapExtent} from "../domain/day24/Cemetery.js";
import * as THREE from "three";

/**
 * Captures a real top-down 3D orthographic snapshot of the village scene for the minimap.
 */
export class MinimapSnapshotService {
  /**
   * Renders the scene from directly above into an HTMLCanvasElement.
   * @param {THREE.WebGLRenderer} renderer
   * @param {THREE.Scene} scene
   * @param {number} worldExtent
   * @param {number} size
   * @returns {HTMLCanvasElement}
   */
  static captureTopDownCanvas(renderer, scene, worldExtent = mapExtent, size = 256) {
    const orthoCam = new THREE.OrthographicCamera(
      -worldExtent, worldExtent, worldExtent, -worldExtent, 1, 300
    );
    orthoCam.position.set(0, 160, 0);
    orthoCam.up.set(0, 0, -1);
    orthoCam.lookAt(0, 0, 0);

    const rt = new THREE.WebGLRenderTarget(size, size);
    const prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(rt);
    renderer.render(scene, orthoCam);

    const pixels = new Uint8Array(size * size * 4);
    renderer.readRenderTargetPixels(rt, 0, 0, size, size, pixels);
    renderer.setRenderTarget(prevTarget);
    rt.dispose();

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const imgData = ctx.createImageData(size, size);

    // Flip Y and apply linear->sRGB gamma so the aerial minimap stays bright and crisp
    for (let y = 0; y < size; y++) {
      const srcRow = (size - 1 - y) * size * 4;
      const dstRow = y * size * 4;
      for (let x = 0; x < size * 4; x += 4) {
        imgData.data[dstRow + x] = Math.min(255, Math.round(Math.pow(pixels[srcRow + x] / 255, 1 / 2.2) * 255));
        imgData.data[dstRow + x + 1] = Math.min(255, Math.round(Math.pow(pixels[srcRow + x + 1] / 255, 1 / 2.2) * 255));
        imgData.data[dstRow + x + 2] = Math.min(255, Math.round(Math.pow(pixels[srcRow + x + 2] / 255, 1 / 2.2) * 255));
        imgData.data[dstRow + x + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  }
}
