The checker passed ("Spec ready: 5 milestones"). `design\specs\spring-bloom-sequence.md` has 9,995 words, and all 19 checks remain. Everything was traced in code and data only; no check was run.

**Serious**
- Petal records relied on a car identity that is lost when an area reloads, and driven cars' positions are not saved. Records now use `parking.key`, and milestone 4 and check 14 are rewritten (`src/world-streaming/local.ts`).
- One feature cannot be stopped alone, and an error in `setup` stops the whole game. I added `bloomQA.enable` and rewrote checks 18 and 19 (`src/things/feature-modules/index.ts`).
- The fast-travel view is a separate scene with no blossom. Milestone 5 now supplies it, and check 17 is corrected (`src/aerial.ts`).
- `effectiveTotals` would let a chosen sky rewrite past rain; the spec now uses `totals` (`src/things/weather-system`).
- Check 13's drive crossed building 43352672. It now follows a clear 88 m line (map data).
- Shapes dropped by age at load could be lost, because the clock shows the real date until pinned. They are now dropped only when a new one is added.

**Medium**
- `clockQA.pin(epoch, undefined)` restored live weather (`src/things/game-clock/live.ts`). The setup now pins Clear and lists the harness fields.
- `plant()` throws on unknown species (`seasonal-phenology`).
- The petal stage lacked its material roles and cache key change (`surface-weather-layer/shader.ts`). Car petals also needed their own attribute.
- A corrupt save blocks later writes (`save-state/store.ts`).
- `walk.things.restart` does nothing unless `stop` is called first (`feature-modules/index.ts`).
- Surface factors had no named data source.
- `treeQA` does not exist yet; `tree-framework` must be finished first.

**Low**
- Magnolias flower with leaf growth 0.275, not on leafless tips (`seasonal-phenology/catalogue.ts`).
- Check 9's "lawn" point is planted ground.
- Four showy shrubs have no recipe.
- Real test names are now listed.
- Some tables became lists to save words.

**NEEDS A RUNNING GAME**
- Whether blossom, petals and the clean rectangle look right, and whether every camera view is unblocked.
- Whether car `353.67/1141.52/2` is placed at Lot.
- Frame time, draw calls and texture memory, including the baseline with the item off.
- Whether reduced and full detail match within 1 of 255.
- How visible the bare painted cars are during the fast-travel fade.
