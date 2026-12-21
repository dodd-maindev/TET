import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { NpcObstacleAvoidanceHelper } from "../npc/NpcObstacleAvoidanceHelper.js";
import { DynamicBodyCollisionResolver } from "../DynamicBodyCollisionResolver.js";
import { MarketBasketPropBuilder } from "../../infrastructure/day23/MarketBasketPropBuilder.js";

const VENDORS = [
  { id: "d23-colan", name: "Cô Lan", role: "mom", cozyModel: "villager_woman", propType: "fan", pos: [-47.8, 0.08, 1.05], yaw: 0, anim: "fan" },
  { id: "d23-chuhung", name: "Chú Hùng", role: "dad", cozyModel: "neighbor", propType: "cloth", pos: [-47.8, 0.08, 15.15], yaw: Math.PI, anim: "wipe" },
  { id: "d23-ongbinh", name: "Ông Bình", role: "grandpa", cozyModel: "grandpa", propType: "fan", pos: [-59.2, 0.08, 15.35], yaw: Math.PI, anim: "fan" },
  { id: "d23-bahanh", name: "Bà Hạnh", role: "grandma", cozyModel: "villager_woman", propType: "kettle", pos: [-65.5, 0.08, 14.75], yaw: Math.PI - 0.22, anim: "pour" },
];

const SHOPPER_ROUTES = [
  { id: "shop-mai", name: "Cô Mai", role: "mom", cozyModel: "villager_woman", basket: "rattan", speed: 1.25, wps: [[-46.2, 4.9, 0], [-52.8, 4.9, 0], [-58.4, 5.1, 0], [-52.5, 6.2, Math.PI]] },
  { id: "shop-minh", name: "Chú Minh", role: "dad", cozyModel: "neighbor", basket: null, speed: 1.35, wps: [[-62.5, 10.6, Math.PI], [-53.6, 10.9, Math.PI], [-47.8, 10.6, Math.PI], [-55.0, 9.4, 0]] },
  { id: "shop-batu", name: "Bà Tư", role: "grandma", cozyModel: "villager_woman", basket: "crimson", speed: 1.05, wps: [[-63.2, 5.3, 0], [-61.8, 10.2, Math.PI], [-58.8, 10.7, Math.PI], [-57.0, 5.6, 0]] },
  { id: "shop-tuan", name: "Anh Tuấn", role: "dad", cozyModel: "neighbor", basket: null, speed: 1.40, wps: [[-46.5, 8.6, Math.PI / 2], [-56.0, 8.2, 0], [-62.5, 7.6, -Math.PI / 2], [-52.0, 7.4, 0]] },
  { id: "shop-nga", name: "Chị Nga", role: "mom", cozyModel: "villager_woman", basket: "rattan", speed: 1.20, wps: [[-54.0, 5.0, 0], [-47.6, 5.0, 0], [-48.2, 10.8, Math.PI], [-54.5, 10.2, Math.PI]] },
  { id: "shop-sau", name: "Ông Sáu", role: "grandpa", cozyModel: "grandpa", basket: "crimson", speed: 1.10, wps: [[-59.2, 10.8, Math.PI], [-63.4, 10.4, Math.PI], [-62.8, 6.4, 0], [-56.0, 7.0, 0]] },
];

/**
 * Manages the remaining 4 Cho Tet stall vendors and 6 lively strolling village shoppers
 * carrying woven baskets along safe open-avenue loops on Day 23.
 */
