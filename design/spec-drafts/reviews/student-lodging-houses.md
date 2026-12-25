The checker passed ("Spec ready: 6 milestones") at 9,974 words. All 23 checks and 6 milestones remain. I traced everything in code and data; nothing was run in the game.

**Serious**
- **Startup:** a missing `requires` ID stops the whole game, and optional services cannot be probed. Errors are now caught inside the item (`feature-modules`).
- **Double door:** `homeDoor` already mounts a fixed, always-locked door, and `addressPlate` already draws numbers. Both now swap with the house (`city-homes.ts`, `city-entries.ts`).
- **No per-block hook:** `Architecture` and `Physics.shells` cannot skip one house. Milestone 2 now adds that.
- **Door attempt:** releasing early is a tap, not a cancel. A refusal moves nothing today (`door-handling`).
- **Test time:** checks now use the harness `when` and `seed` (`capture-harness/run.mjs`).
- **Test controls:** the checks used undefined ones. `studentHousesQA` is now defined by milestone.
- **Unbuilt services:** these were described as existing. They now have fallbacks or must land before milestone 2.

**Medium**
- **Counts:** 164 houses, 220 dwellings and 216 unmatched are now 168, 222 and 214. Bedrooms are 996 and target stalls 533 (`campus.json`, city licence layer).
- **Licence IDs:** `ESRI_OID` changes between requests, so `LICNO` is used.
- **Five-bedroom plan:** the hall was too shallow for the landing. The plan now uses 9.00 of 9.47 m (`interior-layout-generator.md`).
- **Door closer:** it waits 2.0 s and shuts in 1.6 s (`hinge.ts`).
- **Residents:** no household lives on these blocks today, so check 23 places a fixture household (`population.json`).
- **Access reader:** `DoorHandling.access` holds one reader, so ours must ignore other doors (`door-handling/world.ts`).
- **Frame time:** `walk.info().ms` is rounded, so check 19 uses a separate page (`main.ts`).

**Low**
- There is no skyline copy: the minimum is 12 m and the tallest house is 10.9 m (`city-skyline.ts`).
- Caller and test lists, camera angles, draw distances and the `readBuildings(root).rows()` name are corrected.
- Budgets are labelled as chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Whether trees hide the houses in views Z, ZW and S.
- Whether every player pose is unblocked and lands within 0.1 m.
- Original triangles, draws and frame time at H, Z and R.
- Whether a standing body stays within 0.01 m when the closing door meets it.
- Whether the three conditions read clearly from across the street, and whether reduced detail is indistinguishable.

Spec: `design\specs\student-lodging-houses.md`
