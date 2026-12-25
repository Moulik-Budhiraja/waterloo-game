**The checker passed** ("Spec ready: 6 milestones"). The spec is **9,991 words** (`wc -w`), with all 20 checks and 6 milestones kept. I traced everything in code and Node calculations only. Only `design/specs/east-campus-offices.md` changed.

**Serious**
- A `requires` name with no code, or one setup error, stops every feature: `src/things/feature-modules/index.ts`.
- Rerunning the full map tool can't work. The spec now uses a patch script plus a new floor patch: `tools/map.mjs`, `tools/world/paint-band.mjs`, `tests/terrain.test.mjs`.
- Wall edges are already breakable, so damage could open 42.77 m of wall: `src/things/damage-model/world.ts`, `src/physics.ts`.
- Doors are E-operated, and the lock hook holds only one reader: `src/things/door-handling/district.ts`.
- The moved south aisle ran onto the Path 3 bikeway. It has a new route, leaving 4.03 m free at EC4 loading: `public/assets/campus.json`.
- The EC2 front grade left a hump: `src/height.ts`, `src/layout.ts`.
- Replacing `Date.now` doesn't set the game clock. Checks now use capture cases: `tools/things/capture-harness/schema.mjs`.

**Medium**
- The EC1 front walk crossed the planter: `campus.json`.
- Parked cars are fixed at pack time and would cover the charging marks. Check 4 is rewritten: `src/stalls.ts`, `tools/things/world-streaming/pack.mjs`.
- The room-plates "sidecar" doesn't exist: `src/things/room-plates/index.ts`.
- Detail registration, repair steps and lamp hooks were wrong: `src/things/level-of-detail`, `damage-model`, `night-light-rendering`.
- Holidays come from the game clock: `src/things/game-clock/calendar.ts`.
- Player position isn't saved: `src/main.ts`.
- The "test car" and single-item performance swap don't exist. They are now controls this item delivers.

**Low**
- The picnic table was inside a wall, and lot extents, exit landings and EC1 loading clearance were wrong: `campus.json`.
- The random call form was wrong, and no test fixes the 211 visit count: `tests/world.mjs`.
- Systems Design Engineering had no source. Its contact page lists a room in EC4.

**NEEDS A RUNNING GAME**
- Frame time, triangles, draws and texture memory against the chosen limits
- Full versus reduced detail image comparison, day and night
- Match to P1, P2 and the aerial roof overlay
- E prompts at the 2.00 m door pairs, and crossing EC1 in one go
- Look of blinds, office strips, reflections and night light
- Car hitting the yard wall, ball through a broken light, and damage after reload
- Lobby load failure, retry and restart

---
Added by the worker, from the first (drafting) subagent's reply: the web search budget was used up, so these were not sourced: EC1's entrances and most of its facade; EC2's curved entrance and other three walls; EC4's north entrance; lobby layouts and finishes, stair and lift positions; building hours (only Human Resources hours are published); use of EC2's three tan enclosures; loading places at EC1 and EC4; other tenants, construction years, lot names and permits.
