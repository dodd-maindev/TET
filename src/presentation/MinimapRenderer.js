import {mapExtent} from "../domain/day24/Cemetery.js";
/**
 * Renders the real 3D top-down orthographic snapshot with sleek clickable pins and camera radar.
 */
export class MinimapRenderer {
  /** Initializes the renderer for a square minimap canvas covering the playable area. */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.size = canvas.width;
    this.worldExtent = mapExtent;
    this.backdropCanvas = null;
  }

  /** Stores the real 3D orthographic top-down snapshot as the minimap backdrop. */
  setBackdropCanvas(snapshotCanvas) {
    this.backdropCanvas = snapshotCanvas;
  }

  /** Converts world (x, z) coordinates to 2D canvas pixel coordinates. */
  worldToCanvas(x, z) {
    return [
      ((x + this.worldExtent) / (this.worldExtent * 2)) * this.size,
      ((z + this.worldExtent) / (this.worldExtent * 2)) * this.size,
    ];
  }

  /** Draws the 3D aerial backdrop, clickable pins, quest route line, and live player arrow. */
  render({ zones, homes, hoveredId, selectedId, cameraPos, cameraTarget, playerPose, questTarget }) {
    const ctx = this.ctx;
    if (this.backdropCanvas) ctx.drawImage(this.backdropCanvas, 0, 0, this.size, this.size);
    else { ctx.fillStyle = "#efe2c6"; ctx.fillRect(0, 0, this.size, this.size); }

    this.drawPins(ctx, zones, homes, hoveredId, selectedId);
    if (questTarget && playerPose) this.drawQuestRoute(ctx, playerPose, questTarget);
    if (playerPose) this.drawPlayer(ctx, playerPose, cameraPos, cameraTarget);
    else if (cameraPos && cameraTarget) this.drawCamera(ctx, cameraPos, cameraTarget);
  }

  /** Draws a glowing golden dashed guidance line from player position to the active quest target. */
  drawQuestRoute(ctx, playerPose, target) {
    const [px, py] = this.worldToCanvas(playerPose.x, playerPose.z);
    const [tx, ty] = this.worldToCanvas(target.x, target.z);
    ctx.save();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.2; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.setLineDash([]);
    const pulse = 6 + Math.sin(performance.now() * 0.006) * 2.5;
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(tx, ty, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  /** Draws subtle, crisp interactive markers over the real 3D aerial map. */
  drawPins(ctx, zones, homes, hoveredId, selectedId) {
    for (const h of homes) {
      const [px, py] = this.worldToCanvas(h.x, h.z), active = h.id === hoveredId || h.id === selectedId;
      ctx.fillStyle = active ? "#fde047" : "rgba(251, 191, 36, 0.9)"; ctx.strokeStyle = "rgba(40, 20, 10, 0.75)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(px, py, active ? 5 : 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (const z of zones) {
      const [px, py] = this.worldToCanvas(z.target[0], z.target[2]), active = z.id === hoveredId || z.id === selectedId;
      ctx.fillStyle = z.id === "character-home" ? "#d97706" : "#dc2626"; ctx.strokeStyle = active ? "#fef08a" : "#ffffff"; ctx.lineWidth = active ? 2.4 : 1.5;
      ctx.beginPath(); ctx.arc(px, py, active ? 6.8 : 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  /** Draws the live player position dot, pulsing ring, and directional facing arrow. */
  drawPlayer(ctx, { x, z, yaw }, camPos, camTarget) {
    const [px, py] = this.worldToCanvas(x, z);
    const viewAngle = camPos && camTarget ? Math.atan2(camTarget.z - camPos.z, camTarget.x - camPos.x) : Math.atan2(Math.cos(yaw), Math.sin(yaw));
    const faceAngle = Math.atan2(Math.cos(yaw), Math.sin(yaw));
    const pulse = 7.5 + Math.sin(performance.now() * 0.005) * 2.2;

    ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
    ctx.beginPath(); ctx.moveTo(px, py); ctx.arc(px, py, 22, viewAngle - 0.45, viewAngle + 0.45); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = "rgba(16, 185, 129, 0.65)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(px, py, pulse, 0, Math.PI * 2); ctx.stroke();

    ctx.save(); ctx.translate(px, py); ctx.rotate(faceAngle);
    ctx.fillStyle = "#10b981"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(7.5, 0); ctx.lineTo(-4.8, -4.6); ctx.lineTo(-2.5, 0); ctx.lineTo(-4.8, 4.6); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  /** Draws fallback camera position dot when player avatar has not spawned yet. */
  drawCamera(ctx, camPos, target) {
    const [cx, cy] = this.worldToCanvas(camPos.x, camPos.z);
    const [tx, ty] = this.worldToCanvas(target.x, target.z);
    const angle = Math.atan2(ty - cy, tx - cx);
    ctx.fillStyle = "rgba(56, 189, 248, 0.32)";
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 20, angle - 0.45, angle + 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0ea5e9"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}
