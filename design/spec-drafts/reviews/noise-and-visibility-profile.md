**The checker passed** ("Spec ready: 6 milestones"), and the spec is 9,031 words. I corrected `design\specs\noise-and-visibility-profile.md` in place. All 19 checks were traced in code; none was run in the game.

**Serious**
- Unbuilt items were treated as optional lookups, and one feature was stopped alone. `ctx.get` throws for unlisted IDs, and only the whole host stops (`src/things/feature-modules/index.ts`).
- The police station's shove and pursuit checks also sense the player but were missed (`src/things/perception/actions.ts`, `src/response.ts`).
- The 0.6 s sound limit would have kept resetting the follow timer (`src/connections.ts`, `src/physics.ts`).
- `poses(time)` could not work: the scan needs a sample, and string IDs repeat it for every probe (`src/things/perception/index.ts`).
- Landing height was 0 for a flat jump; it now uses fall speed (`src/physics.ts`).
- The hedge check assumed level ground, but it falls 2.41 m (map and collision data).

**Medium**
- GRAVEL is a car park, not a path. Today's fallback reads asphalt, then grass, so check 2 now expects 12 m or 8.4 m (`src/sound.ts`, `public/assets/campus.json`).
- Checks 9, 14, 15, 18 and 19 could not be set up as written. For example, 1.4 m/s is not a steady walking speed (`src/physics.ts`).
- Test time now uses the harness `when` and `seed` fields, and CPU timing uses the real clock (`src/things/capture-harness/browser.mjs`).
- The frame limits were unmeasured and omitted repeat debug probes. They are now 0.80 ms median and 1.60 ms 95th percentile, both chosen (`tools/things/perception/live.mjs`).
- Observers are now limited to 40 m (`src/things/perception/senses.ts`).

**Low**
- Costs in checks 11 and 12 now use the real ground heights; the expected results are unchanged (map data).
- Missing test names and snow, ice and slush loudness were added (`tools/things/perception/accounts.test.mjs`, `design/specs/ground-material-behaviour.md`).
- Unknown options, invalid numbers and throwing listeners now have defined handling.

**NEEDS A RUNNING GAME**
- The cost of `poses` with the normal population, and of debug probes, before milestone 4.
- Whether the LAMP light is visibly lit and brighter than HEDGE at 21:00.
- Whether a routed resident stays in the open for 8 s in check 9.
- Whether `check.mjs 3` gives the same results before and after milestone 3.
- Whether the marks and readout are legible and clear of other readouts, including in greyscale.
- How the chosen notice timings feel. Reference footage also still needs counting.
