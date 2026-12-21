import { MathUtils } from "three";
import { stepBanyanGate } from "./BanyanGateWalker.js";

const ROAD_EXIT_Z = -86;
export const BANYAN_ROAD_ROUTE = [[-12.75, -54.25], [-4, -54.35], [-4, -62.2], [-4, ROAD_EXIT_Z]];

/** Keeps the feet on shared walkable surfaces and lets the scripted exit continue beyond the player boundary. */
export function stepBanyanFigure(sighting, dt, playerPose) {
  const { figure, collision, activeDay, shadowMaterial } = sighting;
  if (activeDay === 22) stepBanyanGate(sighting, dt, playerPose);
  else figure.update(dt, playerPose);
  const p = figure.group.position;
  const radius = figure.entity.dimensions.radius;
  if (activeDay !== 22) collision?.resolvePosition(p, radius);
  const height = collision?.getGroundHeight(p.x, p.z) ?? 0;
  p.y = Math.max(height, p.y - 3.5 * dt);
  figure.entity.syncPosition();

  if (activeDay === 22) {
    const fade = MathUtils.smoothstep(-p.z, 77, -ROAD_EXIT_Z);
    if (shadowMaterial && fade > 0) {
      if (!shadowMaterial.transparent) {
        shadowMaterial.transparent = true;
        shadowMaterial.depthWrite = false;
        shadowMaterial.needsUpdate = true;
      }
      shadowMaterial.opacity = 1 - fade;
    }
    if (fade >= 1) sighting.end(true);
  } else if (figure.state !== "walking_task" || sighting.elapsed > 6) {
    sighting.end(activeDay !== 29 || sighting.leftPinwheel);
  }
}
