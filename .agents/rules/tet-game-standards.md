---
trigger: always_on
---

# Vietnamese Tet 3D Game — Design, Emotional & Technical Standards

## 1. Emotional Direction & Visual Authenticity
- **Authentic Vietnamese Storytelling**: Preserve genuine Vietnamese Tet atmosphere — intro takes place on the afternoon of **22 Tháng Chạp** (catching the bus home from a modern sunset city with high-rises, arriving home in time to start Day 1 on 23 Tháng Chạp), transitioning cleanly to open Vietnamese countryside (patchwork rice paddies with raised earthen bunds, grassy roadside verges, connected concrete utility poles with sagging power lines, sparse roadside trees planted strictly on the verge — never floating inside paddies).
- **Smooth Cinematic Pacing**: Never snap cameras, character rotations, eyelids, or scenery abruptly. Use smoothstep/lerp easing for camera pans, slow natural eyelid open/close (~0.8–1.1s), and short fade-through-black transitions (~1.6s) when jumping across time or space (e.g., City → Countryside).
- **Synchronized Audio**: Match sound to visuals — progressive diesel engine & tire rumble growing louder as the bus approaches, dual-tone horn, pneumatic door hiss, and immediate intro music stop when entering the village to hand off to village BGM.

## 2. Smooth Loading & Scene Transitions
- **Always Mask Heavy Loading**: Never leave the user on a frozen or stuttering frame during initial page load, skipping intro, or changing scenes/levels. Always show the Tet Loading Screen (`LoadingScreenPresenter`) with smooth fade-in/fade-out while loading VRM models, Mixamo FBX clips, compiling WebGL shaders, and capturing minimap snapshots.
- **Pre-Warm Everything**: Always call `renderer.compile(scene, camera)` and initialize Web Audio buffers before playback begins so there are zero mid-scene hitches.

## 3. Gameplay Controls & UI Polish
- **Custom Tet Cursor & Reticle**: Use the custom golden-crimson SVG cursor when unlocked and the golden diamond center reticle when Pointer Lock is active.
- **Easy Pointer-Lock Toggle**: Right-click toggles Pointer Lock on/off (with browser context menu suppressed on canvas) so the player can effortlessly free the mouse to click the minimap and HUD buttons while keeping left-click for interactions.
- **Third-Person Camera**: Third-Person only, mouse-wheel smooth zoom (`2.2m–12.5m`), and **Hold `V`** for smooth bird's-eye full-village overview (releasing `V` returns smoothly to the character).

## 4. Technical Rules (Three.js + VRM + Mixamo)
- **VRM Orientation**: After `VRMUtils.rotateVRM0(vrm)`, character faces `+Z`. Normalized arm axes: `leftUpperArm` `-Y` brings arm forward; `rightUpperArm` `+Y` brings arm forward. Keep handheld props at chest height (`y ≈ 1.64`) clear of knees and hands.
- **Character Motion**: Strip X/Z root motion from Mixamo `hips.position`, ground feet via downward raycasting, lock jump direction from live WASD input, and zero horizontal speed during crouch/landing phases.
