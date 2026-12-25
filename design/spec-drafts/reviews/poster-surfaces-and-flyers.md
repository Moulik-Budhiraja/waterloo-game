**Checker:** `node tools/world/spec.mjs design/specs/poster-surfaces-and-flyers.md` passes. The spec is 9,986 words with 7 milestones and 17 checks. Only that file changed. Nothing was run in the game.

**Serious, corrected**
- `save().seed` is random in each new game, and the weather fixture doesn't change it. Tests now set the poster seed too (`weather-system/capture.ts`).
- `mast` posts are parking-lot lights, so 16 poles get the doubled rate, not 6. I recomputed the pole counts in the table and checks 9 and 10 (`streets-lots.ts`, `campus.json`).
- Event text used `list`, which drops sessions cancelled later, so printed sheets could change. It now uses `edition` (`events-calendar/catalogue.ts`).
- A sliding 60-day replay moved sheets. Replays now start at a real clearing.
- Any `setup` error stops every feature and the map. Failures are now caught, and the service list is complete (`feature-modules/index.ts`).
- Capture adapters have five methods and can't reload or call services. The spec now defines a page runner and `window.posterQA` (`capture-harness/thing.ts`).
- Hosts sharing one detail `batch` fall back to full detail. Each host now has its own (`level-of-detail`).

**Medium, corrected**
- Residents never test the kiosk barrier. The nearest walking line clears it by 0.49 m (`crowd.ts`, `paths.ts`).
- Barriers can't be removed, so stopping sets `breached` (`geo.ts`, `physics.ts`).
- Pinned time isn't in `clock.now()`, and `registerSchedule` takes only fixed rules (`game-clock/live.ts`).
- Nothing loads KTX2, so Milestone 2 now adds a loader (`material-library/resources.ts`).
- High flight is a separate scene without hosts (`aerial.ts`).
- Clear sky has wind, so checks pin it to zero (`environment-state/index.ts`).
- "Hidden by a wall" had no service. It now tests `physics.walls`.
- Check 14's replacement step couldn't work as written, so I rewrote it.

**Low, corrected**
- The harness view is 56°, not 55° (`capture-harness/browser.mjs`).
- `level-of-detail/settled` fails away from the Arts Quad.
- Model failure and picture failure had contradictory outcomes.
- The Rock Garden and PAC Patio kiosks stand inside mapped footpaths, which the spec now says.

**Not rechecked:** the web sources, the aerial measurements and the 54 OpenStreetMap poles outside the map.

**NEEDS A RUNNING GAME**
- Whether trees or lamps block the fixed cameras.
- Contact time, camera behaviour under the roof, and jumping into it.
- Whether reduced detail matches full detail within 2 of 255.
- Real draw calls, triangles, texture memory and frame time.
- Replay time in the browser.
- Readability of 2 mm print, and how peeling, wetness and flutter look.
- KTX2 loading on desktop and phone.
- How hosts look as the street scene fades in flight.
