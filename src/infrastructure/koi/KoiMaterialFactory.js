import * as THREE from "three";
import { FIN_TINT, drawSkinCanvas, drawScaleBumpCanvas } from "./KoiPalettes.js";

const TEX_CACHE = new Map();
let FIN_TEX = null, BUMP_TEX = null;

function skinTexture(variant) {
  if (TEX_CACHE.has(variant)) return TEX_CACHE.get(variant);
  const t = new THREE.CanvasTexture(drawSkinCanvas(variant));
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = THREE.RepeatWrapping;
  TEX_CACHE.set(variant, t);
  return t;
}

function scaleBumpTexture() {
  if (BUMP_TEX) return BUMP_TEX;
  BUMP_TEX = new THREE.CanvasTexture(drawScaleBumpCanvas());
  BUMP_TEX.flipY = false; BUMP_TEX.wrapS = THREE.RepeatWrapping;
  return BUMP_TEX;
}

function finTexture() {
  if (FIN_TEX) return FIN_TEX;
  const S = 256, c = document.createElement("canvas");
  c.width = S; c.height = S;
  const ctx = c.getContext("2d");
  ctx.save(); ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(S, 0); ctx.lineTo(246, 200);
  ctx.quadraticCurveTo(192, 254, 128, 224);
  ctx.quadraticCurveTo(64, 254, 10, 200);
  ctx.closePath(); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, "rgba(255,253,248,0.96)");
  g.addColorStop(0.55, "rgba(255,250,244,0.78)");
  g.addColorStop(1, "rgba(255,248,242,0.36)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = "rgba(255,255,255,0.52)"; ctx.lineWidth = 1.6;
  for (let i = 1; i <= 15; i++) {
    ctx.beginPath(); ctx.moveTo(128 + (i - 8) * 12, 4); ctx.lineTo(i * 16, 248); ctx.stroke();
  }
  ctx.restore();
  FIN_TEX = new THREE.CanvasTexture(c);
  FIN_TEX.colorSpace = THREE.SRGBColorSpace; FIN_TEX.flipY = false;
  return FIN_TEX;
}

function injectSwim(mat, u) {
  mat.customProgramCacheKey = () => "koi_swim_v4";
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uMid: u.uMid, uTail: u.uTail, uFlap: u.uFlap, uPhase: u.uPhase, uAmp: u.uAmp, uBend: u.uBend });
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aT;\nattribute float aFin;\nuniform float uMid, uTail, uFlap, uPhase, uAmp, uBend;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        float _t = max(0.0, aT);
        if (abs(aFin) > 0.9 && abs(aFin) < 1.5) {
          float _fan = max(0.0, (abs(transformed.x) - 0.10) * 3.8);
          float _ph = uFlap * 4.4 + (aFin < 0.0 ? 0.55 : 0.0);
          transformed.z += sin(_ph) * 0.048 * _fan;
          transformed.y += sin(_ph + 1.1) * 0.018 * _fan;
        }
        if (aFin > 0.4 && aFin < 0.6) transformed.x += sin(uPhase - _t * 5.2) * 0.015;
        if (uAmp > 0.0001) {
          float _env = pow(min(_t, 1.45), 1.38);
          transformed.x += sin(uPhase - _t * 4.6) * uAmp * _env + uBend * max(0.0, _t - 0.22) * _t;
        } else {
          transformed.x += uMid * 0.18 * clamp((_t - 0.28) / 0.36, 0.0, 1.0) + uTail * 0.28 * clamp((_t - 0.62) / 0.38, 0.0, 1.0);
        }`);
  };
}

/** Creates scale-bumped body, silky scalloped fin veil, and glossy 3D eye materials. */
export class KoiMaterialFactory {
  /** Returns [bodyMat, finMat, eyeMat] sharing live per-fish wave uniforms. */
  static createMaterials(variant, uniforms) {
    const isRiver = variant.startsWith("river_");
    const body = new THREE.MeshStandardMaterial({
      map: skinTexture(variant), bumpMap: scaleBumpTexture(), bumpScale: 0.014,
      roughness: isRiver || variant === "gold" ? 0.17 : 0.22,
      metalness: variant === "gold" || isRiver ? 0.22 : 0.08,
    });
    const fin = new THREE.MeshStandardMaterial({
      color: FIN_TINT[variant] || FIN_TINT.orange, map: finTexture(),
      transparent: true, opacity: 0.94, alphaTest: 0.03, depthWrite: false,
      roughness: 0.28, side: THREE.DoubleSide,
    });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.05, metalness: 0.25 });
    injectSwim(body, uniforms); injectSwim(fin, uniforms); injectSwim(eyeMat, uniforms);
    return [body, fin, eyeMat];
  }
}
