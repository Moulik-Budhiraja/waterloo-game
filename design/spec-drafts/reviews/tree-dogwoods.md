The checker passes ("Spec ready: 4 milestones"). `design\specs\tree-dogwoods.md` is now 9,168 words, with all 15 checks and 4 milestones kept. Paths below are relative to the project folder.

**Serious**
- **Winter triangles:** the draft used 84 snow patches for every model. Pagoda, grey and red osier would exceed the 8,192 limit, with grey at 9,456. I chose lower patch counts and recomputed the scene totals. The winter-trees owner must agree to them (`design/specs/winter-trees.md`, `design/specs/tree-framework.md`).
- **Pagoda layers:** branches rose out of their own leaf band, closing the gaps. I set new angles, checked by arithmetic at every table size (size table in the spec).
- **Current time:** `game-clock.now()` ignores a pinned clock, so picking fruit after a pin would be refused. The spec now uses `environment-state` (`src/things/game-clock/live.ts`, `src/things/environment-state/service.ts`).
- **Reloads in checks 11 and 12:** a restart drops the clock pin, calm wind, date shifts, forced crops and staged trees. The restore steps are now listed (`src/things/feature-modules/index.ts`, `src/things/seasonal-phenology/thing.ts`).

**Medium**
- **Failed saves:** nothing is thrown, so check 12 now reads the status `pending` after 300 ticks (`src/things/save-state/store.ts`, `src/things/capture-harness/browser.mjs`).
- **Finishes:** these outlive a restart, so skipping their disposers would stop the map (`src/things/material-library/index.ts`).
- **Check 12 order:** it now pins back to 14 September and has corrected socket counts.
- **McDougall wide view:** a 25 m tree stands 10.1 m from the line. I added a warning and a fallback (`public/assets/campus.json`, `src/canopy.ts`).

**Low**
- **Check 9:** grey is 33 clusters on 1 November, not 34, because that day has 25 hours (`src/things/seasonal-phenology/curves.ts`).
- **Other gaps filled:** a texture layout, the exact `identify({latin})` call, and picks kept for absent trees.

Running the project's curve code confirmed the other leaf and flower counts and the 1,074-name claim. The city counts, trunk circles and sampled ground heights also match the data files.

**NEEDS A RUNNING GAME**
- Whether the 25 m tree hides the pagoda in the McDougall wide view.
- Whether the pagoda's gaps, the kousa's white and all five outlines are recognisable.
- Whether the restore steps reproduce the same picture after a restart.
- Whether the texture cells look sharp and bark repeats without seams.
- Frame time, draws, texture memory and the full-versus-reduced detail match.

The last two items, and most of the others, also need tree-framework and city-tree-inventory, which are not built yet.
