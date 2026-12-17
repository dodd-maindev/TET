export const SOFA_HEIGHT = 0.44;
export const TABLE_HEIGHT = 0.53;

// A reservation starts as soon as a character sets off, including Alice.
export function seatFree(x, z, npcs, self = null, playerSeat = null) {
  const overlaps = p => p && Math.abs(p.x - x) < 0.5 && Math.abs(p.z - z) < 0.82;
  if (overlaps(playerSeat)) return false;
  return !npcs.some(n => n && n !== self && n.group.visible && (
    (n.isSeated && overlaps(n.group.position)) ||
    (n.state === "walking_task" && n.seatOnArrive && overlaps(n.taskPath.at(-1)))
  ));
}

export function sofaSpot(spot, npcs, playerZ) {
  if (spot.id !== "sofa-l" && spot.id !== "sofa-r") return spot;
  const x = spot.id === "sofa-l" ? -1.60 : 1.60;
  const options = [-1.10, -0.10].sort((a, b) => Math.abs(a - playerZ) - Math.abs(b - playerZ));
  const z = options.find(value => seatFree(x, value, npcs));
  return z == null ? null : { ...spot, x, z, seat: [x, 0, z, SOFA_HEIGHT] };
}
