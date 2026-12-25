The spec checker passes ("Spec ready: 5 milestones"). `design\specs\fog-and-mist.md` is 9,995 words, with all 21 checks and 5 milestones kept. Everything was traced in code; nothing was run in the game.

**Serious**
- The forced-fog fixture gave fog a day late: `weather-system/plan.ts`.
- `registerLayer` would rebuild 20,628 sky rays on the CPU as the camera moves. Replaced with a new `registerLocalFog` hook: `sky-and-atmosphere/renderer.ts`.
- The player start in checks 6 and 7 was in Columbia Lake. Moved to (−945, −395): `campus.json`.
- Startup fallbacks assumed one feature can fail alone. Now faults set after setup: `feature-modules/index.ts`.
- Lamps and trees cannot take damage, so checks 13 and 17 use new `fogQA` controls: `damage-model/parts.ts`.
- Check 11's sandbox room does not exist. Replaced with a synthetic room control: `weather-system/sandbox.ts`.
- Halo strength counted candela twice: `night-light-rendering/field.ts`.

**Medium**
- Rime used the monthly normal temperature. It now uses `curve()` at step midpoints: `temperature-and-comfort/curve.ts`.
- Manual Fog is 19 °C, so rime needs a pinned temperature: `src/weather.ts`.
- The draft missed existing frost (`surface-weather-layer/service.ts`), summer wind calm (`wind-field/field.ts`) and lens glows (`night-light-rendering`).
- Extinction must also reach `direct()` and the frame cache: `sky-and-atmosphere/service.ts`.
- The weather plan overrides live reports: `environment-state/service.ts`.
- CPU queries know no rooms, and reflections need pool centres rebound: `sky-and-atmosphere`.
- 08:55.5 cannot be set. Check 8 now uses 08:55, with new values.
- Roof shelter uses the existing projection: `src/shelter.ts`.

**Low**
- Wrong test, `trail-host.ts` and `trees.ts` claims; missing program tag in `coverage.mjs`.
- Fog halves light quality, not sight distance: `perception/senses.ts`.
- The 2,265 glowing lamps appear nowhere in code; now marked for counting.
- Small number fixes in checks 3, 9 and 15.
- The cost check now requires `registerCost`: `performance-budget`.

**NEEDS A RUNNING GAME**
- Frame cost of pools, halos, tufts and flakes.
- Number of glowing lamps.
- CPU and GPU agreement, and free shader uniform space.
- Whether every pose has a clear view, and whether the 39 m walk is unobstructed.
- Whether the towers vanish, and whether pools show edges, shimmer or flashes.
- How rime looks over the existing frost.
- Whether real impacts near trees match the correct object within 0.5 m.
- Full and reduced detail parity, flight parity and reflections.
