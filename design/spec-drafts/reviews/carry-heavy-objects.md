The checker passes with 8 milestones and all 26 checks kept. The spec is 9,985 words. I traced everything in code only; no check was run.

**Serious**
- The 20 kg exemption used a live token, which fails journal replay and rejects the inventory save. It is now a saved `lift` field that also covers the 1,200 mm limit (`inventory-and-ownership/graph.ts`).
- With both hands full, no door or automatic plate opens. Residents hold doors only for other residents, for 2 s (`door-handling/world.ts`, `residents.ts`).
- Building entry never uses `enter`, so that exception is gone (`interiors.ts`, `player-activity-state`).
- Asking for help needs a real resident in `crowd.selected`. When guidance ends, residents snap back to their timetable (`connections.ts`, `navigation/thing.ts`).
- "Team" holders and a shared grip do not exist (`graph.ts`, `held-props-and-grips/index.ts`).
- Elevators have no car, so pair loads are refused for now (`interiors.ts`).

**Medium**
- T throws the held item today, and a refused jump gives no signal (`connections.ts`, `input.ts`).
- `pace` is unbuilt, and lower caps apply instantly (`requests.ts`, `drive.ts`).
- The draft missed the saved `effort` tiredness value. Check 2 now calls `Recovery.limit()` (`recovery.ts`).
- Only registered parts take damage (`damage-model/impacts.ts`).
- Added setup-failure and slow-listener rules (`feature-modules/index.ts`, `inventory-and-ownership/index.ts`).
- Harness cameras are fixed at 56° and `performance.now` is replaced, so the wide views and check 25 changed (`capture-harness/browser.mjs`).
- The stair bay needs its own floor heights (`physics.ts`).
- Check 22 walked into the dock wall, and pair checks started too close to the bay (spec coordinates).

**Low**
- Phone and map are not refused by hand count (`player-activity-state`).
- There is no water depth value (`physics.ts`).
- Player position is not saved (`main.ts`).
- Corrected the hook, test and dependency lists.

**NEEDS A RUNNING GAME**
- Whether the test bay area is empty.
- Hand fit, body poses and how much the load blocks the camera.
- Whether two people can turn the sofa on the landing.
- Clearance and camera view at the Village 1 dock.
- The performance baseline and the chosen 0.35 and 0.80 ms limits.

Check 26 also needs game footage, to time the carries.
