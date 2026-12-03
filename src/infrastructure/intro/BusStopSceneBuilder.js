import * as THREE from "three";
import { VillageFloraFactory } from "../VillageFloraFactory.js";
import { FoliagePropFactory } from "../FoliagePropFactory.js";
import { CountrysideSceneryFactory } from "./CountrysideSceneryFactory.js";
import { CitySceneryFactory } from "./CitySceneryFactory.js";
import { HorizonBackdropFactory } from "./HorizonBackdropFactory.js";
import { IntroSkyAtmosphere } from "./IntroSkyAtmosphere.js";

/**
 * Builds the sunset city bus stop that seamlessly transitions into Vietnamese rice paddies.
 */
export class BusStopSceneBuilder {
  /** Populates the intro scene with city high-rises, bus shelter, arrival gate, and paddy fields. */
  static build(scene) {
    scene.background = new THREE.Color(0xf2a679);
    scene.fog = new THREE.FogExp2(0xeba178, 0.0105);
    const hemiLight = new THREE.HemisphereLight(0xffd2a6, 0x4a2c40, 1.25); scene.add(hemiLight);
    const sun = new THREE.DirectionalLight(0xffb470, 2.1); sun.position.set(-28, 22, -24); sun.castShadow = true; scene.add(sun);

    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 380), new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.9 }));
    road.rotation.x = -Math.PI / 2; road.receiveShadow = true; scene.add(road);

    const cityGround = new THREE.Mesh(new THREE.PlaneGeometry(380, 380), new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.92 }));
    cityGround.rotation.x = -Math.PI / 2; cityGround.position.y = -0.02; scene.add(cityGround);

    const paddyTex = CountrysideSceneryFactory.createRicePaddyTexture();
    const paddyGround = new THREE.Mesh(new THREE.PlaneGeometry(380, 380), new THREE.MeshStandardMaterial({ map: paddyTex, roughness: 0.92 }));
    paddyGround.rotation.x = -Math.PI / 2; paddyGround.position.y = -0.02; paddyGround.visible = false; scene.add(paddyGround);

    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(6, 0.16, 380), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 }));
    sidewalk.position.set(7.5, 0.08, 0); sidewalk.receiveShadow = true; scene.add(sidewalk);
    const leftVerge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 380), new THREE.MeshStandardMaterial({ color: 0x6f7d47, roughness: 0.95 }));
    leftVerge.position.set(-8.6, 0.06, 0); scene.add(leftVerge);

    const busStopGroup = CitySceneryFactory.createBusShelter(); busStopGroup.position.set(6.8, 0.16, 2.0); scene.add(busStopGroup);
    const { gate: arrivalGateGroup, gateLights } = this.createArrivalGate();
    // Keep arrivalGateGroup visible at z=220 so its PointLights pre-compile at boot with zero t=132s hitch
    arrivalGateGroup.position.set(10.8, 0.16, 220); arrivalGateGroup.rotation.y = Math.PI / 2;
    scene.add(arrivalGateGroup);

    const scrollingProps = this.buildScrollingSegments(scene), horizonBackdrop = HorizonBackdropFactory.create();
    scene.add(horizonBackdrop.horizonGroup);
    const skyAtmosphere = new IntroSkyAtmosphere(scene, hemiLight, sun, gateLights);
    return { scrollingProps, busStopGroup, arrivalGateGroup, cityGround, paddyGround, paddyTex, horizonBackdrop, skyAtmosphere };
  }

  /** Creates scrolling roadside segments holding both City High-Rise and Countryside Rice-Paddy layers. */
  static buildScrollingSegments(scene) {
    const props = [];
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const bundMat = new THREE.MeshStandardMaterial({ color: 0x786342, roughness: 0.95 });
    const towerMats = CitySceneryFactory.createTowerMaterials();

    for (let z = -110; z <= 90; z += 10) {
      const prop = new THREE.Group();
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 4.2), lineMat);
      dash.rotation.x = -Math.PI / 2; dash.position.set(0, 0.02, 0); prop.add(dash);

      const cityGroup = new THREE.Group();
      const countryGroup = new THREE.Group();
      countryGroup.visible = false;

      for (const side of [-1, 1]) {
        cityGroup.add(CitySceneryFactory.createCityBlock(z + side * 7, side, towerMats));
        const bund = new THREE.Mesh(new THREE.BoxGeometry(64, 0.14, 0.55), bundMat);
        bund.position.set(side === -1 ? -42.5 : 45.5, 0.05, 0); countryGroup.add(bund);

        // Sparser roadside trees planted cleanly on the road verge, never inside the rice paddy
        if (Math.abs(z) % 30 === 0) {
          const tree = Math.abs(z) % 60 === 0
            ? FoliagePropFactory.createBlossomTree(side === -1 ? 0xf472b6 : 0xfacc15, 1.1)
            : VillageFloraFactory.createVillageTree(1.05);
          tree.position.set(side === -1 ? -8.8 : 11.4, 0.1, side * 2); countryGroup.add(tree);
        }
      }

      if (Math.abs(z) % 20 === 0) {
        const pL = CountrysideSceneryFactory.createUtilityPoleSegment(20); pL.position.set(-8.0, 0.1, 0); countryGroup.add(pL);
        const pR = CountrysideSceneryFactory.createUtilityPoleSegment(20); pR.position.set(11.6, 0.1, 0); countryGroup.add(pR);
      }

      prop.add(cityGroup); prop.add(countryGroup); prop.userData = { cityGroup, countryGroup };
      prop.position.z = z; scene.add(prop); props.push(prop);
    }
    return props;
  }

  /** Builds a festive Vietnamese Village Gate archway revealed when the bus arrives home. */
  static createArrivalGate() {
    const gate = new THREE.Group(), gateLights = [];
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.7 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 });
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff6b35, emissiveIntensity: 1.4 });
    for (const side of [-2.4, 2.4]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.4, 0.55), pillarMat); pillar.position.set(side, 2.2, 0); gate.add(pillar);
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lanternMat); lantern.position.set(side, 3.6, 0.55); gate.add(lantern);
      const pt = new THREE.PointLight(0xffaa44, 2.0, 14, 1.4); pt.position.set(side, 3.5, 0.7); gate.add(pt); gateLights.push(pt);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.6, 0.65), pillarMat); beam.position.set(0, 4.2, 0); gate.add(beam);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 0.12), goldMat); plaque.position.set(0, 4.2, 0.36); gate.add(plaque);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.5, 4), roofMat); roof.rotation.y = Math.PI / 4; roof.position.set(0, 5.15, 0); gate.add(roof);
    return { gate, gateLights };
  }
}
