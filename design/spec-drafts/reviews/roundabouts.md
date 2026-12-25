The checker passes ("Spec ready: 3 milestones"). The spec is 9,979 words by `wc -w`. All 14 checks remain, and only `design/specs/roundabouts.md` was edited. No acceptance check was run.

**Serious**
- Swapping a circle during play is impossible: lanes and junctions are built once at load (`src/traffic.ts`). It is now an all-or-nothing offline build.
- A stop station off by 1 mm throws "Unmatched bar" and stops the game (`junction-control-and-signal-timing/plan.ts`).
- A setup error stops every feature (`feature-modules/index.ts`), so failures are now caught.
- Frank Tompa Drive has no room to turn: asphalt radius is about 5.25 m (`campus.json`). Turnarounds were added.
- Rows 45 and 46 with only `next` would spawn cars endlessly, and chained links allowed endless circling (`src/traffic.ts`).
- Residents never wait at curbs, and `crossingHold` and `crossingLimits` don't exist (`src/crowd.ts`, `src/traffic.ts`). Navigation gates are now the fallback.
- View E was 1,334 m out, beyond the playable circle (`src/geo.ts`), so it moved.
- Milestone 3 sites lie outside the game world, so their checks use an isolated scene.

**Medium**
- Check 6 required no braking, but `follow` makes Y slow (`src/traffic.ts`). Its limits were recalculated.
- Link shares made Frank Tompa as busy as Hagey. They are now 0.10 and 0.50.
- Links would brake and signal left, and cars on overlapping rows ignored each other (`src/traffic.ts`).
- Curbs there have no height for feet or tyres (`src/streets.ts`), so the spec uses `Ground.grade`.
- Navigation counts change: drives 41 to 47, `from` and `next` 16 to 22 (`navigation/coverage.mjs`).
- Capture adapter methods were wrong (`capture-harness/thing.ts`).
- Traffic grip ignores weather (`physics-and-ragdoll/cars.ts`).

**Low**
- Teeth are paint 2898–2911, drawn as white strokes (`tools/streets-junctions.mjs`).
- Mound heights, two camera heights and driver speed spread were corrected.
- Tompa has no trees today, and there is no curb sound or plant damage record.

**NEEDS A RUNNING GAME**
- Whether planting hides both lamps and their glow in October and January.
- Whether the sedan climbs the 45 mm and 150 mm edges and stops at the stone.
- Real yield gaps under the physics solver, and whether physics-moved cars follow the links.
- Arm, head and leg motion while waiting and when interrupted.
- Detail-level pixel differences.
- Frame time and texture memory: all limits are chosen, and a baseline must come first.
- Page hold and failure at 45 s.

A builder must still find centres for both turnarounds. The existing 10-minute Node traffic test passed, with a longest wait of 53.7 s on today's lanes.
