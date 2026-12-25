The draft is corrected in `design\specs\surface-parking-lots.md`. **The checker passed** ("Spec ready: 3 milestones"). It has 9,995 words by `wc -w`, helped by removing spaces around table bars. All 19 checks remain. Everything was traced in code; nothing was run.

**Serious**
- Cars and paint are baked into packs; the streamed game never runs `populate`. Check 7 now compares `legacy()` output (`tools/things/world-streaming/queries.mjs`, `src/things/world-streaming/local.ts`).
- Static stops ignore forces, wheels are sweeps, and `damage-model` has no impulse limit. This item now decides breaks (`src/things/physics-and-ragdoll/wheels.ts`, `road.ts`, `service.ts`).
- Check 11 now uses `walk.bodyLab` and the 1,480 kg sedan (`lab.ts`, `car-lab.ts`).
- Check 15 used the wrong tile. The busiest is (−3, −4), with 861 stalls (`tools/streets-parking.json`).
- `prime` freezes `performance.now()`, so timing checks now avoid it (`src/things/capture-harness/browser.mjs`).
- One failing `setup` stops the whole game (`src/things/feature-modules`).
- Corrupt saves are protected, not reset (`src/things/save-state/store.ts`).

**Medium**
- The Gravel view stood on asphalt; it now faces record 408 (`public/assets/cover.bin`).
- Lot C's wide centre was outside its outline (`public/assets/campus.json`).
- 302 parking areas have their centre in the playable area, not 361 (`src/geo.ts`).
- Check 5's theatre show now uses a real one, 18 December 2026 (`src/things/events-calendar`).
- The marking, curb, terrain and art-reference items are unbuilt. The first three now have wrappers, and art has a stand-in (`src/things`).
- `material-library` has no rubber, precast or gravel finish.
- The 45-second limit covers one fetch, not a whole lot (`src/things/world-streaming/index.ts`).
- Flight cars use a separate random stream (`src/aerial.ts`).

**Low**
- 13,772 are cells; 13,704 are stalls. Lot N has 270 stalls (`tools/streets-parking.json`).
- The camera field is 56°, not 55° (`src/camera.ts`).
- No car is 1.90 m wide, so check 6 uses a fixture footprint (`src/road-contact.ts`).
- Current paint colours differ from the planned ones (`src/stalls.ts`).
- Missing callers, tests and the existing "$12 access" car share were added (`src/connections.ts`, `tests/`).

**NEEDS A RUNNING GAME**
- Whether the sedan stops at 3 km/h, and how it behaves at 10 and 15 km/h.
- Whether a loose stop settles and reloads in place.
- Whether anything blocks the views, especially the new Gravel and Lot C ones.
- Whether the raised test floor works.
- Frame times, lookup times and the cost of stop bodies.
- Full against reduced detail, and flight pixel comparisons.
- How visible the paint colour change is.
