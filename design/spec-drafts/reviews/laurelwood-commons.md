The checker passed ("Spec ready: 6 milestones") at 9,994 words. I edited only `design\specs\laurelwood-commons.md`. All 21 checks remain. They were traced in code, not run.

**Serious**
- **Register changes:** wrong producer, serial and revision rules (`landmark-register/operations.ts`).
- **Register data:** three shops need appointments, two streets are wrong, and holiday exceptions are always empty (`city.mjs`, `city.json`).
- **Doors:** the back-door size would be rejected, and sliding doors already exist (`exterior-door-family/fit.ts`, `commercial.ts`).
- **People:** customers do not appear by themselves, and test bodies cannot be talked to (`src/crowd.ts`).
- **Test time:** the clock is held and never goes back, and retries need `__take.advance` (game-clock `live.ts`, capture harness).
- **Corner walk:** its straight line crossed the store row; now 28.7 m, 14.9 s (the draft's own outlines).
- **Rooms and awnings:** they would not count as inside or covered (`environment-state/geometry.ts`, `local.ts`, `main.ts`).
- **Test site:** it needs pages with ground, cover and navigation (`world-streaming/index.ts`, `main.ts`).

**Medium**
- `visibleRooms` returns floor numbers (`level-of-detail/index.ts`).
- Indoor routes, curb labels and the wheelchair test were wrong (`navigation/index.ts`).
- No shared "dark" flag exists (`night-light-rendering/photometry.ts`).
- The walk-limit switch was in the wrong place (`geo.ts`, `hud.ts`).
- The stock performance session fails at this site (`performance-budget/pairs.mjs`).
- `crossed` lists skipped openings and closings (`landmark-register/index.ts`).
- Damage saving and pane ownership were wrong (`damage-model/world.ts`).
- Uncaught errors stop more than this item (`feature-modules/index.ts`).
- Stall rows overlapped the lane, doors and patio; the total is still 300 (the draft's coordinates).
- Views B, J and K missed required objects (recomputed cameras).
- The photo position in check 21 falls inside the lot pylon; milestone 2 must refit it.

**Low**
- `campus-bench` is unpublished (`court-bench/manifest.json`).
- `bindFrontage` was credited to the wrong item (business-signage-family spec).
- Blocked-door behaviour (door family), a roof pixel, dependency status and budget labels were corrected.

**NEEDS A RUNNING GAME**
- All pixel positions, and whether any pose is blocked
- Frame time, memory and draw calls on Ralph and a real phone
- Detail changes within 1 of 255
- Likeness, including the photo refit
- Whether a resident placed in a shop can be selected and talked to
- Door, bollard and planter contact in motion
- Appearance of lights, snow and dry floors