export class Day23MarketCrowdController {
  /** Spawns all 4 missing stall vendors and 6 basket-carrying strolling shoppers. */
  constructor(scene, env) {
    this.vendors = VENDORS.map((v) => {
      const npc = new NpcCharacterAgent({ id: v.id, name: v.name, role: v.role, cozyModel: v.cozyModel, avatar: "cozy-family", propType: v.propType, homePos: v.pos, greetPos: v.pos, scene });
      npc.group.rotation.y = v.yaw; npc.state = "busy"; npc.currentChoreAnim = v.anim; npc.group.visible = true;
      return npc;
    });
    this.shoppers = SHOPPER_ROUTES.map((cfg, idx) => {
      const [sx, sz, syaw] = cfg.wps[0];
      const npc = new NpcCharacterAgent({ id: cfg.id, name: cfg.name, role: cfg.role, cozyModel: cfg.cozyModel, avatar: "cozy-family", disableShadows: true, propType: "none", homePos: [sx, 0.08, sz], greetPos: [sx, 0.08, sz], scene });
      npc.group.rotation.y = syaw; npc.state = "idle_happy"; npc.group.visible = true;
      if (npc.nameplate) npc.nameplate.visible = false;
      let basket = null;
      if (cfg.basket && npc.limbs?.leftGrip) {
        basket = MarketBasketPropBuilder.createBasket(cfg.basket, true);
        basket.position.set(0.038, 0, -0.025); basket.rotation.y = Math.PI / 2;
        MarketBasketPropBuilder.syncMomBasket(basket, true);
        npc.limbs.leftGrip.add(basket);
      }
      npc.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      return { npc, basket, wps: cfg.wps, wpIdx: 1, wait: (idx % 3) * 0.8, speed: cfg.speed };
    });
    this._allNpcs = [...this.vendors, ...this.shoppers.map((s) => s.npc)];
    this._obs = [null, ...this._allNpcs.map((n) => n.group.position)];
    this._crowdVisible = true;
    // Compile one representative of each outfit before the player reaches the market.
    if (env?.renderer?.compileAsync) {
      const models = new Map(this._allNpcs.map(n => [n.cozyModel, n]));
      for (const npc of models.values()) npc.modelReady?.then(() => {
        const model = npc.familyRig?.model;
        if (model) return env.renderer.compileAsync(model, env.camera, scene);
      }).catch(error => console.warn("Crowd shader warmup failed", error));
    }
  }

  /** Toggles market vendor & shopper visibility smoothly when entering or leaving market range. */
  setCrowdVisible(visible) {
    if (this._crowdVisible === visible) return;
    this._crowdVisible = visible;
    for (const v of this.vendors) v.group.visible = visible;
    for (const s of this.shoppers) s.npc.group.visible = visible;
  }

  /** Updates vendors, shopper stroll-and-browse loops, baskets, and soft player separation. */
  update(dt, playerPose, playerCtrl = null, isOverview = false) {
    const dist = playerPose ? Math.hypot(playerPose.x + 56, playerPose.z - 8) : 0;
    const visible = isOverview || dist <= 48;
    this.setCrowdVisible(visible);
    if (!visible || dist > 42) return;
    const p = playerCtrl?.vrm?.scene?.position;
    for (const v of this.vendors) v.update(dt, playerPose);
    this._obs[0] = playerPose || this._obs[1];
    for (const s of this.shoppers) {
      const n = s.npc;
      if (s.wait > 0) {
        s.wait -= dt; n.turnToward(Math.sin(s.wps[(s.wpIdx + s.wps.length - 1) % s.wps.length][2]), Math.cos(s.wps[(s.wpIdx + s.wps.length - 1) % s.wps.length][2]), dt * 4);
        n.elapsed += dt; n.animateLimbs(false);
      } else {
        const [tx, tz] = s.wps[s.wpIdx];
        const res = NpcObstacleAvoidanceHelper.moveWithAvoidance(n.group.position, tx, tz, s.speed, dt, this._obs, n.group.position);
        n.group.position.x = Math.max(-64.2, Math.min(-45.8, n.group.position.x));
        n.group.position.z = Math.max(4.65, Math.min(11.15, n.group.position.z));
        if (!res.arrived) {
          n.turnToward(res.steerX, res.steerZ, dt * 6); n.elapsed += dt; n.animateLimbs(true);
        } else {
          s.wait = 2.2 + (s.wpIdx % 3) * 0.7; s.wpIdx = (s.wpIdx + 1) % s.wps.length;
        }
      }
      if (s.basket && n.limbs?.leftArm) { n.limbs.leftArm.rotation.z = 0.22; n.familyRig?.sync(n); s.basket.rotation.x = -n.limbs.leftArm.rotation.x * 0.72; }
    }
    if (p && playerCtrl?.posture === "stand") DynamicBodyCollisionResolver.resolvePlayerAgainstNpcs(p, playerCtrl.velocity, this._allNpcs, 0.70);
  }
}
