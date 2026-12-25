The checker passed ("Spec ready: 5 milestones") at 9,441 words. All 19 checks, 5 milestones and hooks remain. I only traced code and data; nothing was run in the game.

**Serious**
- Pose E was inside Knox Presbyterian Church; it is now (1392, 542) (`campus.json`).
- Loading models in `stage` could block ground loading for everyone (`world-streaming/index.ts`).
- One bad row rejects its whole map cell, so works are queried tile by tile (`placement-data/decode.ts`).
- Models not built until later milestones would have been requested, and a missing file aborts captures; added `not built` (`capture-harness/run.mjs`).
- Check 4 needed a broken file the harness refuses; it now uses a fixture.
- The clock cannot go backwards, and the harness pins it (`game-clock/live.ts`).
- Heart seat check: (600, 202) is outside the 1.77 m reach, and standing returns the player to their E-press spot (`actions.ts`, `life.ts`).
- Nobody can stand on Banana's base; the Heart's low band needs a ledge (`physics.ts`).
- `supportY` returns nothing outside the world edge (`placement-data/service.ts`).
- The model loader cannot read compressed textures, so shipped maps are half size, 50.33 MB (`asset-pipeline/index.ts`).

**Medium**
- Wide A looked past lamp 60 and across the rail line; moved (`park-light-plan.ts`, `rail-line.ts`).
- Weather already reaches all standard materials; snow is colour only (`surface-weather-layer/shader.ts`).
- Triad's stubs must use the small-object class (`asset-pipeline/index.ts`).
- Three listed items publish no service, and `registerCost` takes no limits (`performance-budget/index.ts`).
- `bind` needs loaded materials (`material-library/index.ts`).
- Seats have no remove call (`actions.ts`).
- The player can throw only held food or drink (`connections.ts`).
- The harness cannot hide people, skip time or measure time (`capture-harness/browser.mjs`).
- `read` now separates dated state from loading state; other calls throw on unknown IDs.

**Low**
- Triad is 1,774 m out, Orchard 1,690 m, and Orchard to Banana 763 m.
- The library camera height is 0.14.
- The mosaic corner is 85°, so its walls are `line`, not `box`.
- The player lens is 55°.

**NEEDS A RUNNING GAME**
- What a jump into the Heart does, with and without a catch.
- Whether the seated body clears the red band.
- Whether the camera stays outside the Orchard plates.
- Whether E and both mosaic views are clear on screen.
- Whether the works look right, wet and under snow.
- Whether lower detail matches full detail.
- Update time, load time and real memory use.
