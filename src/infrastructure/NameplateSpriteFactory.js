import * as THREE from "three";

/**
 * Creates a crisp golden-lacquer 3D billboard nameplate sprite hovering above a character's head.
 */
export class NameplateSpriteFactory {
  /** Builds a Three.js Sprite textured with the given Vietnamese player name. */
  static create(playerName) {
    const texture = this.createTexture(playerName);
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, fog: false });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(1.18, 0.29, 1);
    sprite.position.set(0, 1.98, 0);
    sprite.renderOrder = 19;
    return sprite;
  }

  /** Renders a rounded dark-lacquer pill badge with golden border and bold player name text. */
  static createTexture(rawName) {
    const name = (rawName || "Người Con Xa Quê").trim() || "Người Con Xa Quê";
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.font = "bold 36px Segoe UI, system-ui, sans-serif";
    const textWidth = Math.min(430, ctx.measureText(name).width);
    const pillW = Math.max(190, textWidth + 68);
    const pillH = 66;
    const x = (512 - pillW) / 2;
    const y = (128 - pillH) / 2;
    const r = pillH / 2;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + pillW, y, x + pillW, y + pillH, r);
    ctx.arcTo(x + pillW, y + pillH, x, y + pillH, r);
    ctx.arcTo(x, y + pillH, x, y, r);
    ctx.arcTo(x, y, x + pillW, y, r);
    ctx.closePath();

    ctx.fillStyle = "rgba(26, 11, 10, 0.82)";
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#fbbf24";
    ctx.stroke();

    ctx.fillStyle = "#fef3c7";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
    ctx.shadowBlur = 6;
    ctx.fillText(name, 256, 65, 430);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  /** Replaces an existing nameplate sprite's texture with a newly entered player name. */
  static updateSpriteText(sprite, playerName) {
    if (!sprite?.material) return;
    sprite.material.map?.dispose();
    sprite.material.map = this.createTexture(playerName);
    sprite.material.needsUpdate = true;
  }
}
