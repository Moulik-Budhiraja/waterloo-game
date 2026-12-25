I traced and corrected `design\specs\suburban-office-buildings.md`. The checker passed ("Spec ready: 6 milestones"), and the file is 9,268 words. All 20 checks and 6 milestones remain. I ran nothing in the game.

**Serious**
- **Building count:** 18 buildings qualify, not 19, with 489 bays. Block 150152312 belongs to `uptown-king-street-frontages` (landmark register).
- **Doors and lobbies:** the draft assumed working ones, but these blocks have only a painted entry (`src/layout.ts`, `src/interiors.ts`, `src/city-entries.ts`). Milestone 2 now adds them.
- **Replacing a building:** no way to do this exists. Milestone 1 now names the hooks (`src/buildings.ts`, `src/city-skyline.ts`, `src/things/world-streaming/local.ts`).
- **Parking rows:** they cannot be added while the game runs. They start in `tools/streets-parking.json` and are baked into map pages (`src/site.ts`, `src/stalls.ts`). Saved car numbers need converting.
- **Drive-in doors:** the door code accepts only 2.1336 m high, so both planned sizes are refused (`src/things/exterior-door-family/commercial.ts`).

**Medium**
- **Parking total:** 302 is the sum of row values; planned stalls are 463 (`public/assets/campus.json`).
- **Test setup:** corrected the adapter, camera angles, clock and reload steps (`src/things/capture-harness/thing.ts`, `browser.mjs`).
- **Check 14:** camera F1 cannot show all three roof screens; F2 can.
- **Check 4:** the player stood 18 m from the door they had to open.
- **Missing features:** requiring an unbuilt one stops the game (`src/things/feature-modules/index.ts`).
- **Classification:** it answers only for loaded areas (`src/things/building-classification/index.ts`).

**Low**
- Doors come from `exterior-door-family`, not `storefront-kit`.
- The 4.50 m ground floor is the shell generator's shop default, now labelled as chosen (`design/specs/building-shell-generator.md`).
- Added the missing dependent `independent-professionals` and the affected map tools.
- Cost limits are now labelled unmeasured; memory and shadow calls need the item's own report (`src/main.ts`).
- Unknown patch fields, zone kinds and part names are now refused.

**NEEDS A RUNNING GAME**
- Ground, collision and clear sight at views A, B, C and E
- Whether the Hagey entry and its walking route are clear
- Whether replacement and streaming return show no gap or doubled wall
- Actual frame time, triangles, draw calls and memory
- Whether reduced detail stays within 2 of 255
- How glass, frames, shades and night lighting look
