**Checker:** passed ("Spec ready: 7 milestones"). **Words:** 9,988. All 18 checks and 7 milestones remain. Everything was traced in code only; nothing was run. I also cut one reference row (the GTA V umbrella mod) to meet the word limit.

**Serious**
- Optional features were looked up at run time, which the host cannot do; now conditional `requires` (`feature-modules/index.ts`, `seasonal-phenology/thing.ts`).
- Shelter slots are off the path network; added a self-driven last leg (`navigation/index.ts`).
- Navigation deletes guidance entries, so this item rewrites its own each update (`main.ts`, `navigation/thing.ts`).
- Pinned rain still reports under roofs, and apparent temperature cannot be pinned (`environment-state/service.ts`).
- The S player stood in a bus lane, and check 15's second point was on Erb Street West; both changed (`campus.json`).
- Daily umbrellas would grow the save forever; now one per owner (`inventory-and-ownership`).
- No public shade test exists; the spec defines its own (`perception/scene.ts`).
- Crowd walkers never use doors; added an `approach` hook and staged people (`door-handling/residents.ts`).
- Hoods, puddles, ice, snow cover and gaits are unbuilt; checks 10–11 use test providers (`src/things`).

**Medium**
- The hook's caller must test sideways shifts for walls and water; Crowd does not (`crowd.ts`).
- Many systems write `Stroll.time`, not only trams (`boarding.ts`, `connections.ts`, `encounters.ts`, `trail-host.ts`).
- Residents do not wait for or board buses (`boarding.ts`); trees are always drawn in leaf (`trees.ts`).
- Canopy opening, tilt and events belong to this item, not Grips (`held-props-and-grips/index.ts`).
- Recomputed timings in checks 5, 8 and 9 and spacing in check 4; fixed reload, date and pin steps (`capture-harness`).

**Low**
- Slot rows sat 1 cm inside collision; now 0.043 and 0.649, total still 235 (`streets.ts`).
- The glass canopy is at Physics, not Engineering 7 (`eng-physics-canopy.ts`).
- Generated workers are 18–65, with no mobility-aid field (`resident-model`).
- `Crowd.hold` is already taken, so the new field is `running` (`crowd.ts`).

**NEEDS A RUNNING GAME**
- Clear views and accepted poses at S, E and the check 15 sites.
- Which of the 23 shelters are actually built.
- Direct sun at E on both test dates.
- Clear last legs and network approaches at shelters.
- Look of umbrella, hunch and arm poses, and canopy head clearance.
- Residents drawn at each site.
- Cost of `environment-state.at()`, shade lines, Inventory commits and save size, frame time and draws.
- Full against reduced detail pixel comparison.
