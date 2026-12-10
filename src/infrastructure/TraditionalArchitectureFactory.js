import * as THREE from "three";
import { ProceduralTextureFactory } from "./ProceduralTextureFactory.js";
import { LanternFactory } from "./LanternFactory.js";
import { VietnameseRoofBuilder } from "./VietnameseRoofBuilder.js";

/**
 * Builds traditional Vietnamese houses, multi-tier roofs, brick walls, and courtyard gates.
 */
export class TraditionalArchitectureFactory {
  /** Initializes shared terracotta, plaster, timber, crimson, and stone materials. */
  constructor() {
    this.roofMaterial = new THREE.MeshStandardMaterial({
      map: ProceduralTextureFactory.createRoofTileTexture(), roughness: 0.76, side: THREE.DoubleSide,
    });
    this.wallMaterial = new THREE.MeshStandardMaterial({ color: 0xf2dfc1, roughness: 0.88 });
    this.brickWallMaterial = new THREE.MeshStandardMaterial({
      map: ProceduralTextureFactory.createRedBrickTexture(3, 1), roughness: 0.85,
    });
    this.woodMaterial = new THREE.MeshStandardMaterial({ color: 0x5c3218, roughness: 0.72 });
    this.crimsonMaterial = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.52 });
    this.stoneMaterial = new THREE.MeshStandardMaterial({ color: 0xb7b1a3, roughness: 0.86 });
    this.goldMaterial = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.5 });
    this.glowDoorMaterial = new THREE.MeshLambertMaterial({ color: 0x6b2c15, emissive: 0xf59e0b, emissiveIntensity: 0.28 });
  }

  /** Creates a 1-, 2-, or 3-tier concave Vietnamese tiled roof with optional solar finial. */
  createCurvedRoof(width, depth, height = 2.0, tiers = 1) {
    const tierCount = typeof tiers === "boolean" ? (tiers ? 2 : 1) : tiers;
    const group = VietnameseRoofBuilder.createConcaveRoof(width, depth, height, this.roofMaterial, this.stoneMaterial);
    let yOffset = height * 0.72;
    for (let t = 1; t < tierCount; t++) {
      const s = Math.pow(0.68, t);
      const upper = VietnameseRoofBuilder.createConcaveRoof(width * s, depth * s, height * (0.78 - t * 0.08), this.roofMaterial, this.goldMaterial);
      upper.position.y = yOffset;
      group.add(upper);
      yOffset += height * 0.56;
    }
    if (tierCount >= 3) {
      const sunDisc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 8, 18), this.goldMaterial);
      sunDisc.position.y = yOffset + 0.55;
      group.add(sunDisc);
    }
    return group;
  }

  /** Creates a traditional Vietnamese building with stone steps, columns, and multi-tier roof. */
  createTraditionalHouse({ width, depth, wallHeight, doubleTier = false, roofTiers = 1, hasGlowWindows = true, crimsonPillars = false }) {
    const house = new THREE.Group();
    const tiers = roofTiers > 1 ? roofTiers : doubleTier ? 2 : 1;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 1.1, 0.55, depth + 1.3), this.stoneMaterial);
    plinth.position.y = 0.275;
    plinth.receiveShadow = true;
    house.add(plinth);
    const step = new THREE.Mesh(new THREE.BoxGeometry(width * 0.44, 0.28, 0.85), this.stoneMaterial);
    step.position.set(0, 0.14, depth / 2 + 0.95);
    house.add(step);
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, wallHeight, depth), this.wallMaterial);
    body.position.y = 0.55 + wallHeight / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    house.add(body);

    const colMat = crimsonPillars ? this.crimsonMaterial : this.woodMaterial;
    const pillarCount = Math.max(2, Math.floor(width / 2.0));
    for (let i = 0; i < pillarCount; i++) {
      const x = -width / 2 + 0.35 + (i * (width - 0.7)) / Math.max(1, pillarCount - 1);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, wallHeight, 10), colMat);
      pillar.position.set(x, 0.55 + wallHeight / 2, depth / 2 + 0.34);
      pillar.castShadow = true;
      house.add(pillar);
    }
    if (hasGlowWindows) {
      for (const offset of [-width * 0.24, 0, width * 0.24]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(width * 0.17, wallHeight * 0.68, 0.1), this.glowDoorMaterial);
        panel.position.set(offset, 0.55 + wallHeight * 0.34, depth / 2 + 0.03);
        house.add(panel);
      }
    }
    const roof = this.createCurvedRoof(width + 2.3, depth + 2.3, 2.1, tiers);
    roof.position.y = 0.52 + wallHeight;
    house.add(roof);
    return house;
  }
  /** Creates a weathered low Vietnamese brick garden wall with tiled coping. */
  createBrickWall(length, height = 1.25) {
    const group = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(length, height, 0.36), this.brickWallMaterial);
    wall.position.y = height / 2;
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(length + 0.12, 0.14, 0.48), this.roofMaterial);
    cap.position.y = height + 0.07;
    group.add(cap);
    return group;
  }
  /** Delegates lantern creation to LanternFactory. */
  createRedLantern(lanternLights, swayTargets, withPointLight = false) { return LanternFactory.createRedLantern(lanternLights, swayTargets, withPointLight); }
}
