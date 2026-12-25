The checker passed ("Spec ready: 5 milestones"). The spec is 9,964 words by `wc -w`. I edited only `design/specs/underwater-and-swimming-audio.md`, and nothing was run in the game.

**Serious**
- Pose W was outside the WMRC building. I replaced the pose and its camera (room layout, `tests/world.mjs`).
- `walk.go` puts P on PAC level 2, so I added `visit()` from milestone 1 (`src/main.ts`, `src/room.ts`).
- `Walker.swimming` is the wrong signal for a splash. Entry now fires when the feet cross the water level (`src/physics.ts`, `player-controller/step.ts`).
- An insert that fails when the engine restarts is silently dropped, so the promised retry never happened (`audio-system/index.ts`).
- One setup error stops the whole game (`src/main.ts`).
- Check 6 could not pass, because hands and kick need about 0.4 to 0.65 s to stop (`Walker` script).
- "Spillway" missed the map's lowercase "spillway" (`campus.json`).
- The capture harness never turns sound on, so sound checks now use the item's own check script (`capture-harness/browser.mjs`).
- The water provider returns after each reload or reset and would break the mixer's checks, so `yield()` must be called again each time (`audio-mix-and-priorities/check.mjs`, `routes.mjs`).

**Medium**
- The underwater bed started inside the present dive, against check 10. Dive times are also corrected (`Walker` script).
- The frame-rate check compared the wrong times.
- Pool zones cover a corridor and a change room (room zones).
- Creek distance and time in check 12 were wrong.
- `onTeleport` is already taken, and loops survive teleports (`controller.ts`, `audio-system/index.ts`).
- Event times cannot use the audio clock, which does not exist until sound is turned on (`src/sound.ts`).
- The caption gate and new message were missing (`inventory.mjs`, `messages.ts`).
- The draft missed the existing player breath path (`voice-pipeline/effort.ts`).
- Pipeline scope, loading order and memory conflict with campus interiors were missing (`sound-asset-pipeline`, `ambience-campus-interiors.md`).

**Low**
- `acceptSwim` carries no vertical speed.
- Slow-frame limit, lake area wording, board heights and splash gains are corrected.

**NEEDS A RUNNING GAME**
- What all five poses and cameras show, especially the new W camera.
- Whether the hand is at the water at each hand entry in the player view.
- Whether the PAC and WMRC door walks, the R creek walk and the sprint circle run clear at the stated times.
- Whether a player can get over the boardwalk railings.
- Update, audio-thread and memory limits, none of which has been measured.
- How everything sounds, including all "chosen" gains and times.
