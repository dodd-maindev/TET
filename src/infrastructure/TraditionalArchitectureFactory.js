import * as THREE from "three";
import { ProceduralTextureFactory } from "./ProceduralTextureFactory.js";
import { HouseArchitectureTextureFactory } from "./HouseArchitectureTextureFactory.js";
import { TetArchitectureDecorFactory } from "./TetArchitectureDecorFactory.js";
import { LanternFactory } from "./LanternFactory.js";
import { VietnameseRoofBuilder } from "./VietnameseRoofBuilder.js";

/** Builds traditional Vietnamese houses, multi-tier roofs, carved veranda pillars, and brick garden walls. */
export class TraditionalArchitectureFactory {
  /** Initializes shared textured roof tiles, lime plaster, carved bluestone, ironwood, and glowing door materials. */
  constructor() {
    this.roofMaterial = new THREE.MeshStandardMaterial({ map: ProceduralTextureFactory.createRoofTileTexture(), roughness: 0.78, side: THREE.DoubleSide });
    this.wallMaterial = new THREE.MeshStandardMaterial({ map: HouseArchitectureTextureFactory.createPlasterWallTexture(), roughness: 0.90 });
    this.brickWallMaterial = new THREE.MeshStandardMaterial({ map: ProceduralTextureFactory.createRedBrickTexture(1, 1), roughness: 0.85 });
    this.woodMaterial = new THREE.MeshStandardMaterial({ map: HouseArchitectureTextureFactory.createTimberGrainTexture(), roughness: 0.74 });
    this.crimsonMaterial = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.52 });
    this.stoneMaterial = new THREE.MeshStandardMaterial({ map: HouseArchitectureTextureFactory.createCarvedStoneTexture(), roughness: 0.86 });
    this.goldMaterial = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.5 });
    this.glowDoorMaterial = new THREE.MeshLambertMaterial({ map: HouseArchitectureTextureFactory.createCarvedWoodDoorTexture(), emissive: 0xf59e0b, emissiveIntensity: 0.24 });
  }

  /** Creates a 1-, 2-, or 3-tier concave Vietnamese tiled roof with optional solar finial. */
  createCurvedRoof(width, depth, height = 2.0, tiers = 1) {
    const tierCount = typeof tiers === "boolean" ? (tiers ? 2 : 1) : tiers;
    const group = VietnameseRoofBuilder.createConcaveRoof(width, depth, height, this.roofMaterial, this.stoneMaterial);
    let yOffset = height * 0.72;
    for (let t = 1; t < tierCount; t += 1) {
      const s = Math.pow(0.68, t);
      const upper = VietnameseRoofBuilder.createConcaveRoof(width * s, depth * s, height * (0.78 - t * 0.08), this.roofMaterial, this.goldMaterial);
      upper.position.y = yOffset; group.add(upper); yOffset += height * 0.56;
    }
    if (tierCount >= 3) {
      const sunDisc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 8, 18), this.goldMaterial);
      sunDisc.position.y = yOffset + 0.55; group.add(sunDisc);
    }
    return group;
  }

  /** Creates a detailed Vietnamese house with stone plinths, carved pillars, tie-beam, side windows, and Hoanh Phi. */
  createTraditionalHouse({ width, depth, wallHeight, doubleTier = false, roofTiers = 1, hasGlowWindows = true, crimsonPillars = false, plaqueTitle = "PHÚC LỘC THỌ" }) {
    const house = new THREE.Group(), tiers = roofTiers > 1 ? roofTiers : doubleTier ? 2 : 1;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 1.1, 0.55, depth + 1.3), this.stoneMaterial);
    plinth.position.y = 0.275; plinth.receiveShadow = true; house.add(plinth);
    const step = new THREE.Mesh(new THREE.BoxGeometry(width * 0.44, 0.28, 0.85), this.stoneMaterial);
    step.position.set(0, 0.14, depth / 2 + 0.95); house.add(step);
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, wallHeight, depth), this.wallMaterial);
    body.position.y = 0.55 + wallHeight / 2; body.castShadow = true; body.receiveShadow = true; house.add(body);
    const moisture = new THREE.Mesh(this.createBrickBoxGeo(width + 0.08, 0.34, depth + 0.08), this.brickWallMaterial); moisture.position.y = 0.55 + 0.17; house.add(moisture);
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(width + 0.10, 0.16, depth + 0.10), this.woodMaterial); frieze.position.y = 0.55 + wallHeight - 0.08; house.add(frieze);
    this.addVerandaTimberAndWindows(house, width, depth, wallHeight, hasGlowWindows, crimsonPillars, plaqueTitle);
    const roof = this.createCurvedRoof(width + 2.3, depth + 2.3, 2.1, tiers); roof.position.y = 0.52 + wallHeight; house.add(roof); return house;
  }

  /** Attaches carved pillar plinths, wooden tie-beam, side lattice windows, front panels, and porch Hoanh Phi. */
  addVerandaTimberAndWindows(house, width, depth, wallHeight, hasGlowWindows, crimsonPillars, plaqueTitle) {
    const colMat = crimsonPillars ? this.crimsonMaterial : this.woodMaterial;
    const pillarCount = Math.max(2, Math.floor(width / 2.0));
    for (let i = 0; i < pillarCount; i += 1) {
      const x = -width / 2 + 0.35 + (i * (width - 0.7)) / Math.max(1, pillarCount - 1);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.36), this.stoneMaterial);
      base.position.set(x, 0.63, depth / 2 + 0.34); house.add(base);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, wallHeight, 10), colMat);
      pillar.position.set(x, 0.55 + wallHeight / 2, depth / 2 + 0.34); pillar.castShadow = true; house.add(pillar);
    }
    const beamY = 0.52 + wallHeight - 0.14, beam = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.16, 0.18), this.woodMaterial);
    beam.position.set(0, beamY, depth / 2 + 0.34); house.add(beam);
    if (plaqueTitle) {
      const plaque = TetArchitectureDecorFactory.createPaintedSignboard(plaqueTitle, Math.min(2.4, width * 0.28), 0.44);
      plaque.position.set(0, beamY - 0.08, depth / 2 + 0.44); house.add(plaque);
    }
    if (!hasGlowWindows) return;
    for (const offset of [-width * 0.24, 0, width * 0.24]) { const panel = new THREE.Mesh(new THREE.BoxGeometry(width * 0.17, wallHeight * 0.68, 0.1), this.glowDoorMaterial); panel.position.set(offset, 0.55 + wallHeight * 0.34, depth / 2 + 0.03); house.add(panel); }
    for (const side of [-1, 1]) { const win = new THREE.Mesh(new THREE.BoxGeometry(0.10, wallHeight * 0.42, depth * 0.36), this.glowDoorMaterial); win.position.set(side * (width / 2 + 0.02), 0.55 + wallHeight * 0.50, 0); house.add(win); }
  }
  /** Builds a weathered low Vietnamese brick garden wall with tiled coping. */
  createBrickWall(length, height = 1.25) {
    const group = new THREE.Group(), wall = new THREE.Mesh(this.createBrickBoxGeo(length, height, 0.36), this.brickWallMaterial);
    wall.position.y = height / 2; wall.castShadow = true; wall.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(length + 0.12, 0.14, 0.48), this.roofMaterial); cap.position.y = height + 0.07; group.add(wall, cap); return group;
  }
  /** Builds a BoxGeometry with real-world metric UV scaling so all bricks match across walls and pillars. */
  createBrickBoxGeo(w, h, d, tileW = 1.4, tileH = 1.1) {
    const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * ((i < 8 ? d : w) / tileW), uv.getY(i) * ((i >= 8 && i < 16 ? d : h) / tileH));
    return geo;
  }
  /** Adds solid brick corner pillars with terracotta caps to seal 90-degree garden wall joints. */
  addBrickCornerPillars(parent, cornersXZ, yBase, height = 1.25) {
    const bodyGeo = this.createBrickBoxGeo(0.56, height + 0.10, 0.56), capGeo = new THREE.BoxGeometry(0.68, 0.14, 0.68);
    for (const [cx, cz] of cornersXZ) { const p = new THREE.Mesh(bodyGeo, this.brickWallMaterial); p.position.set(cx, yBase + (height + 0.10) / 2, cz); p.castShadow = true; p.receiveShadow = true; const cap = new THREE.Mesh(capGeo, this.roofMaterial); cap.position.set(cx, yBase + height + 0.12, cz); parent.add(p, cap); }
  }
  /** Delegates lantern creation to LanternFactory. */
  createRedLantern(lanternLights, swayTargets, withPointLight = false) { return LanternFactory.createRedLantern(lanternLights, swayTargets, withPointLight); }
}
