import * as THREE from "three";

/**
 * Generates procedural CanvasTextures for folk-art ground, red bricks, and roof tiles.
 */
export class ProceduralTextureFactory {
  static _cache = new Map();

  /** Returns a cached procedural texture for the given key or builds it once. */
  static getCached(key, builder) {
    if (!this._cache.has(key)) this._cache.set(key, builder());
    return this._cache.get(key);
  }

  /** Creates a rich Vietnamese countryside earthen soil texture with clay mottling and pebbles. */
  static createPaperGroundTexture() {
    return this.getCached("paperGround", () => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext("2d");
      context.fillStyle = "#b49168";
      context.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 650; i++) {
        context.fillStyle = i % 3 === 0 ? "rgba(138, 106, 70, 0.22)" : i % 3 === 1 ? "rgba(196, 165, 122, 0.2)" : "rgba(108, 132, 74, 0.14)";
        context.beginPath();
        context.arc(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 14, 0, Math.PI * 2);
        context.fill();
      }
      for (let i = 0; i < 3200; i++) {
        context.fillStyle = i % 2 === 0 ? "rgba(92, 68, 42, 0.18)" : "rgba(222, 198, 160, 0.16)";
        context.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 2, 2);
      }
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(16, 16);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    });
  }

  /**
   * Creates a repeating terracotta red-brick pavement texture.
   * @param {number} repeatX
   * @param {number} repeatY
   * @returns {THREE.CanvasTexture}
   */
  static createRedBrickTexture(repeatX = 4, repeatY = 4) {
    return this.getCached(`redBrick:${repeatX}:${repeatY}`, () => {
      const canvas = document.createElement("canvas");
      canvas.width = 256; canvas.height = 256;
      const context = canvas.getContext("2d");
      context.fillStyle = "#c9a882"; context.fillRect(0, 0, 256, 256);
      const brickW = 64, brickH = 32;
      for (let r = 0; r < 8; r++) {
        const offset = (r % 2) * (brickW / 2);
        for (let c = -1; c <= 4; c++) {
          const shade = 155 + Math.floor(Math.random() * 28);
          context.fillStyle = `rgb(${shade}, ${68 + Math.floor(Math.random() * 14)}, 50)`;
          context.fillRect(c * brickW + offset + 2, r * brickH + 2, brickW - 4, brickH - 4);
        }
      }
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(repeatX, repeatY); texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    });
  }

  /**
   * Creates a striped terracotta roof tile texture.
   * @returns {THREE.CanvasTexture}
   */
  static createRoofTileTexture() {
    return this.getCached("roofTile", () => {
      const canvas = document.createElement("canvas");
      canvas.width = 256; canvas.height = 256;
      const context = canvas.getContext("2d");
      context.fillStyle = "#b84a2f"; context.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 16) { context.fillStyle = "rgba(70, 20, 12, 0.25)"; context.fillRect(x, 0, 3, 256); }
      for (let y = 0; y < 256; y += 24) { context.fillStyle = "rgba(255, 210, 180, 0.14)"; context.fillRect(0, y, 256, 4); }
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(4, 3); texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    });
  }
}
