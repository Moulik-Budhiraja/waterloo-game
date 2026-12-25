The checker passed ("Spec ready: 4 milestones"). The draft is 9,957 words. Everything below was traced in code or map data; nothing was run in the game.

Only `design\specs\house-split-level-raised-ranch.md` was edited. The proof files below are in the project folder.

**Serious**
- Lower floors sit under the terrain, so the player would be lifted to the lawn. Added a room adapter and terrain hole: `src/things/player-controller/support.ts`, `src/interiors.ts`.
- Old full-height house walls would block new doors: `src/physics.ts`.
- One `setup` error stops every feature: `src/things/feature-modules/index.ts`. A provider error fails the whole area move: `src/things/world-streaming/index.ts`.
- Mapped garage widths and front doors are driveway estimates, not surveys: `tools/city-access.mjs`. Number 260 also exceeded the depth limit, now 13.50 m.
- Check 8 waited for an `opened` event that does not exist, and doors start locked: `src/things/exterior-door-family/index.ts`.
- The damage model already saves part state, so the duplicate save was removed: `src/things/damage-model/model.ts`.
- Unbuilt services read as existing. They are now labelled, with fixture fallbacks.
- No Kitchener buildings are in the map, so checks 13 and 14 now have a fallback: `public/assets/campus.json`.

**Medium**
- Test setup now uses `when` and `seed`, a 56° recording lens and readiness staging. Frame timing uses the real clock: `src/things/capture-harness/browser.mjs`.
- Stairs support the player on a ramp, and the climb takes about 2.02 s, not 1.82 s: `src/physics.ts`.
- Caller and test lists corrected: `src/city-skin.ts`, `src/aerial.ts`, `tests/household.test.mjs`.
- Check 7 limits rear sliders to where the ground is low enough: `public/assets/ground.bin`.
- Check 10 revisions count per part: `src/things/damage-model/model.ts`.

**Low**
- Upper-siding rule: `src/city-homes.ts`.
- Skyline skips buildings under 12 m: `src/city-skyline.ts`.
- Walking speed is 1.93 m/s, not 1.4: `src/things/player-controller/drive.ts`.
- The 0.20 m wall rule now covers windows only, the overhead view no longer claims north is up, and the opening scene no longer swaps garage and living sides.

**NEEDS A RUNNING GAME**
- Whether the fixture and houses 325 and 260 are clearly visible from the check poses.
- Whether the room adapter stays in control beside `Interiors.enter`, with no lift to the terrain.
- Chase camera behaviour on the half-flights.
- Rain at the roof step, and light in the stairwell.
- Pixel equality between detail levels.
- Frame time, draw and memory costs; no baseline has been measured.
