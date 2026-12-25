The checker passes ("Spec ready: 6 milestones") at 9,986 words. I edited only `design/specs/department-store-interiors.md`. Nothing was run in the game; every correction was traced in code. Proof files are under the project folder.

**Serious**
- **Carrying:** each hand holds one object, so carrying six garments while opening doors was impossible. I added a carry loop (`src/things/inventory-and-ownership/graph.ts`).
- **Seated prompts:** the tester and mirror always lost to "Stand" (`src/life.ts`, `src/things/interaction-arbitration/index.ts`).
- **Fitting mirror:** any look input closes the view, it times out after 8 s, and changing target cuts. I added two opt-in fields (`src/close-view.ts`, `src/camera.ts`).
- **Room doors:** `bind` was the wrong call, and prompts are Push/Pull. Lab mounts are not found by themselves (`src/room-door.ts`, `src/things/door-handling/district.ts`).
- **Breaking doors:** door handling can remove only glass panes (`src/things/door-handling/district.ts`).
- **Lab room:** it would have closed itself, had a 4.13 m ceiling and lacked a light map (`src/interiors.ts`, `src/room.ts`, `src/lighting.ts`).
- **Startup:** a missing `requires` name or a setup error stops every feature and the map (`src/things/feature-modules/index.ts`).

**Medium**
- Damage parts would have been registered twice (`src/things/damage-model/world.ts`).
- Check 5 named the wrong room for its mirror position (the draft's own geometry).
- Belt lanes were too narrow (`design/specs/checkout-counters-and-tills.md`).
- `quote`, `hold`, `pick` and `checkout` belong to `ShopStock` (`design/specs/shop-stock-and-assortment.md`).
- Detail steps happen at 86 and 21 pixels, not 96 and 24 (`src/things/level-of-detail/policy.ts`).
- Timing needs `recordCosts` connected (`src/things/performance-budget/index.ts`).
- Gate name, camera angles, injected faults and clock setup corrected (`tools/things/capture-harness/run.mjs`, `src/things/capture-harness/browser.mjs`).

**Low**
- Player radius is 0.29 m, not 0.35 m (`src/things/player-controller/cast.ts`).
- The indoor lens is 68° (`src/camera.ts`).
- Racks reach 1.95 m (`design/specs/retail-shelving-and-displays.md`).
- Mirror memory now includes depth, giving 21.2 and 13.4 MiB (arithmetic).
- Wall words in O wide are only 6–8 pixels tall (arithmetic).
- I found no hand washing in `src/*.ts`.
- To stay under 10,000 words I shortened references and prose. No check, milestone or hook was removed.

**NEEDS A RUNNING GAME**
- Lab floor height, and whether each view pose settles.
- Look input that aims at the tray from the stool.
- Whether the whole body shows in the mirror, and whether wall words are readable.
- Player passing the 0.67 m door, and the door closing behind them.
- Whether a disposed door leaf stays gone after rebinding.
- Real draw calls, triangles, memory, timings and save size.
