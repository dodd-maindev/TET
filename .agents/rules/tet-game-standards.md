---
trigger: always_on
---

# Vietnamese Tet 3D Game — Design, Emotional & Technical Standards

## 1. Emotional Direction & Visual Authenticity
- **Authentic Vietnamese Storytelling**: Preserve genuine Vietnamese Tet atmosphere — intro takes place on the afternoon of **22 Tháng Chạp** (catching the bus home from a modern sunset city with high-rises, arriving home in time to start Day 1 on 23 Tháng Chạp), transitioning cleanly to open Vietnamese countryside (patchwork rice paddies with raised earthen bunds, grassy roadside verges, connected concrete utility poles with sagging power lines, sparse roadside trees planted strictly on the verge — never floating inside paddies).
- **Smooth, Unhurried Cinematic Pacing ("Lắng Đọng") — STRICT RULE FOR ALL FUTURE DAYS**: This is a contemplative Vietnamese Tet cinematic story game, NEVER an arcade rush.
  - Scenic/village camera flyovers MUST last **`11–14 seconds`** with `smootherstep` easing (`t³(t(6t-15)+10)`) and 2–3 poetic subtitles — NEVER rush in 4–5s.
  - Door openings, room entries, and emotional beats MUST take **`2.2–2.8 seconds`** with natural breathing room.
  - Character animations (`Sitting.fbx`, bowing, waking, walking into cutscenes) MUST run at calm natural human speed (`0.85x–1.0x`, NEVER sped up to `1.35x–1.65x`).
  - Never snap cameras, character rotations, eyelids, or scenery abruptly; use slow natural eyelid open/close (~0.9–1.2s) and gentle fade-through-black transitions (~1.8–2.2s).
- **Synchronized Audio & Smooth Crossfades**: Match sound to visuals — progressive diesel engine & tire rumble growing louder as the bus approaches, dual-tone horn, pneumatic door hiss. NEVER abruptly cut (`audio.pause()`) background music between scenes; ALWAYS use smooth fade-out / fade-in crossfades (`1.0–2.8s`) and keep all chapter BGM in a unified musical palette (Vietnamese pentatonic C major / A minor, dan tranh, felt piano, bamboo flute).

## 2. Smooth Loading & Scene Transitions
- **Always Mask Heavy Loading**: Never leave the user on a frozen or stuttering frame during initial page load, skipping intro, or changing scenes/levels. Always show the Tet Loading Screen (`LoadingScreenPresenter`) with smooth fade-in/fade-out while loading VRM models, Mixamo FBX clips, compiling WebGL shaders, and capturing minimap snapshots.
- **Pre-Warm Everything**: Always call `renderer.compile(scene, camera)` and initialize Web Audio buffers before playback begins so there are zero mid-scene hitches.

## 3. Gameplay Controls & UI Polish
- **Custom Tet Cursor & Reticle**: Use the custom golden-crimson SVG cursor when unlocked and the golden diamond center reticle when Pointer Lock is active.
- **Easy Pointer-Lock Toggle**: Right-click toggles Pointer Lock on/off (with browser context menu suppressed on canvas) so the player can effortlessly free the mouse to click the minimap and HUD buttons while keeping left-click for interactions.
- **Third-Person Camera**: Third-Person only, mouse-wheel smooth zoom (`2.2m–12.5m`), and **Hold `V`** for smooth bird's-eye full-village overview (releasing `V` returns smoothly to the character).

## 4. Technical Rules (Three.js + VRM + Mixamo)
- **VRM Orientation**: After `VRMUtils.rotateVRM0(vrm)`, character faces `+Z`. Normalized arm axes: `leftUpperArm` `-Y` brings arm forward; `rightUpperArm` `+Y` brings arm forward. Keep handheld props at chest height (`y ≈ 1.64`) clear of knees and hands.
- **Character Motion**: Strip X/Z root motion from Mixamo locomotion loops (`Idle/Walk/Run/Jump`), keep full XYZ root motion on `Sitting.fbx` (`keepHorizontalRoot = true`), ground feet via downward raycasting, lock jump direction from live WASD input, and zero horizontal speed during crouch/landing phases.

