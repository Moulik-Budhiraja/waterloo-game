**Checker:** passed ("Spec ready: 5 milestones"). **Words:** 9,989 by `wc -w`. All 17 checks, 5 milestones and every hook remain. Everything was traced in code and data only. Nothing was run in the game.

**Serious**
- Per-business schedules used invalid IDs and would be scanned every tick; now one per kind (`game-clock/schedule.ts`, `index.ts`).
- Clock pins move only displayed time and send no events (`game-clock/live.ts`).
- Multi-step and reload checks cannot be one harness case (`capture-harness/run.mjs`).
- Unbuilt registry, furnishing, layout, interior and childcare services were treated as real; no home can be entered (`src/things`, `tests/city.test.mjs`).
- The classification service cannot list all homes; records are now built offline (`building-classification/index.ts`).
- One shared `batch` forces every sign to full detail (`level-of-detail/index.ts`).
- Wide camera RW was blocked by the building, and EW stood beside a tree; both moved (map data).
- The staged-room check assumed an indoor camera (`src/camera.ts`).
- The furnishing generator's "fallback box" does not exist (its spec).

**Medium**
- One atlas cell per face could not hold two typefaces; now one typeface.
- The longest headline is "Clock & Lamp", not "Bookkeeping" (font files).
- Kitchener has 127 mapped homes, none eligible (classification data).
- 19 homes are too small for a daycare, so a `no-room` rule was added (classification data).
- Material names were unknown (`material-library/catalog.ts`).
- Lamps allow one handle per owner (`night-light-rendering/index.ts`).
- Walking is 1.93 m/s, and light props need registered bodies (`player-controller/drive.ts`, `moving.ts`).
- The closest lens is 59.55°, not 55° (`src/camera.ts`).
- All 192 plates were unreadable from T and TW; 12 close cameras added.
- `replaceSlots` lacked a business ID.
- Added save fields, refusal of unknown kinds, and a listener time limit.

**Low**
- E's threshold is 14.96, not 14.95 (map data).
- Added missing `homeEntries` callers and `tests/exterior-signs.test.mjs`.
- Draws need the full record ID (recomputed in Node).
- Porch lamps give no light (`src/city-homes.ts`).
- Duplexes are `apartment` rows today (`classify.mjs`).

**NEEDS A RUNNING GAME**
- Whether 7.7-pixel headlines can be read at the door.
- Foliage and framing in H, R, E, HW, RW, EW and TW.
- Whether the plate matches the wall when wet and at night.
- Whether light props tip at walking speed without stopping the player.
- Whether the detail switches at 20 m and 60 m stay within 2 of 255.
- Frame times with and without this item; all limits are chosen.
- How staged rooms look from the 3.35 m camera.
