**Checker passed** (7 milestones, all 24 checks kept). **9,987 words.** Only `design\specs\icicles.md` changed. Everything was traced in code; nothing was run.

**Serious**
- Past weather used `effectiveAt`, which returns today's weather for past hours under a manual choice. Now an hour table from `at`, `between` and `curve`: `weather-system/index.ts`, `temperature-and-comfort/index.ts`
- Roof lips came from `pitchedRoof`, which skips gutters on distant roofs: `src/city-roofs.ts`
- Falling pieces would pass through roofs, balconies and canopies, which have no colliders. Added a catch list: `src/physics.ts`
- Damage alone gave residents no reaction or assault record. Added three routes and a `dose` field: `src/connections.ts`, `src/encounters.ts`
- Check 21 could not grow ice under manual Clear; it now uses the natural-weather fixture: `weather-system/capture.ts`
- The setup's UTC `when` would fail: `capture-harness/browser.mjs`
- "Weather service missing" was impossible, because a missing requirement stops everything: `feature-modules/index.ts`

**Medium**
- Hands alternate, people are tested at contact, and the raised reach is new work: `src/connections.ts`
- Check 20 stood the player inside the wall's clearance; moved to 0.426 m out: `src/physics.ts`
- Shelter front posts have no collider; the car now hits the end panel: `src/streets.ts`
- Stop signs, some balconies and most shop signs bypass the listed builders: `src/streets.ts`, `src/city-facades.ts`, `src/shops-arcade.ts`
- History stopped at 160 m but ice draws to 600 m: the draft itself
- QA calls must refresh drawing, and `src/main.ts` needs a getter: `feature-modules/index.ts`

**Low**
- Leak counts included 172 garages: `campus.json`
- Food and car masses: `product.ts`, `wheels.ts`
- Running jump height: `jump-and-landing/arc.ts`
- Camera angle is 56°, not 55°: `src/camera.ts`
- `ice-and-black-ice` has a spec; balcony counts added: `design/specs`
- Unknown kinds now throw, and budgets are labelled chosen

**NEEDS A RUNNING GAME**
- Ground heights 0.550 m and 10.352 m
- Clear views from all fixed cameras
- Whether the raised punch reaches shelter ice with either hand
- The car's actual impulse at the shelter
- Whether seed 37 gives enough ice for check 21
- History, frame, triangle and draw-call costs
- Level-of-detail matching, ice appearance and sound levels
- Terminal, balcony and shop lip counts after skips

The chip and fall timings also need real footage counted (check 13).
