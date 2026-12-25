The checker passed ("Spec ready: 5 milestones") at 9,013 words. I corrected only `design\specs\tree-red-and-freeman-maple.md`. Everything was traced in code; nothing was run in the game.

**Serious**
- Unbuilt services were described as existing. The draft now says what exists and what each milestone needs (`src/things/`, `src/trees.ts`).
- The columnar habit override could not work; it now uses full cultivar names (`design/specs/tree-framework.md`).
- A setup failure stops every feature, so fallbacks are now caught inside `setup` (`src/things/feature-modules/index.ts`).
- Checks had no way to change the date; they now use `walk.clockQA.pin` (`src/things/capture-harness/browser.mjs`, `src/things/game-clock/live.ts`).
- High flight draws a separate tree scene, so check 11 now needs framework milestone 3 (`src/aerial.ts`, `src/travel.ts`).

**Medium**
- Phenology keys need the owner prefix (`src/things/seasonal-phenology/profiles.ts`).
- `release` means falling keys, not keys on the tree (`src/things/seasonal-phenology/curves.ts`).
- Framework tint cannot show crimson; checks 8 and 14 now depend on fall-colour milestone 2 (`design/specs/fall-colour.md`).
- Leaf and blossom ownership was undefined (`design/specs/fall-colour.md`, `design/specs/spring-bloom-sequence.md`).
- `wait` gates run only once, so QA controls now return promises (`src/things/capture-harness/thing.ts`).
- `walk.redMapleQA` lacked needed controls and its getter (`src/main.ts`).
- TREEID was used as the inventory ID (`design/specs/city-tree-inventory.md`).
- Check 9 had no definite interval; it now covers 8 to 22 October (`src/things/seasonal-phenology/curves.ts`).
- The framework calls `registerPart`, and duplicates throw (`src/things/level-of-detail/index.ts`).

**Low**
- The Park player stands on parking-lot asphalt, not grass (`public/assets/cover.bin`, `campus.json`).
- Row 981 is 48 degrees off the Columns heading, so it is judged from Columns Wide (`public/assets/campus.json`, `src/camera.ts`).
- The 0.5 ms and 10 percent limits are now labelled as not measured (no timing exists).
- Check 6 now names its real data file (`tools/world/findings/spec-seasonal-phenology/groups.ndjson`).

**NEEDS A RUNNING GAME**
- Whether a parked car blocks or pushes the Park camera.
- Whether `landing` accepts the exact Columns point.
- Whether the Columns follow view shows row 981.
- Draw times for the fallback and maples, and the season update against 0.5 ms.
- How the April haze, bark blend, forks and three outlines look, and whether flight images match. These also need the unbuilt tree framework.