## 5. Hard-Won Anti-Regression Checklist (MUST VERIFY BEFORE EVERY REPLY)
- **Zero Runtime Light Additions or Toggles**: NEVER call `scene.add(new THREE.PointLight/SpotLight/DirectionalLight)` or toggle `.visible` on any group containing lights during gameplay or cutscenes — that changes WebGL `NUM_POINT_LIGHTS` and triggers a 1–3s GPU shader recompile freeze. Always pre-create all lights with `intensity = 0` at scene-build time so `renderer.compile()` compiles them behind the Loading Screen, and only animate `.intensity` at runtime.
- **Zero Body/NPC Clipping or Teleporting**: NEVER move a player or NPC straight through furniture/walls or teleport them into seats. Always route around furniture using `SeatPathfinder` (2D visibility-graph Dijkstra with obstacle box) or room-archway waypoints, and verify 0 intersections across all approach angles with a quick Node script before replying.
- **Measure Exact VRM Bone & Prop Coordinates**: NEVER eyeball VRM bone rotations or prop offsets. For `Sitting.fbx`, stand `+0.47m` in front of the seat center and compensate `hips` backward tilt (`spine +0.22`, `chest +0.14`, `neck/head` upright) so the back and head stay straight. For sleeping, keep ONLY the head on the pillow, tuck relaxed arms inside a soft curved duvet (never a thick sharp box), and hide nameplates during cutscenes.
- **Living NPCs & Authentic 3D Props**: NPCs must NEVER stay stuck waving forever — greet briefly on arrival, then transition to realistic time-of-day chores or seated relaxation. Never use plain colored boxes/cylinders for focal Vietnamese Tet items (feast dishes, faucets, blankets, dish racks, TVs, couplets); build recognizable multi-part 3D geometry or painted textures.
- **Strict Chore-to-3D-Asset Integrity (ZERO Phantom Props)**: NEVER create an NPC chore label (e.g., "soạn bát đũa trên kệ bếp", "lau tủ trà", "viết chữ Nho", "xếp mâm ngũ quả") unless the ACTUAL recognizable 3D target prop exists at those exact world coordinates AND the NPC's handheld prop + bespoke animation match 100% upon arrival. Always assemble multi-part handheld props in a single local-axis sub-group before rotating.
- **Camera Framing & Near Plane**: Keep `camera.near <= 0.15` for indoor close-ups so props (photo frames, lamps) never near-clip. Frame activities generously (full-body rear-side view for sink washing; wide family shot showing all seated members for dinner).
- **Hierarchical Quest UI**: Keep quests structured as **Main Chapter -> Sub-Quests** in the warm Tet parchment HUD and ensure `completeQuest()` reliably advances on completion.
- **100% On-Foot Movement — STRICT ZERO TELEPORTING**: NEVER teleport the player or NPCs across rooms, doors (`onExitToYard()`), bridges, photo spots, or seats (`position.set()` / instant `sitAtTable()`). Seated NPCs MUST stand up (`standFromTable()`) and walk step-by-step along collision-checked waypoints; players walk/run freely to spots and sit via smooth `setPosture("sit", ...)` walk-in.
- **Post-Cutscene State Hold & Narrow Corridor Safety**: NEVER release an NPC back to its roaming loop while an outro dialogue is still open (hold explicitly, e.g., `photo_hold`, until the dialogue callback closes), and disable sideways player-repulsion on narrow bridges/paths so NPCs never steer into railings.
- **Handheld Prop Persistence & Context-Aware Dialogue**: When animating a handheld prop (machete, broom, carry), set `npc.state = "busy"` and ensure `prop.visible = true` after `animateLimbs()`; nearby NPCs MUST react to active companion/story state instead of showing generic choices.
- **Watertight 3D Geometry & Performance Budget**: Verify in Node before replying that roofs/hulls/altars have closed perimeters, camera sightlines have zero occlusions, every NPC reuses `NpcAvatarResourceCache`, distant zero-light groups are distance-culled, and static colliders run through `CollisionSpatialGrid`.
