The checker passed ("Spec ready: 6 milestones"). `design\specs\campus-maker-spaces.md` is 9,991 words, with 20 acceptance checks. Everything was traced in code; nothing was run or seen.

**Serious**
- E5 shop, E5 2002 and DWE doors are solid fixed panels; milestones now replace them (`src/eng-structure.ts`, `src/eng-south-interior.ts`).
- Two glass fronts block a door or stand inside a room (`src/eng-foyer.ts`, `public/assets/assembly.json`).
- The E7 instructor desk stood in a working doorway (`src/project-shop.ts`).
- The E3 hatch is fixed glass; its travel was recomputed as 1.166 m (`src/eng-three-halls.ts`).
- Members and staff cannot be spoken to without a new `crowd.guests` hook (`src/crowd.ts`, `src/connections.ts`).
- Card authorisation serves only the athletics readers (`src/things/door-handling/admission.ts`).
- The WatCard is only a model, not an inventory item (`src/life.ts`).
- One setup error stops every feature (`src/things/feature-modules/index.ts`).
- Three check viewpoints were blocked; two moved, one added (`src/eng-plan.ts`).

**Medium**
- Pinning the clock does not change `service.now()` or fire events (`src/things/game-clock`, `tools/things/capture-harness/schema.mjs`).
- The `preparation` phase was missing (`src/things/game-clock`).
- The staff pool was empty; it now uses 161 adults between jobs (`public/assets/population.json`).
- Visit outcome fields, commit path and stale revisions were wrong (`src/things/relationships/index.ts`, `src/things/resident-model/index.ts`).
- Bays have only a front collision line (`src/eng-foyer.ts`).
- Room outlines, columns and furniture positions were wrong (`public/assets/assembly.json`).
- Gossip carries only the shove story (`src/things/reputation-and-gossip/index.ts`).
- Members clashed with E7 evening meetings (`design/specs/recipe-discovery.md`).
- Budgets are now labelled chosen and unmeasured (`src/main.ts`).

**Low**
- Bay wall, ceiling, door and reader dimensions (`src/eng-foyer.ts`).
- Door closer timing and early-leave result (`src/things/door-handling`).
- Work area depth (`src/exhibits.ts`).
- Orientation route: 33.8 m, 88.1 s.
- Probe and test names (`tools/things/crafting-system`).

**NEEDS A RUNNING GAME**
- Whether camera poses are clear and look right, especially WC, PS, WW and the level 2 gallery.
- Whether existing E5 bricks already make the bay side walls solid.
- Whether the card reaches an upright bay reader.
- Frame time, draw calls and texture memory in the hall.
- Whether guests survive the crowd limit (43, or 26 on a phone) in a full hall.
- Pixel differences at reduced detail.
- Appearance, light flicker and sound levels.
