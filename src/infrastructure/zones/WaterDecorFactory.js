import * as THREE from "three";

let cachedPadTex = null;

/**
 * Creates sunlit sculpted mossy river boulders, veined lotus pads with multi-petal flowers,
 * and submerged riverbed stones & aquatic reeds visible through transparent water.
 */
export class WaterDecorFactory {
  /** Generates a cached radial veined lily-pad CanvasTexture (headless-Node safe). */
  static createLotusPadTexture() {
    if (cachedPadTex || typeof document === "undefined") return cachedPadTex;
    const c = document.createElement("canvas"); c.width = 128; c.height = 128;
    const ctx = c.getContext?.("2d");
    if (!ctx?.createRadialGradient) return null;
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, "#59b358"); g.addColorStop(0.55, "#2f8539"); g.addColorStop(0.92, "#1f6127"); g.addColorStop(1, "#3b7a36");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "rgba(182, 232, 145, 0.36)"; ctx.lineWidth = 1.4;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); ctx.stroke();
    }
    cachedPadTex = new THREE.CanvasTexture(c);
    cachedPadTex.colorSpace = THREE.SRGBColorSpace;
    return cachedPadTex;
  }

  /** Builds a craggy organic boulder with sunlit river stone and warm moss vertex coloring. */
  static createMossyBoulder(radius = 0.9, seed = 1) {
    const geo = new THREE.IcosahedronGeometry(radius, 2);
    const pos = geo.attributes.position, colors = [];
    const granite = new THREE.Color(0x8b887e), moss = new THREE.Color(0x5c7c44), wet = new THREE.Color(0x56554f);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const n = Math.sin(x * 3.1 + seed) * Math.cos(z * 2.9 - seed * 0.7) * 0.14;
      pos.setXYZ(i, x * (1.16 + n), y * (y > 0 ? 0.52 + n * 0.35 : 0.36), z * (1.06 - n));
      const c = y > radius * 0.16 ? granite.clone().lerp(moss, Math.min(1, 0.32 + n * 2.0)) : granite.clone().lerp(wet, y < 0 ? 0.65 : 0.18);
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.04 }));
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  /** Builds a notched veined emerald lily pad with offset 6-petal lotus bloom and frog perch coords. */
  static createDetailedLotus(radius = 0.62, withFlower = true) {
    const group = new THREE.Group(), padTex = this.createLotusPadTexture();
    const padMat = new THREE.MeshStandardMaterial({ color: padTex ? 0xffffff : 0x2e7d32, map: padTex, roughness: 0.72, side: THREE.DoubleSide });
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.98, 0.025, 20, 1, false, 0.24, Math.PI * 1.84), padMat);
    pad.rotation.y = radius * 5.0; pad.receiveShadow = true; group.add(pad);
    const fx = radius * 0.36, fz = radius * 0.24;
    if (withFlower) {
      const flower = new THREE.Group(); flower.position.set(fx, 0.03, fz);
      const petalMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.52, side: THREE.DoubleSide });
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }));
      center.position.y = 0.035; flower.add(center);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2, p = new THREE.Mesh(new THREE.SphereGeometry(0.095, 7, 6), petalMat);
        p.scale.set(0.75, 1.35, 0.32); p.position.set(Math.cos(a) * 0.085, 0.06, Math.sin(a) * 0.085);
        p.rotation.y = -a + Math.PI / 2; p.rotation.x = 0.55; flower.add(p);
      }
      group.add(flower);
    }
    group.userData = { radius, hasFlower: withFlower, flowerOffset: [fx, fz], perchOffset: withFlower ? [-radius * 0.24, -radius * 0.16] : [0, 0] };
    return group;
  }

  /** Scatters low submerged river pebbles and aquatic tufts safely beneath the water surface. */
  static populateUnderwaterBed(parent, centerLocal, maxRadius = 7.5, seedBase = 1) {
    const stoneMats = [0x6b675b, 0x595d54, 0x4e584e].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 }));
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x2b5e40, roughness: 0.85, side: THREE.DoubleSide });
    for (let i = 0; i < 20; i++) {
      const s = seedBase + i * 1.73, ang = s * 2.39996;
      const r = (0.28 + ((Math.sin(s * 9.1) * 0.5 + 0.5) * 0.62)) * maxRadius;
      const px = centerLocal[0] + Math.cos(ang) * r, pz = centerLocal[1] + Math.sin(ang) * r;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (i % 4) * 0.055, 1), stoneMats[i % stoneMats.length]);
      stone.scale.set(1.25, 0.34, 0.95); stone.rotation.y = s; stone.position.set(px, 0.06 + (i % 3) * 0.012, pz);
      stone.receiveShadow = true; parent.add(stone);
      if (i % 3 === 0) {
        const tuft = new THREE.Group(); tuft.position.set(px + 0.24, 0.055, pz - 0.16);
        for (let b = 0; b < 3; b++) {
          const blade = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.125, 4), reedMat);
          blade.position.set((b - 1) * 0.035, 0.055, 0); blade.rotation.z = (b - 1) * 0.25; tuft.add(blade);
        }
        parent.add(tuft);
      }
    }
  }
}
