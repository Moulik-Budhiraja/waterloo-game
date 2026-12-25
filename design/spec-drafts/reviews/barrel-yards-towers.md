The checker passes ("Spec ready: 4 milestones"). The spec is 9,986 words and still has 15 checks. I corrected only `design\specs\barrel-yards-towers.md`; everything was traced in code, nothing run.

**Serious**
- Ground used the raw grid, 2.55 m too low at The Staves' door and 4.02 m at The Bevel's (`src/layout.ts`, `src/merchant-grade.ts`). The Staves is now 2 lower levels, 20 storeys and a lounge. The Bevel's lobby is on storey 2.
- Slabs total 969, not 976. The Onyx South has a collinear vertex, and The Bevel's rear wall touches a parking roof (`campus.json`).
- The Cooperage podium already has a working centre door and rooms, which the six homes would have blocked (`campus.json`, `src/interiors.ts`).
- Podiums use other drawing routes (`src/city-homes.ts`, `src/buildings.ts`) and have no skyline part (`src/city-skyline.ts`).
- Upper floors must exist in both `src/physics.ts` and `src/things/physics-and-ragdoll/world.ts`.
- The date check needed four harness cases, and the search for unblocked points could not work (`tools/things/capture-harness/schema.mjs`).
- Cost checks need newly measured scenes and a control that does not restore the old towers (`tools/things/performance-budget/pairs.mjs`, `ledger.json`).
- Setup errors stop the whole game, and guard parts cannot be registered during damage events (feature host, `src/things/damage-model/world.ts`).

**Medium**
- 11-storey bays and L1/L2 part sizes broke their own triangle limits; bays are now 7 storeys (`src/things/asset-pipeline/index.ts`).
- One near bay could force a whole tower to full detail (`src/things/level-of-detail/index.ts`).
- Entry signs stood too close to roads, so both moved (map data).
- Nothing reads `gustPoints()` (`src/things/wind-field`).
- Weather pins lacked their owner argument (`src/things/environment-state/service.ts`).
- View B shows a strip of The Staves, which the draft called hidden (`campus.json`).
- Missing callers of `live` and `make()`, and `tests/travel.test.mjs`, were added.

**Low**
- Plate areas for The Cooperage North and The Onyx South.
- Slab clearance limits, now 7.00 and 10.65 m.

**NEEDS A RUNNING GAME**
- Whether trees block any view, and whether crowns clear the trees in J.
- How the new sign positions look.
- The Bevel's inside steps, ramp and headroom.
- Whether reduced detail matches full detail within 1 of 255.
- Real frame time, draws and memory, including the baseline for A to D.
- Whether the swap shows no missing or doubled frame.
