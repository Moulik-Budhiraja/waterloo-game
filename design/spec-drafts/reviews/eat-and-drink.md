**Checker:** passed ("Spec ready: 6 milestones"). **Words:** 9,996. All 19 checks and 6 milestones remain. Everything below was traced in code, not run. Paths are under `src/`; `F/` means `things/food-and-drink-items/`.

**Serious**
- Seated put-down could never win E: `F/tables.ts`, `things/player-activity-state/index.ts`, `things/interaction-arbitration/index.ts`.
- The talk offer is hidden while food is held, so the sharing check could not be set up: `life.ts`.
- Space does not cancel a portion, and the map gives `cancel` alone: `things/player-activity-state/index.ts`, `input.ts`, `main.ts`.
- Lab food gets no fitted grip: `things/held-props-and-grips/orders.ts`.
- Food already heals 10 HP per portion (5 for snack or cone): `things/damage-model/thing.ts`.
- Dirty plates and pints go into the pack when there is room: `F/journal.ts`.
- The takeout fork is raised for less time than assumed, 41 mm from the mouth socket: `lazeez-food.ts`.
- `when` must be local time: `things/capture-harness/browser.mjs`.
- Residents' servings are drawn only after a gift or delivery: `F/draw.ts`. The lab serves only the player: `F/thing.ts`.
- Willingness breaks case 5 of `tools/things/food-and-drink-items/game.mjs`; milestone 4 now updates it.

**Medium**
- One setup error stops every feature, and restart affects all: `things/feature-modules/index.ts`.
- Bins work only indoors, and a full bin is silent: `F/bins.ts`.
- Refusal must come before the acceptance line, and opened gifts need their own notice: `connections.ts`.
- Recipe and unit portion counts can differ: `F/draw.ts`.
- Crowd limits are 43 desktop and 26 phone: `crowd.ts`.
- Pinned residents must be placed again after reload: `game.mjs`.
- Performance limits are now labelled chosen, not timed.

**Low**
- Four portions take 363 updates (6.05 s), not 364.
- Pizza and shawarma point counts corrected; no point sells `short-2`, `tall-1` or `pint-1`: `F/directory.ts`.
- Lunch delivery also starts a resident eating: `city-state.ts`.
- Throw speeds corrected: `things/physics-and-ragdoll/product.ts`.
- Five missing test files added.

**NEEDS A RUNNING GAME**
- Whether a Lazeez place setting has a free seat within 0.80 m of the seated shoulder, with both reach paths clear.
- Whether every form meets the 8 mm mouth gap and penetration limits, standing and seated.
- Whether the resident, bin and 40-person grid points are clear.
- Whether the hand and head hide 90% of each new bite, and how the tilts and chewing look.
- Frame time, calls and triangles with 40 people eating, and how long 72,000 undrawn updates take.
