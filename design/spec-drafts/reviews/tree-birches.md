**Checker:** passed ("Spec ready: 5 milestones"). **Length:** 9,958 words by `wc -w`. All 15 checks are kept. Nothing was run in the game.

Only `design\specs\tree-birches.md` was edited. Proof paths below are relative to the project folder.

**Serious**
- Checks 3, 6 and 12 restarted features without setting the clock, weather and yearly shift again. A restart clears all three (`src/things/environment-state/service.ts`, `src/things/game-clock/thing.ts`).
- Check 6 expected "no other change" when the water file fails. Row 2495 also becomes a thinning tree of 27.980 cm (recomputed from the spec's rules).
- An error escaping `setup` stops every feature and the map (`src/things/feature-modules/index.ts`, `src/main.ts`). The load limit now uses `AbortSignal.timeout`, because the harness replaces `setTimeout` (`src/things/capture-harness/browser.mjs`).
- Trees of 1 to 2 cm would have got the 3 cm size (`design/specs/tree-framework.md`).

**Medium**
- Clump stems left the collision circle above 1.22 m. The factor is now 0.40, and check 5 is recomputed (`src/canopy.ts`).
- Catkin records need owner-prefixed keys and their own names (`src/things/seasonal-phenology/index.ts`).
- The harness cannot restart, reload, make timed calls or set reduced motion, so checks use the probe. Each milestone now lists its controls (`tools/things/capture-harness/run.mjs`, `schema.mjs`).
- Dated cases must change both `when` and the clock `instant` (`src/things/game-clock/thing.ts`).
- Forms now map from the inventory's `speciesKey`, and birches are staged again on registration (`design/specs/city-tree-inventory.md`).

**Low**
- The Keats player stands on the roadway, not paving (`public/assets/campus.json`).
- Grove's "most birches" is now 46 of 64 within 100 m (saved city data).
- Today's tree kinds and random autumn colours are described (`src/trees.ts`).
- `coleridge-verge` and `racks` tests were added (`tests/`).
- The hash's text order is stated (`design/specs/tree-ash-survivors-and-snags.md`).

The coverage counts, sampled hashes, table sizes, ground heights and flight height matched. Counts used the city data saved on 24 December, because a live request failed.

**NEEDS A RUNNING GAME**
- Whether each view is clear with real crowns and houses, especially row 2495 behind row 2107
- Whether the bark, five outlines and dead tops read as described, against dated photographs
- Whether the 15 to 30 percent sky gap appears in the exported crowns
- Triangles, draws, texture and mesh memory after the first export
- Render time against the chosen 10 percent limit
- Whether reduced levels match full detail, including in flight
- How long a failed file delays startup
