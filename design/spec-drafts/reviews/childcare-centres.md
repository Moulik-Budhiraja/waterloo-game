The checker passed ("Spec ready: 6 milestones"). `design/specs/childcare-centres.md` is now 9,896 words. All 18 checks and 6 milestones remain. I traced everything in code and Node; nothing was run in the game.

**Serious**
- **Stalls:** the planned lot rows would draw nothing, because all 40 stall middles lie outside the lot (`src/stalls.ts`, `campus.json`). The item now draws its own.
- **Ground:** milestone 3 waited on general `stageGround` parts, which throw `Unknown run` (`ground-surfaces/refresh.ts`). It now uses `corrections.mjs`, with new codes for turf and sand.
- **Restart check:** `restart()` without `stop()` tests nothing (`feature-modules/index.ts`).
- **West exit:** the yard fence met the wall in the middle of the doorway. I moved the exit and added inner gates.
- **Kids & Company:** the building's only door is on the far side and its campus interior fills the floor (`campus.json`, `src/interiors.ts`). I added two doors and the interior change.
- **Light:** the game's lamps reach full brightness at 20, not 550 lux (`night-light-rendering/photometry.ts`).

**Medium**
- Pose P's camera and lens were wrong (`src/camera.ts`).
- Licences without a position cannot be placement rows (`placement-data/decode.ts`).
- The staff door opens into Preschool 4, not a corridor (footprint in `campus.json`).
- `environment-state` and `night-light-rendering` were missing from `requires`.
- `clockQA.pin` also needs a sky (`game-clock/live.ts`).
- Signs come from an offline catalogue (`sign-face-generator`).
- Closing gates need `exterior` records (`door-handling/providers.ts`).
- `Grid` cannot remove items, so still cars need their own cleanup (`src/geo.ts`).

**Low**
- Bright Starts has no skyline part (`src/city-skyline.ts`).
- The aisle is 6.0 m, not 6.5 m.
- The notch gate distances and the yard triangle sum were wrong (now 70,680).
- The room test is `tests/rooms.test.mjs`.
- Triangle and draw limits are now labelled unmeasured, with a baseline required first.

**Unconfirmed**
- I did not recheck the licence counts or image measurements against their web sources.
- The new door, gate and exit points are chosen, not observed.
- The university's Toby Jenkins floor plan asks for a sign-in. The Bright Starts plans sit in a restricted folder, and I did not open them.

**NEEDS A RUNNING GAME**
- Clear views from all poses and wide cameras once walls and furniture exist.
- Whether light levels 20 and 2 look right, and whether the ten-step fade is smooth.
- Frame times, draws, triangles and memory at P, B and A.
- Level-of-detail switches, and whether still cars appear or vanish in view.
- Gate closing against a body.
- How the new turf and sand look beside the lawn and under snow.

---
Added by the worker, from the first (drafting) subagent's reply: the web search budget was used up, so these were not sourced: licensed capacities; Bright Starts' floor plan, wall look and hours; Kids & Company's unit; fence heights and materials; local arrival counts; 2021 census shares, which are from memory.
