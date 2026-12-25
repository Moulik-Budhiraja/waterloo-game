**Checker:** passed (`Spec ready: 4 milestones`). **Word count:** 9,962. All 16 checks and 4 milestones are kept. Nothing was run in the game.

**Serious**
- Daily walkers never cross these refuges, because they skip rows under 10.78 m. Only guided residents can wait there (`src/crowd.ts`).
- Navigation held people in the lane, dropped its guidance on arrival, and keeps a crossing taken after a cancelled walk (`navigation/index.ts`, `navigation/thing.ts`).
- `Ground.grade` takes one list, once. A call from `setup` would erase the campus grades (`src/height.ts`, `src/layout.ts`).
- The streamed map throws "Missing height query" unless its packs are rebuilt (`world-streaming/ground.ts`).
- The ground build carries only concrete curb strips, and `stageGround` cannot change an outline (`ground-surfaces/ring.ts`, `index.ts`, `refresh.ts`).
- Launch times could not pass. A calculation from `physics-and-ragdoll/wheels.ts` never lifts all four wheels.
- The car's low body box catches curbs. The 7° and 0.11 s figures came from a prototype (`vehicle-handling-physics.md`).
- Lane clearances were wrong. Near Columbia needs 0.49 m, not 0.16 m (`campus.json`).
- One setup error stops every feature, so missing files must be caught inside this item (`feature-modules/index.ts`).

**Medium**
- `Traffic` has no buses, so check 7 now tests them by geometry (`src/traffic.ts`).
- The bullnose ramp needs a new height factor for each station (`src/streets.ts`).
- Check 8 drove into the far curb. It now stops at 1.45 s.
- Check 5 listed its rows backwards and used the wrong gap. It is now 6.18 s.
- Cut centres now sit on the mapped walking rows, 0.4 to 1.4 m from the drafted island centres (`campus.json`).
- `islandPart` only reserves footprints (`roundabouts.md`).
- `walk.streaming.hold` holds page 4_1 only (`world-streaming/qa.ts`).
- The budget left out up to 101,988 ground triangles, 6,984 on the worst page (Node cell count).

**Low**
- View I stood 0.25 m from a curb, so it was moved.
- Seasonal plant profiles already exist (`seasonal-phenology/catalogue.ts`).
- Fixed cameras cannot travel (`capture-harness/schema.mjs`).
- Missing map readers and test folders were added.

To stay under the limit I cut the York Region reference, the launch table and some detail.

**NEEDS A RUNNING GAME**
- How all the views look, including shimmer and detail switches.
- Whether today's sedan mounts, scrapes or stops at the corrected curb and nose.
- Startup cost of the new grades, frame times and memory.
- The pause while a second trip is planned.
- Whether a standing guided resident holds still without a jump.

**Still open outside the game**
- Second photo readings for the refuges.
- Whether lane 17 has room to move 0.49 m.
