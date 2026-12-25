**Checker:** passed. **Words:** 9,996. All 25 checks, all milestones and hooks remain, corrected and condensed. Only the spec was edited. No check was run.

**Serious**
- **Physics cost:** 24-corner prizes took about 326 ms a frame in a Node timing, against a chosen 2 ms. The spec now uses boxes, offline-settled beds, two live cabinets and measurement on Ralph first (`physics-and-ragdoll`).
- **Blocked poses:** the UniClaw, Mel's and Molly's standing points were inside collision. Check 5's camera saw 1 of 52 cabinets (`tests/world.mjs`, `src/city-arcade.ts`).
- **Claw:** driven bodies never stop on contact, and joints default to mass centres (`physics-and-ragdoll`).
- **Money:** no tills exist, and `transfer` returns a status. Refunds need the till's owner. Payment and credit save separately (`economy`).
- **Controls:** E already means stand when seated, so a click now pays for the booth. Placed click offers never run (`interaction-arbitration`).
- **Onlookers:** the cabinet block hides its prizes (`perception/senses.ts`). Nothing reports blows on cabinets.
- **Startup:** optional services are impossible, so four were added to `requires`. An uncaught setup error stops everything (`feature-modules/index.ts`).
- **Jukebox:** one-shot songs are dropped out of earshot (`audio-system`).

**Medium**
- Inventory actions are change kinds, not methods (`inventory-and-ownership`).
- The base is solid, plush are baked in, sides are missing, and the claw reached through the back panel (`src/city-arcade.ts`).
- The close camera sits in the player's head (`src/close-view.ts`, `src/main.ts`).
- Hours can use `registerSchedule` (`game-clock/schedule.ts`).
- Mel's six patrons would have skewed check 19 (room data).
- Residents need numeric IDs and the unbuilt `crowd.guests` (`src/crowd.ts`).
- Room tests cannot see feature-only offers (`tests/city-retail.test.mjs`).
- Twelve decoded songs need about 245 MB (calculated).

**Low**
- Test setup now uses the harness's `when` and `seed` (`capture-harness/schema.mjs`).
- After pointer lock is lost, the first click only restores it (`src/input.ts`).
- The normal indoor lens is about 68°, not 56° (`src/camera.ts`).

**Chosen by me, please review:** Molly's hours of 11:00 to 02:00 (`city.json` has none), 32 bed layouts, and removing uncollected strips at closing.

**NEEDS A RUNNING GAME**
- Camera views in checks 5, 8, 15 and 18, and the close camera with the player hidden
- Space and seating for four in the booth
- Prize physics time on Ralph, and whether slips, rolls and wins match the calculated times
- Draw calls, triangles, frame cost and audio memory
- Save size after 1,000 prizes
- Card legibility, detail comparison and art comparison
- Feel of claw speeds, booth timing, reactions and jukebox loudness
