I corrected `design\specs\house-2000s-2010s-suburban.md`. The checker passes ("Spec ready: 4 milestones") at 9,420 words. This was code tracing only; no check was run in the game.

**Serious**
- **Hiding the old building:** a feature cannot reach the building, skyline or flight drawing (`feature-modules/index.ts`), so the spec now uses a shared set of building IDs. It also covers solver faces (`physics-and-ragdoll/world.ts`), sound and night-light readers, skyline, flight random draws (`aerial.ts`) and returning pages (`world-streaming/local.ts`).
- **Checks 9 and 10:** real ground would have poked through the basement. The fixture is raised 0.90 m, its heights are recomputed, and there is a new rear camera, K.
- **Check 6:** the held-file, failed-file and reload steps could not work as written (`capture-harness/browser.mjs`).
- **Startup:** an error in `setup` stops every feature and the map, so failures must be caught (`feature-modules/index.ts`).
- **Harness:** it calls only five adapter methods (`capture-harness/thing.ts`).

**Medium**
- **Check 7:** the flight scene exists only during a trip (`main.ts`).
- **Front ground:** it is 4.79 and 4.76, not 4.83 and 4.78. 4.83 is now a chosen pad height.
- **Saves:** the damage model already saves struck losses (`damage-model/model.ts`).
- **`referenceFor`:** it is not built (`art-reference-set.md`).
- **Check 11:** the repo has no copy of the city data, so Milestone 4 must save one first.
- **Check 8:** neighbouring buildings cross most of the longer views, so the probe hides them.
- **Check 12:** `walk.go` throws outside the current boundary (`geo.ts`).
- **Check 13:** house placement is defined, and the performance meter cannot supply the times.

**Low**
- Completed the caller, tool and test lists.
- Added rules for listener errors, unknown names and damage profiles (`damage-model/model.ts`).
- Replaced the check 4 overlap warning: the nearest building is 6.89 m away.

Check 5's random-draw counts were rerun in Node and match. The city house counts were not rechecked, because the city service returned nothing.

**NEEDS A RUNNING GAME**
- Whether views P, V, F, R, B and K are clear and show what the checks need.
- Whether the raised pad and its skirts look right against real ground.
- Which flight destination shows the lot, and how far to go before its page unloads.
- Whether old sound, light and collision disappear after adoption and return after rollback.
- Whether detail levels meet the 2 of 255 pixel limit, and at what sizes.
- Frame times, with and without 60 houses.
