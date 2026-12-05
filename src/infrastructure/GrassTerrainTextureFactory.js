import * as THREE from "three";

const MAT_CACHE = new Map();

/**
 * Generates painterly, non-plastic Vietnamese countryside meadow materials with dappled sun/shade,
 * layered fine grass strokes, clover specks, and subtle tiny wildflowers.
 */
export class GrassTerrainTextureFactory {
  /** Returns a cached seamless painted grass MeshStandardMaterial for organic lawn patches. */
  static createMeadowMaterial(variant = "lush") {
    if (MAT_CACHE.has(variant)) return MAT_CACHE.get(variant);
    const tex = this.createGrassTexture(variant);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.97, metalness: 0.0 });
    MAT_CACHE.set(variant, mat);
    return mat;
  }

  /** Paints a 512x512 seamless dappled grass-blade CanvasTexture scaled cleanly per world meter. */
  static createGrassTexture(variant) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const ctx = c.getContext("2d");
    const isSunlit = variant === "sunlit";
    ctx.fillStyle = isSunlit ? "#6e8e48" : "#5c7d3c";
    ctx.fillRect(0, 0, 512, 512);

    const mottles = isSunlit
      ? ["rgba(148,179,88,0.22)", "rgba(74,104,45,0.20)", "rgba(182,196,104,0.14)"]
      : ["rgba(126,158,76,0.22)", "rgba(58,86,34,0.24)", "rgba(154,174,90,0.12)"];
    let seed = isSunlit ? 97 : 41;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

    for (let i = 0; i < 65; i++) {
      const x = rand() * 512, y = rand() * 512, r = 24 + rand() * 48;
      ctx.fillStyle = mottles[i % mottles.length];
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
        ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2); ctx.fill();
      }
    }

    const bladePalette = isSunlit
      ? ["#4c6c31", "#65893f", "#7fa352", "#95b45f", "#a9c16e"]
      : ["#3f5c28", "#557735", "#6d9144", "#81a354", "#95b162"];
    ctx.lineCap = "round";
    for (let i = 0; i < 1600; i++) {
      const x = rand() * 512, y = rand() * 512, h = 7 + rand() * 14, lean = (rand() - 0.5) * 8;
      ctx.strokeStyle = bladePalette[i % bladePalette.length];
      ctx.lineWidth = 1.2 + rand() * 1.4;
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
        if (x + ox < -20 || x + ox > 532 || y + oy < -20 || y + oy > 532) continue;
        ctx.beginPath();
        ctx.moveTo(x + ox, y + oy);
        ctx.quadraticCurveTo(x + ox + lean * 0.5, y + oy - h * 0.5, x + ox + lean, y + oy - h);
        ctx.stroke();
      }
    }

    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = i % 3 === 0 ? "rgba(254,240,138,0.65)" : "rgba(255,255,255,0.52)";
      ctx.beginPath(); ctx.arc(rand() * 512, rand() * 512, 1.4 + rand() * 1.3, 0, Math.PI * 2); ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(0.16, 0.16);
    return tex;
  }
}
