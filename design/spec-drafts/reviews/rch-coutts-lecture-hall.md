The spec checker passed ("Spec ready: 7 milestones"). The spec is 9,997 words by `wc -w`, with all 17 checks and 7 milestones kept. Everything was traced in code only; no game check was run.

I edited only `design\specs\rch-coutts-lecture-hall.md`.

**Serious**
- No resident attends classes, and the timetable has no data: `src/things/uw-course-timetable/release.ts`, `src/crowd.ts`
- LIFT 2 is a solid block with an instant floor picker, and the draft conflicted with the elevator spec: `src/eng-two-tunnel.ts`, `src/interiors.ts`, `design/specs/building-elevators.md`
- Residents have no route through either link: `src/things/navigation/rooms.ts`, `src/eng-east-joins.ts`
- One room's furniture cannot be switched alone: `src/coutts-classes.ts`
- Damage parts already exist; duplicates throw and saved numbers can shift: `src/things/damage-model/world.ts`
- The player would stand on air over the octagon: `src/physics.ts`, `src/things/player-controller/support.ts`
- Plates show only in test mode: `src/things/room-plates/thing.ts`
- The RCH 307 cross-aisle is about 1.12 m, not 1.5 m: `src/coutts-classes.ts`
- Lounge furniture ignored a curved wall: `public/assets/assembly.json`
- The kit leaves its controls to this item: `design/specs/lecture-hall-kit.md`

**Medium**
- 192 step lights, with triangle totals recomputed: `src/raked.ts`
- Room label size: `src/room.ts`
- All three floors load together: `src/interiors.ts`
- Keys have no expiry, so a loan is used: `src/things/inventory-and-ownership/rights.ts`
- Needles Hall has no key counter: `src/needles.ts`
- Pay phones have no dead form: `src/eng-physics-study.ts`
- Vending sales depend on exact positions: `src/things/food-and-drink-items/directory.ts`
- Test setup fields: `tools/things/capture-harness/schema.mjs`
- Drawing limits also depend on unrecorded baselines: `tools/things/performance-budget/ledger.mjs`

**Low**
- The E2 stair is one flight of 10 risers: `src/eng-two-tunnel.ts`
- Helix notice panels face the corridors: `src/coutts.ts`
- The test date is a Tuesday, so its 50-minute classes are now labelled test bookings (calendar)

**NEEDS A RUNNING GAME**
- Whether the five poses are clear and show the described views
- Exact clear width of the RCH 307 aisle
- Falling through the octagon after a guard breaks
- Fit of the lounge route, benches and phones
- Baseline draws, triangles and frame times, including 352 seated figures
- Sightlines with kit chairs
- Legibility of plates and arrow sheets
