**Checker:** passed. **Word count:** 9,991. I cut prose and turned some tables into lists to get under 10,000. All 16 checks, 5 milestones and every hook remain. Nothing was run in the game.

**Serious**
- The Central and Lawn Wide cameras had blocked views, and Lawn Wide's yaw was measured from the wrong axis. Both moved (`campus.json`, `camera.ts`).
- Storm speed used `mean`, which is a vector. It now uses `m`, `still` and `headroom` (`wind-field/field.ts`).
- A setup error stops every feature and the map, so file failures are now caught inside `setup` (`feature-modules/index.ts`, `main.ts`).
- Harness cases cannot make timed calls, restart or reload. Milestone 1 now delivers `probe.mjs` (`capture-harness/schema.mjs`, `run.mjs`).
- `updateTree` and `setSeason` refuse equal or older revisions (`tree-framework.md`).
- The `prop` asset budget would refuse this tree. It now uses `section` (`asset-pipeline/index.ts`).

**Medium**
- The landing test now uses `lawnAt`, surface codes and `Physics`, and skips the tree's own circle (`grass.ts`, `physics.ts`).
- Fixed solids do not stop residents or traffic, so occupancy readers are specified (`physics.ts`, `tree-silver-maple.md`).
- A refused save keeps its bytes and blocks later writes (`feature-modules/storage.ts`).
- Clock skips can be interrupted and clear pins, so check 12 was rewritten (`game-clock/live.ts`, `index.ts`).
- Sounds may not start until loaded and unlocked (`audio-system/index.ts`).
- The inventory must stage pears again when `infer` is registered (`feature-modules/index.ts`).
- Check 11 now forces the blocked strip, because paving only just touches it (`ground.bin`).

**Low**
- `instant` and `pin` take milliseconds (`game-clock/thing.ts`, `live.ts`).
- 122 rows fall inside the map square, not 123, so up to 74 more trees, not 75 (`cover.bin`, city data).
- Flight figures are now 798.9 m and 497.8 m (`aerial.ts`).
- `registerFinish` returns a disposer and rejects duplicate IDs (`material-library/index.ts`).

**NEEDS A RUNNING GAME**
- Whether each view is really clear; the sight lines used simple egg-shaped crowns.
- Light and leaf glints from Central, which faces south.
- The final surface codes under the landing strips.
- Save size, mesh memory, exported triangle counts and frame times.
- Whether the four forms, and the reduced and full detail, match by eye.
- How the crack, swing and thud look and sound.

The tree framework, the city inventory and this item must be built before any of these can be tested.
