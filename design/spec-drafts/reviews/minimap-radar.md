The checker passed ("Spec ready: 5 milestones"). `design\specs\minimap-radar.md` is 9,355 words. I traced the code only; no check was run.

**Serious**
- A setup error stops the whole game; the draft assumed only the radar would fail. Setup and draw errors are now caught (`src/main.ts`, `src/things/feature-modules/index.ts`).
- One feature cannot be stopped alone. The checks now use a new `radarQA.enabled(false)` (same files).
- The full building list is cleared after start, so the fallback map and services would have lost buildings (`src/main.ts:230-232`).
- The icon set assumes a 208 m width in its north mark and label limits (`src/things/map-icon-set/views.ts`).
- Nothing lists a player's plans, and seats can be `kept` as well as `booked`. Milestone 3 now adds a read method, and check 13 was rebuilt (`src/things/messaging-backend/plans.ts`).
- Features cannot read motorcycle or train speed, so `main.ts` must pass it in.
- `city-map-data` is not registered, and requiring it early stops every feature. It now joins in milestone 5.

**Medium**
- Setting `Date.now` alone does not set game time; the checks now use harness `when` and `seed` (`tools/things/capture-harness/schema.mjs`). Performance is measured outside the harness.
- Pressing E on a car opens a panel, and there is no enter event (`src/driving.ts`).
- The draft missed the saved motorcycle ownership (`src/cycles.ts:110`).
- The terrace passage shows the city map, not a floor plan (`src/hud.ts`).
- `waypoints-and-gps-route.md` plans its own route drawing, so the spec now prevents a double draw.
- The new description must join the existing `aria-describedby` (`src/things/map-icon-set`).
- Check 11 now expects no driver services at P, and uses the Shell station (`public/assets/campus.json`).

**Low**
- Point counts per map square: mean 527, maximum 3,308, densest block 30,794 (`campus.json`).
- Pinned mark is (46.65, 24.49); north disc distance and draw rate were also corrected (`src/hud.ts`).
- `campus-building-registry/browser.mjs` was missing from the test list.
- The four freeway places lie outside today's streets, so they need fixture data.

**NEEDS A RUNNING GAME**
- Today's radar draw time, and whether the chosen 1.5, 3 and 6 ms limits hold.
- Memory used by keeping the full building list and source records.
- Measured D, and how closely the squares match today's picture.
- Whether the nearest parked car to P can be entered from the chosen standing point.
- How the blips, route and wide views look.
