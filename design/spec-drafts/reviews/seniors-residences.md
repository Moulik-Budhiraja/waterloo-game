The checker passes ("Spec ready: 8 milestones") at 9,993 words. I edited only `design/specs/seniors-residences.md`. Everything was traced in code. No check was run and no place was seen.

**SERIOUS**
- Resolving later owners through `ctx.get` would stop every feature and the map. They now use `attach` (`feature-modules/index.ts`).
- Seated and standing residents can't be talked to, and `crowd.selected` stops at 43, or 26 on a phone. Milestone 4 adds `crowd.guests` (`crowd.ts`, `connections.ts`).
- The harness pins the clock, so timetable checks would never advance. They now start it with a clock skip (`game-clock/live.ts`, `capture-harness/browser.mjs`).
- The harness aborts on reload, so check 19 uses its own page (`run.mjs`).
- Layout was published twice. Only the runtime publishes now (enterable-interior-runtime spec).
- The kitchen blocked the lobby view of the dining room. I moved the rooms and cameras (draft geometry).
- Six riders clashed with S15's 14:00 visitor, so five ride (recomputed hashes).

**MEDIUM**
- Weather warnings don't exist. Outings now use freezing rain, new snow and wind chill (`weather-system/index.ts`, `temperature-and-comfort/air.ts`).
- Family links must be registered in one batch, and no grandchild label exists (`resident-model/index.ts`).
- No residence has residents today (`population.json`).
- Rejecting a save blocks all later writes, so unknown rows are now held (`feature-modules/storage.ts`).
- Rooms without a baked light image read as dark (`perception/scene.ts`).
- Navigation has no mobility-aid field (`navigation/index.ts`).
- Nobody answers police or 911 calls (`response.ts`).
- The draft missed Waterloo Heights and the existing Luther Village code (`west-heights-*.ts`, `west-luther-*.ts`).
- Memory writes now state the real commit fields.
- Budgets are now labelled chosen and unmeasured.

**LOW**
- Harness cameras use a 56° lens, not 55°.
- FNV-1a already exists as `seed`.
- The 3.60 m storey is the upper commercial default.
- Social-volunteering doesn't list this item yet.
- To stay under the limit, I trimmed prose and some worked examples.

**NEEDS A RUNNING GAME**
- Whether the test building works 200 m above the map centre, with the city hidden and its collision swapped.
- What the chase camera shows in the 2.00 m corridor.
- Frame time, draws and memory with 36 people in one room, on both device classes.
- Whether the overflow residents look right on a phone.
- Whether arrivals land within a second of the quoted walking times.
- Whether the city view matches exactly with and without this item.

**Still open:** the shell, layout and occupancy items have no code and must land first. I didn't recheck site positions, storeys or capacities, or reopen the web sources.
