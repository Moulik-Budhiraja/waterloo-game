I checked and corrected `design/specs/mobile-home-park-homes.md` against the code. `spec.mjs` passes: "Spec ready: 5 milestones". It has 9,957 words and all 11 checks. I ran nothing in the game.

**Serious**
- The draft treated the shell, facade and window services as usable today, but they have specs and no code (`src/things/`). Milestone 1 now waits for them.
- The exterior door is already built, in one inward-opening size of 0.9204 × 2.044 m. The draft used a different size and swing (`exterior-door-family/fit.ts`).
- The damage rates don't exist. A skirt panel now breaks at 100 damage, not 25 (`damage-model/parts.ts`).
- Real ground reaches 4.93 m and came through the 4.80 m test pad. The pad is now a solid block at 4.95 m with a ramp, and all dependent heights and cameras are recalculated (`ground.bin`).
- Green Acre Park needs a wider playable border and ground grid, not only new terrain squares (`geo.ts`, `height.ts`).
- Season dates can't be set through the weather control. The check now pins full dates (`game-clock/live.ts`).
- One setup error stops every feature, so bad records must be skipped and reported (`feature-modules/index.ts`).

**Medium**
- Default windows were too tall and their frames too deep for these walls, and there is no single-hung type (`residential-window-family.md`).
- Arrival inside a raised home is refused, and rain and sound still act as if outdoors (`player-controller/controller.ts`, `main.ts`).
- The ball test hit a neighbouring panel; it now uses d = 2.05 m (geometry).
- The feet heights on the steps could not pass; the check now measures the treads (`player-controller/support.ts`).
- The registry needs dated closing records (`housing-registry.md`).
- Room sizes fall below the generator's minimums and need its owner's acceptance (`interior-layout-generator.md`).

**Low**
- The player is 0.58 m wide, not 0.60 (`cast.ts`).
- Harness cameras use 56°, not 55° (capture harness).
- Building classification has no name warning (`building-classification.md`).
- Phone starting limits and exact owner IDs are added (`ledger.mjs`, `design/wishlist`).

**NEEDS A RUNNING GAME**
- The pad clears finished surfaces, and house 222365343 hides and restores cleanly.
- Framing and readability of cameras C, W, E, D, U and I, including the number plate.
- The walk over the ramp, steps, sill and 0.80 m passage.
- The repair is refused while a body stands over the deck gap.
- Triangle, draw, memory and frame costs; all are chosen or calculated, not measured.
- The park view, once its ground exists.

---
Added by the worker, from the first (drafting) subagent's reply:
- The wishlist count is wrong. The 56 "static caravans" are in Québec (34), Iowa (21) and Illinois (1); Waterloo and Kitchener, Ontario have none. The spec uses 156 home outlines in Green Acre Park, Waterloo, and places none in Kitchener.
- The web search budget was used up, so these were not sourced: official definition and CSA Z241 (sites refused); floor height, frame depth, pier spacing; older roof curve, addition wall height; street photo of every site; locations of Kitchener's 15 homes and Waterloo's other 5.
- Still open: four possible carports and two outlines need review, and the performance budget owner must approve a larger share.
