import * as THREE from "three";

export function advanceClearing(ctrl,dt) {
    for (const g of ctrl.gliding) {
      g.t = Math.min(1, g.t + dt * 2.4);
      // Lift clear of the other bowls before carrying across the table.
      const travel = THREE.MathUtils.smoothstep(g.t,.24,.86);
      g.obj.position.lerpVectors(g.start,ctrl.sinkLocal,travel);
      g.obj.position.y += .38 * THREE.MathUtils.smoothstep(g.t,0,.24) * (1-THREE.MathUtils.smoothstep(g.t,.86,1));
      g.obj.userData.entity.syncBoundsFromMesh();
      if (g.t >= 1) g.obj.visible = false;
    }
    if (ctrl.gliding[0]?.t >= 1) ctrl.gliding.length=0;
}
