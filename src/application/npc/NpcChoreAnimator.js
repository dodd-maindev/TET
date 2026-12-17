/**
 * Drives 11 distinct, physically recognizable Vietnamese Tet chore animations for stylized NPCs
 * (calligraphy writing, tea sipping, reading newspaper, betel rolling, fanning, sweeping, wiping,
 * stirring soup, pouring kettle, repairing electronics, and arranging altar/blossoms).
 */
export class NpcChoreAnimator {
  /** Applies the exact arm, head, and torso motion for the NPC's active Tet household chore. */
  static apply(animType, limbs, t, isTalking) {
    const { head, leftArm, rightArm } = limbs;
    const talkNod = isTalking ? Math.sin(t * 6) * 0.12 : 0;

    switch (animType) {
      case "write": // Calligraphy brush strokes over table while left hand steadies red paper
        leftArm.rotation.set(-0.92, 0, -0.18);
        rightArm.rotation.set(-0.98 + Math.sin(t * 3.2) * 0.14, 0, 0.16 + Math.cos(t * 4.5) * 0.18);
        head.rotation.set(0.15, Math.sin(t * 1.6) * 0.08, 0);
        return;

      case "sip": { // Periodic slow raise of teacup to mouth, gentle sip, then rest on lap
        const cycle = Math.max(0, Math.sin(t * 1.15 - 0.5));
        const lift = cycle * cycle;
        leftArm.rotation.set(-0.55, 0, 0.08);
        rightArm.rotation.set(-0.62 - lift * 0.95, 0, -0.12 + lift * 0.28);
        head.rotation.set(0.05 - lift * 0.14 + talkNod, Math.sin(t * 0.7) * 0.1, 0);
        return;
      }

      case "read": // Both hands hold open Tet Spring newspaper up at reading height
        leftArm.rotation.set(-1.12, 0, -0.24);
        rightArm.rotation.set(-1.12, 0, 0.24);
        head.rotation.set(0.22, Math.sin(t * 1.2) * 0.16, 0);
        return;

      case "betel": // Both hands brought close together rolling betel leaf & areca nut
        leftArm.rotation.set(-0.92 + Math.sin(t * 4.0) * 0.06, 0, -0.34);
        rightArm.rotation.set(-0.94 + Math.cos(t * 4.0) * 0.08, 0, 0.34);
        head.rotation.set(0.18, Math.sin(t * 1.4) * 0.06, 0);
        return;

      case "fan": // Brisk rhythmic bamboo fan waving near chest
        leftArm.rotation.set(-0.55, 0, 0.08);
        rightArm.rotation.set(-1.18 + Math.sin(t * 7.5) * 0.24, 0, -0.18 + Math.sin(t * 7.5) * 0.26);
        head.rotation.set(0.04 + talkNod, Math.sin(t * 0.9) * 0.12, 0);
        return;

      case "sweep": // Wide rhythmic side-to-side straw broom sweeping
        leftArm.rotation.set(-0.78, 0, -0.22 + Math.sin(t * 3.6) * 0.28);
        rightArm.rotation.set(-0.84, 0, 0.15 + Math.sin(t * 3.6) * 0.32);
        head.rotation.set(0.26, Math.sin(t * 3.6) * 0.16, 0);
        return;

      case "wash":
      case "wipe": // Horizontal figure-8 scrubbing across dining table or cabinet
        leftArm.rotation.set(-0.45, 0, 0.12);
        rightArm.rotation.set(-1.05 + Math.sin(t * 4.8) * 0.14, 0, 0.12 + Math.cos(t * 4.8) * 0.34);
        head.rotation.set(0.24, Math.cos(t * 4.8) * 0.12, 0);
        return;

      case "stir": // Continuous circular ladle stirring over steaming soup pot
        leftArm.rotation.set(-0.42, 0, 0.18);
        rightArm.rotation.set(-1.08 + Math.cos(t * 3.8) * 0.15, 0, 0.08 + Math.sin(t * 3.8) * 0.20);
        head.rotation.set(0.22, Math.sin(t * 1.3) * 0.10, 0);
        return;

      case "pour": { // Steady kettle pour into tea table cups
        const pour = Math.max(0, Math.sin(t * 1.3));
        leftArm.rotation.set(-0.48, 0, 0.12);
        rightArm.rotation.set(-1.02 - pour * 0.28, 0, 0.12 + pour * 0.22);
        head.rotation.set(0.26, 0, 0);
        return;
      }

      case "repair": // Leaning in with screwdriver twisting & checking TV cable box
        leftArm.rotation.set(-0.88, 0, -0.14);
        rightArm.rotation.set(-1.12 + Math.sin(t * 8.0) * 0.06, Math.sin(t * 8.0) * 0.35, 0.14);
        head.rotation.set(0.18, Math.sin(t * 1.5) * 0.12, 0);
        return;

      case "arrange": // Reaching up carefully to tidy couplets, altar fruit tray, or peach blossoms
        leftArm.rotation.set(-1.35 + Math.sin(t * 2.4) * 0.14, 0, -0.16);
        rightArm.rotation.set(-1.42 + Math.cos(t * 2.4) * 0.16, 0, 0.16);
        head.rotation.set(-0.12, Math.sin(t * 1.1) * 0.14, 0);
        return;

      case "cry": // Bowed head with hands raised alternately wiping away tears
        leftArm.rotation.set(-1.55 + Math.sin(t * 4.2) * 0.14, 0, -0.38);
        rightArm.rotation.set(-1.55 - Math.sin(t * 4.2) * 0.14, 0, 0.38);
        head.rotation.set(0.34 + Math.sin(t * 4.2) * 0.06, Math.sin(t * 2.1) * 0.08, 0);
        return;

      default: // Relaxed watch TV / conversation idle
        leftArm.rotation.set(0.045 + Math.sin(t * 1.8) * 0.025, 0, 0.10);
        rightArm.rotation.set(0.045 - talkNod, 0, -0.10);
        head.rotation.set(0.02 + Math.sin(t * 1.5) * 0.04, Math.sin(t * 0.8) * 0.14, 0);
    }
  }
}
