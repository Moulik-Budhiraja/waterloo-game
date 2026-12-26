**Checker:** passed ("Spec ready: 4 milestones"). **Word count:** 9,994, down from 10,621. I only traced code and ran source modules in Node.

**Serious**
- The standing place is inside today's counter, and part of the line ran into the pastry case: `src/foodrow.ts`, `src/sweets.ts`.
- An arm cannot reach 10 tubs from one place. It is now 4 tubs plus the counter parts: rig lengths in `public/assets/student.glb`, `character-animation/hands.ts`.
- The collision wall would enclose the ice cream and block every tub: `src/sweets.ts`, `interaction-arbitration/geometry.ts`.
- Film attendance is about 0 today and returns no names. The crowd now uses `projected`: `events-calendar/attendance.ts`.
- No resident can be routed to D Spot. I added a 48.2 m link: `navigation/rooms.ts`.
- Bodies vanish when a trip ends: `navigation/index.ts`.
- Talk (100) and "Order a treat" (150) beat the job's priority 0: `interaction-arbitration/live.ts`.
- One failed setup or missing `requires` stops the whole game, and one rejected save blocks all later saves: `feature-modules/index.ts`, `storage.ts`.
- Without surface settling, a tub runs out after about 15 balls (Node replay of the draft's grid).

**Medium**
- Crowds are now 92 and 59 people, using 23:00 temperatures. The 14th person stands outside: `temperature-and-comfort/curve.ts`, line simulation.
- The line can only run west, and staff can already be reached through a bare strip: `tests/world.mjs` collision.
- The game shows at most 43 bodies on a laptop and 26 on a phone: `src/crowd.ts`.
- Leaving the duty area stops pay: `work-shifts-and-pay.md`.
- Test date, driver, fixture reload and rain setup were wrong: `capture-harness`.
- The loop to delete uses 432 seeded draws, which must be kept: `src/sweets.ts`.

**Low**
- The cashier is "Elliot X.", not Nadia: `src/city-state.ts`.
- Vertical look gain is 0.0036, and the indoor lens is about 68°: `src/camera.ts`.
- Tubs are 180 mm outside, and lids take 0.850 s: `drink-coolers-and-freezers.md`.
- PlateUp! and PowerWash frame claims: `work-task-kit.md`.
- `current()` returns a pair: `weather-system/index.ts`.
- Light map and test lists were missing.

**NEEDS A RUNNING GAME**
- Whether the hand fits within 5 mm at the lowest ice cream surface.
- Whether the left shoulder blocks the work view, and how that view feels.
- What the second recording camera sees.
- Whether moving vehicles block the link path.
- Cost of planning up to 120 trips, plus draw calls, triangles, memory and frame time.
- Whether the line looks right from the street, and whether the detail swap is visible.
