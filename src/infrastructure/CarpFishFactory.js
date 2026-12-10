import * as THREE from "three";
import { StaticMeshBatcher } from "./StaticMeshBatcher.js";

const TEX_CACHE = new Map();
const MAT_CACHE = new Map();
const getMat = (key, factory) => { if (!MAT_CACHE.has(key)) MAT_CACHE.set(key, factory()); return MAT_CACHE.get(key); };

/**
 * Generates batched, articulated 3D Vietnamese Koi/Carp fish using cached Lambert materials,
 * cached scale textures, and 2-segment undulating S-wave pivots (4-5 draw calls per fish).
 */
export class CarpFishFactory {
  /** Creates and caches a procedural koi scale & blotch texture (orange, gold, kohaku, or sanke). */
  static createKoiTexture(variant) {
    if (typeof document === "undefined") return null;
    if (TEX_CACHE.has(variant)) return TEX_CACHE.get(variant);
    const canvas = document.createElement("canvas");
    canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext?.("2d");
    if (!ctx?.fillRect) return null;
    ctx.fillStyle = variant === "kohaku" || variant === "sanke" ? "#fff7ed" : variant === "gold" ? "#facc15" : "#f97316";
    ctx.fillRect(0, 0, 128, 128);
    if (variant === "kohaku" || variant === "sanke") {
      ctx.fillStyle = "#ea580c";
      ctx.beginPath(); ctx.ellipse?.(64, 34, 40, 22, 0.2, 0, Math.PI * 2);
      ctx.ellipse?.(58, 84, 34, 18, -0.15, 0, Math.PI * 2); ctx.fill();
      if (variant === "sanke") { ctx.fillStyle = "#1f2937"; ctx.beginPath(); ctx.ellipse?.(42, 62, 16, 11, 0.3, 0, Math.PI * 2); ctx.fill(); }
    } else {
      ctx.fillStyle = variant === "gold" ? "#f59e0b" : "#dc2626";
      ctx.fillRect(0, 16, 128, 42);
    }
    ctx.strokeStyle = "rgba(255,245,220,0.32)"; ctx.lineWidth = 1.4;
    for (let y = 12; y < 120; y += 14) for (let x = ((y / 14) % 2) * 8; x < 128; x += 16) { ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI); ctx.stroke(); }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    TEX_CACHE.set(variant, tex);
    return tex;
  }

  /** Builds a batched 2-segment articulated 3D carp mesh with cached Lambert materials. */
  static createCarp(variant = "orange", scale = 1) {
    const carp = new THREE.Group(), tex = this.createKoiTexture(variant);
    const bodyMat = getMat(`body:${variant}:${tex ? 1 : 0}`, () => new THREE.MeshLambertMaterial({ color: tex ? 0xffffff : 0xf97316, map: tex }));
    const finMat = getMat(`fin:${variant}`, () => new THREE.MeshLambertMaterial({ color: variant === "gold" ? 0xfef08a : variant === "orange" ? 0xfdba74 : 0xffe4cc, transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
    const eyeMat = getMat("eye", () => new THREE.MeshLambertMaterial({ color: 0x0f172a }));
    const ringMat = getMat("ring", () => new THREE.MeshLambertMaterial({ color: 0xfef3c7 }));
    const barbelMat = getMat(`barb:${variant === "gold" ? "g" : "o"}`, () => new THREE.MeshLambertMaterial({ color: variant === "gold" ? 0xf59e0b : 0xea580c }));

    const frontProf = [new THREE.Vector2(0.14, -0.04), new THREE.Vector2(0.178, 0.10), new THREE.Vector2(0.165, 0.28), new THREE.Vector2(0.102, 0.42), new THREE.Vector2(0.0, 0.49)];
    const frontGeo = new THREE.LatheGeometry(frontProf, 16); frontGeo.rotateX(Math.PI / 2);
    const front = new THREE.Mesh(frontGeo, bodyMat); front.scale.set(0.84, 1.06, 1.0); carp.add(front);
    const dorsal = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.32, 0.02), new THREE.Vector2(0.24, 0.18), new THREE.Vector2(0.04, 0.15)])), finMat);
    dorsal.rotation.y = Math.PI / 2; dorsal.position.set(0, 0.135, 0.16); carp.add(dorsal);

    for (const side of [-1, 1]) {
      const pec = new THREE.Mesh(new THREE.CircleGeometry(0.15, 8, 0, Math.PI), finMat);
      pec.scale.set(1.25, 0.72, 1); pec.rotation.set(Math.PI / 2, 0, side * 0.58); pec.position.set(side * 0.135, -0.02, 0.18); carp.add(pec);
      const scl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 6), ringMat); scl.position.set(side * 0.095, 0.05, 0.36);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 7, 6), eyeMat); eye.position.set(side * 0.106, 0.052, 0.365); carp.add(scl, eye);
      const barbel = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.009, 0.12, 5), barbelMat);
      barbel.position.set(side * 0.048, -0.03, 0.47); barbel.rotation.set(0.65, 0, side * 0.55); carp.add(barbel);
    }

    const bodyMidPivot = new THREE.Group(); bodyMidPivot.position.set(0, 0, -0.04);
    const rearProf = [new THREE.Vector2(0.0, -0.42), new THREE.Vector2(0.044, -0.32), new THREE.Vector2(0.105, -0.15), new THREE.Vector2(0.14, 0.0)];
    const rearGeo = new THREE.LatheGeometry(rearProf, 14); rearGeo.rotateX(Math.PI / 2);
    const rear = new THREE.Mesh(rearGeo, bodyMat); rear.scale.set(0.82, 1.04, 1.0); bodyMidPivot.add(rear);
    for (const side of [-1, 1]) {
      const pelv = new THREE.Mesh(new THREE.CircleGeometry(0.08, 6, 0, Math.PI), finMat);
      pelv.rotation.set(Math.PI / 2, 0, side * 0.55); pelv.position.set(side * 0.07, -0.05, -0.08); bodyMidPivot.add(pelv);
    }

    const tailPivot = new THREE.Group(); tailPivot.position.set(0, 0, -0.39);
    const tailGeo = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-0.42, 0.25), new THREE.Vector2(-0.22, 0.03), new THREE.Vector2(-0.28, 0), new THREE.Vector2(-0.22, -0.03), new THREE.Vector2(-0.42, -0.25)]));
    for (const side of [-1, 1]) {
      const veil = new THREE.Mesh(tailGeo, finMat); veil.rotation.order = "YXZ";
      veil.rotation.set(side * 0.14, -Math.PI / 2 + side * 0.20, 0); veil.position.y = side * 0.012; tailPivot.add(veil);
    }
    const midFin = new THREE.Mesh(tailGeo, finMat); midFin.rotation.y = -Math.PI / 2; midFin.scale.set(0.85, 0.72, 1); tailPivot.add(midFin);
    bodyMidPivot.add(tailPivot); carp.add(bodyMidPivot);

    StaticMeshBatcher.batchStaticMeshes(tailPivot, [], [], 0);
    StaticMeshBatcher.batchStaticMeshes(bodyMidPivot, [tailPivot], [], 0);
    StaticMeshBatcher.batchStaticMeshes(carp, [bodyMidPivot], [], 0);
    carp.userData.bodyMidPivot = bodyMidPivot;
    carp.userData.tailPivot = tailPivot;
    carp.scale.setScalar(scale);
    return carp;
  }
}
