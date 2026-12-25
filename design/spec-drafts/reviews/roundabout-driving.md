I finished correcting `design\specs\roundabout-driving.md`. The checker passes ("Spec ready: 7 milestones") at 9,878 words. I ran some lane and ground code with `three` stubbed, but no acceptance check.

**Serious**
- The player viewpoint was outside the playable area, so the harness would reject it. I moved it and turned the Graham checks to the south entry (`src/geo.ts`, `tools/things/capture-harness/schema.mjs`).
- A bad ring record could stop every feature and the map. Each record now has its own error handling (`src/things/feature-modules/index.ts`).
- Off-screen handover does not exist: cars freeze and return unchanged. Check 22 now says so (`src/traffic.ts`).
- `Crossings` is built once, before features start, so ring changes must rebuild it (`src/traffic.ts`, `src/junctions.ts`).
- One look to the left missed approaching cars, so drivers now take two (lane data, `src/things/perception/senses.ts`).
- Checks assumed controls that do not exist. The intro now says so, and the fixture schedules timed events.

**Medium**
- Entry stations and distances were wrong, so I recomputed the gap, ice and signal numbers (`public/assets/campus.json`, `tools/streets-graham.mjs`).
- Tompa's entry line is its triangle row (`tools/streets-junctions.mjs`).
- `prohibit` bans one edge for one driver and throws on duplicates (`src/things/navigation/index.ts`).
- Route revisions change on every replan, so random draws now use a stable trip ID (same file).
- `traffic-driver-ai` milestone dependencies were incomplete, and its jam-reversing rule conflicted with this spec (`design/specs/traffic-driver-ai.md`).
- No OpenStreetMap ring data is stored, so milestone 1 must save it (`tools/map.mjs`).

**Low**
- Navigation does have lanes on Wes Graham Way's east leg, but they do not join the ring (`tools/things/navigation/municipal.mjs`).
- The fallback line offset is 1.7 m, not 1.6 m (`tools/streets-graham.mjs`).
- Laurelwood is outside the playable area (`src/geo.ts`).
- Tompa cases had no player position.
- The performance check now requires a baseline first.

**NEEDS A RUNNING GAME**
- Whether trees, signs or parked objects block the new player views and wide cameras.
- Whether two looks, passing cars and hidden arcs give believable waiting.
- Whether merging, easing, lurches and freezes look natural.
- Frame time with 40 cars, before and after.
- Whether cars jump visibly at the picture limit or on page reload.
