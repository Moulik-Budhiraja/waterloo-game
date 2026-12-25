The checker passes ("Spec ready: 6 milestones"). `design/specs/ion-light-rail-vehicles.md` is 9,993 words, with all 25 checks and 6 milestones kept. I ran only the checker and Node scripts, not the game or the tests.

**Serious**
- Uppercase and dotted part IDs, and one asset with five variants, would fail validation: `src/things/asset-pipeline/index.ts`.
- Shared 2,048 textures can't live in the GLBs, and no reusable BC7 loader exists: `tools/things/asset-pipeline/measure.mjs`, `src/things/material-library/resources.ts`.
- The fallback wrongly assumed one feature can fail alone: `src/things/feature-modules/index.ts`.
- 07:59:50 is not a valid start time, and the test clock stands still: `tools/things/capture-harness/schema.mjs`, `src/things/movement-test-courses/sites.ts`.
- Trains already avoid people. Milestone 4 would have let them pass through people before Milestone 5 added hits: `src/ion.ts`.
- Each train already carries a driver and seven riders, and at most 43 people are drawn: `src/crowd.ts`.
- `state.open` has many readers that per-door state would break: `src/transit.ts`, `src/park-crossings.ts`, `src/things/perception/cabins.ts`.
- Platform door buttons had no way to be offered: `src/life.ts`.
- Views in checks 1, 9, 13, 14 and 21 couldn't show or reach their subject: `src/camera.ts`, traced geometry.
- Node tests never load the new model: `tests/stations.test.mjs`.

**Medium**
- Lamp ownership: `src/things/night-light-rendering/live.ts`.
- Four trains without a timetable in bus-duty mode: `src/main.ts`.
- A page reload doesn't restore the player's seat: `src/main.ts`.
- Two door cycles don't fit the 20 s stop: `src/ion-day.ts`.
- 13.94 m/s never occurs in timetabled service: `src/ion.ts`.
- Check 24 needs a real clock: `src/things/capture-harness/browser.mjs`.
- `sedan` review reference doesn't exist yet: `tools/things/art-reference-set` is missing.
- Caller and test lists were incomplete.

**Low**
- End letters are swapped from today's code: `src/light-rail.ts`.
- Eased door closing contradicted check 9.
- `s3-s01` had no position.

**NEEDS A RUNNING GAME**
- Whether trees or canopies block the camera views. A collision box partly blocks PLATFORM's view of the nose.
- Whether sign letters are readable at the stated distances.
- Today's frame time, draws and memory for two trains, needed before the 0.8, 1.5 and 0.4 ms limits mean anything.
- Whether L1 and L2 pass the pixel check.
- Whether E reaches the door from the new check 9 position.
- How the glass, night lighting and bellows look.
