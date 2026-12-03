/**
 * Handles exterior waiting, boarding/driver chat, aisle walks, and Village Gate disembarkation beats.
 */
export class IntroBoardingBeats {
  /** Updates Beat 1 (0-19s): waiting at sunset city stop while bus approaches from afar. */
  static updateWaiting(t, dt, ctx, cam, flags, isPlaying) {
    const { busGroup, doorMesh, wheels, vrm, phone, earphones, suitcase, camera, sfx } = ctx;
    const arriveP = Math.max(0, Math.min(1, (t - 2.5) / 15.0));
    busGroup.visible = true; busGroup.position.set(1.8, 0, -210 + (1 - Math.pow(1 - arriveP, 2.2)) * 210);
    if (isPlaying && t >= 0.2) sfx.updateCityAmbience(1.0);
    if (isPlaying && t >= 2.0) sfx.updateEngine(arriveP, t < 17.5 ? 1 - arriveP * 0.7 : 0, 1.0);
    if (t >= 3.0 && t < 17.5) wheels.forEach((w) => { w.rotation.x += dt * (1 - arriveP) * 14; });
    if (t >= 13.5 && !flags.hornPlayed) { flags.hornPlayed = true; sfx.playBusHorn(); }
    if (t >= 17.5 && !flags.hissPlayed) { flags.hissPlayed = true; sfx.playDoorHiss(); }
    doorMesh.position.z = t > 17.5 ? 3.7 - Math.min(1, (t - 17.5) / 1.2) * 1.4 : 3.7;
    vrm.scene.position.set(5.4, 0.16, 3.7); vrm.scene.rotation.y = -Math.PI / 2 - 0.35 * (1 - Math.min(1, Math.max(0, (t - 12) / 1.8)));
    suitcase.position.set(5.6, 0.16, 3.12); suitcase.rotation.set(0, -Math.PI / 2, 0);
    phone.visible = false; earphones.visible = false; suitcase.visible = true;
    ctx.playClip("Idle"); cam.updateArrivalCamera(t, dt, camera);
  }

  /** Updates Beats 2 & 3 (19-36s): pull suitcase aboard, chat with driver, then walk down aisle. */
  static updateBoardingAndAisle(t, dt, ctx, cam, isPlaying) {
    const { busGroup, vrm, suitcase, camera, sfx } = ctx;
    if (t < 30) {
      const walkP = Math.min(1, (t - 19) / 4.5), px = 5.4 - walkP * 3.5;
      const stepP = Math.max(0, Math.min(1, (3.75 - px) / 0.6));
      const py = 0.16 + stepP * 0.72;
      if (isPlaying) { sfx.updateCityAmbience(0.65); sfx.updateEngine(1.0, 0.0, 0.65); }
      vrm.scene.position.set(px, py, 3.7); vrm.scene.rotation.y = -Math.PI / 2;
      suitcase.visible = walkP < 0.92; ctx.playClip(walkP < 0.96 ? "Walk" : "Idle");
      cam.moveCamera(camera, 7.6 - walkP * 1.8, 2.05, 6.8 - walkP * 1.2, px, 1.5, 3.7, dt, 4.0);
      return;
    }
    const p = (t - 30) / 6.0;
    if (isPlaying) { sfx.updateCityAmbience(0.45); sfx.updateEngine(1.0, 0.0, 0.55); }
    busGroup.position.set(1.8, 0, 0); suitcase.visible = false;
    vrm.scene.position.set(1.85, 0.88, 3.6 - p * 3.5); vrm.scene.rotation.y = Math.PI;
    ctx.playClip("Walk"); cam.updateCabinCamera(t, dt, camera, vrm.scene.position);
  }

  /** Updates Beats 10 & 11 (138-155s): walk forward down aisle and step off bus at Village Gate. */
  static updateExitAndDisembark(t, dt, ctx, cam, isPlaying) {
    const { doorMesh, vrm, phone, earphones, suitcase, camera, sfx, playClip } = ctx;
    doorMesh.position.z = 2.3; phone.visible = false; earphones.visible = false;
    if (t < 144) {
      const wP = (t - 138) / 6.0;
      if (isPlaying) { sfx.updateCityAmbience(0.0); sfx.updateEngine(0.45, 0.0, 0.45); }
      playClip("Walk");
      vrm.scene.position.set(1.85, 0.88, 0.1 + wP * 3.6); vrm.scene.rotation.y = 0;
      cam.updateCabinCamera(t, dt, camera, vrm.scene.position);
      return;
    }
    if (isPlaying) sfx.updateEngine(Math.max(0, 1 - (t - 144) / 8), 0.0, 0.4);
    const p = Math.min(1, (t - 144) / 8.8), px = 3.0 + p * 4.2;
    const stepDown = Math.max(0, Math.min(1, (px - 3.15) / 0.6));
    const py = 0.88 - stepDown * 0.72;
    vrm.scene.position.set(px, py, 3.7); vrm.scene.rotation.y = Math.PI / 2;
    suitcase.visible = true; playClip(p < 0.98 ? "Walk" : "Idle");
    cam.moveCamera(camera, 8.4, 2.05, 8.8 - p * 0.8, px + 0.8, 1.45, 3.7, dt, 4.0);
  }
}
