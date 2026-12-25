I corrected `design\specs\metalworking-station.md` in place. The checker passed ("Spec ready: 8 milestones") at **9,997 words**. All 18 checks, 15 edge cases, 8 milestones and every hook remain. Everything was traced in code only; nothing was run in the game.

**Serious** (files under `src/things/` unless noted)
- Crafting accepts only the `stir` use, and its use code expects a vessel. The spec now gives `registerUse` a product list, which also enforces the gun ban (`crafting-system/catalogue.ts`, `index.ts`).
- Go-kart frames exceed the 1,200 mm hand limit, so pick-up always failed and blocked later jobs (`inventory-and-ownership`).
- Bystander reactions relied on `seen`, which stops at 4 m when indoor light reads 0. They now use distance, angle and layers (`perception/senses.ts`, `scene.ts`).
- The old machines share one room mesh and cannot be hidden later, so the choice is made when the room is built (`src/project-shop.ts`).
- Work points sat behind solid blocks and were moved (`interaction-arbitration/geometry.ts`, `src/room.ts`).
- One setup error stops every feature. Load failures are now caught inside the item, and the restart check covers the whole host (`feature-modules`).

**Medium**
- Closed or unpowered machines showed no prompt, so this item now supplies one (`crafting-system/thing.ts`).
- One shared station owner would cancel jobs on every machine; each station now has its own (`crafting-system`).
- Test time now uses `when`, `sky` and `seed` (`tools/things/capture-harness/schema.mjs`).
- The performance check now compares two builds, because one feature cannot be removed from a running host (`tools/things/crafting-system/check.mjs`).
- No stagger motion or shop staff exist. The spec supplies a step-back clip and uses test actors.
- Household h0429 must be loaded first (`resident-model/thing.ts`).

**Low**
- The material count is 20, not 12 (the draft's own tables).
- Cart travel is 15.548 m, taking at least 9.72 s (recalculated).
- Permission cancels happen on the next update (`crafting-system`).
- Art and performance budgets are now labelled chosen, not measured.

**NEEDS A RUNNING GAME**
- Collision, floor height and camera clearance at all stages, including the new E5 bay
- Which side of the E7 laptop the player uses
- `tests/approach.test.mjs` (package `three` is not installed here)
- Hand, tool and workpiece contact, and how the step-back looks
- Arc flash levels, spark collisions and sound balance
- Cost of spark collision and 30-per-second hearing samples
- Triangles, draw calls, texture memory and the 1.0 ms limit
- Detail-level pixel differences
