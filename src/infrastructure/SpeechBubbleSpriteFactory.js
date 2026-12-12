import * as THREE from "three";

const texLoader = new THREE.TextureLoader();
let cachedBubbleTex = null;

/**
 * Creates and animates the painted Vietnamese Tet "..." overhead speech bubble sprite.
 */
export class SpeechBubbleSpriteFactory {
  /** Builds a reusable billboard sprite using the transparent hand-painted speech bubble PNG. */
  static create(scale = 0.46) {
    if (!cachedBubbleTex) {
      cachedBubbleTex = texLoader.load("/images/ui/speech-bubble.png");
      cachedBubbleTex.colorSpace = THREE.SRGBColorSpace;
    }
    const mat = new THREE.SpriteMaterial({ map: cachedBubbleTex, transparent: true, depthWrite: false, fog: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scale, scale, 1);
    sprite.renderOrder = 20;
    sprite.userData.baseScale = scale;
    sprite.visible = false;
    return sprite;
  }

  /** Smoothly bobs and gently pulses the overhead speech bubble while a character is speaking. */
  static update(sprite, baseY, isTalking, elapsed) {
    if (!sprite) return;
    sprite.visible = Boolean(isTalking);
    if (!isTalking) return;
    const s = (sprite.userData.baseScale || 0.46) * (1 + Math.sin(elapsed * 5.2) * 0.055);
    sprite.scale.set(s, s, 1);
    sprite.position.y = baseY + Math.sin(elapsed * 4.4) * 0.045;
  }
}
