The checker passed: "Spec ready: 9 milestones". The spec is 9,646 words by `wc -w`. I removed padding spaces in seven tables, because `wc` counts each spaced pipe as a word. All 30 checks remain. Nothing was run in the game.

**Serious**
- **The baked path cannot be switched off at run time.** Rewrote checks 1, 3, 25, 27 and 29. Proof: `ground-surfaces/refresh.ts`, `corrections.mjs`.
- **Live ground at S100 is −7.22 m, not −6.86 m.** Corrected the check 3 heights and the ERB pose, and added a blend beyond today's pages. Proof: `height.ts`, read through `tests/world.mjs`.
- **Check 12 could not route in Node.** It now uses `search()` and the stub world. Proof: `navigation/index.ts`, `navigation.test.mjs`.
- **The harness case was incomplete, and `walk.update` never moved its clock.** Proof: `schema.mjs`, `browser.mjs`.
- **The test scene kept campus floors and roofs.** Its 2 m floor sampling would also sink the bridge edges. Proof: `physics.ts`, `layout.ts`, `physics-and-ragdoll/world.ts`.

**Medium**
- **The built furniture survey was missed.** It already holds about 30 benches near the trail, plus some bins and four counters, so John Street's counter was added. Proof: `street-furniture-survey` placements.
- **Closing a crossing replaced earlier closures.** There is also no bicycle mode, and today's trail already has edges. Proof: `navigation/index.ts`, `search.ts`, `pack.mjs`.
- **`enable` could not re-register a provider.** A throw in `stage` rejects the whole area. Proof: `world-streaming/index.ts`.
- **Detail levels follow only the player's camera.** Proof: `level-of-detail/court.ts`.
- **The sign panel `direction` does not exist, and two others are test samples.** Proof: `panels.mjs`.
- **Aborting models would break the harness.** Check 27 now aborts data only. Proof: `browser.mjs`.

**Low**
- **Walkers are `Person` bodies the player cannot talk to.** Proof: `people.ts`, `crowd.ts`.
- **The vine key is now named.** Proof: `seasonal-phenology/catalogue.ts`.
- **Old 3.3 m concrete would have shown beside the 3.2 m path.** Proof: `campus.json`.
- **ERB-WIDE's sight line is now tested and clear.** Proof: `campus.json`.

**NEEDS A RUNNING GAME**
- Whether trees or props hide any pose's target.
- Frame time, texture memory and draw calls. No baseline exists.
- Whether paint 3 mm above the baked path flickers.
- Colour match with today's paths, and at S5.7.
- Whether the bridge, rings and rail feel right underfoot.
- Whether reduced detail stays within 1 of 255.

**Still open, but not a game question:** the live ground's difference from the survey where the trail leaves page 6_3. The builder must measure it.
