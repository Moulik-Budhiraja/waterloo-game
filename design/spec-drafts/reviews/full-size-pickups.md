The spec checker passes ("Spec ready: 10 milestones"). The word count is 9,960. All 30 checks, 10 milestones and every hook are kept. I ran only Node map scripts and the spec checker, no acceptance check or game test.

**Serious**
- Shipped cars come from the streaming pack, so `queries.mjs` needs the truck flag (`local.ts`, `main.ts`).
- Saves hold no body number, so I rewrote the save rule (`product.ts`).
- Check 28's pose had no traffic lane within 93 m. It now uses a traced Columbia Street signal (`traffic.ts`).
- A failed far file would stop the whole game, and `was` could not restore the old car (`motors.ts`).
- Right-hand doors collide with body 4, and door cutting fails from body 4 up (`cabins.ts`).
- Truck mass and handling became `NaN` (`road-contact.ts`, `driving.ts`).
- Five places rebuild car walls by hand (`stalls.ts`, `driving.ts`, `traffic.ts`, `local.ts` twice).
- Checks used controls that did not exist: camera, wall, lamps and forced driver (`main.ts`, `lab.ts`).

**Medium**
- Footage cars carry no mark, and the fitting rules were ambiguous. Pinned down, they give 546 trucks, 50 shifted and 14 shortened, not 53 and 15 (`stalls.ts`).
- The first drivers spawn inside the constructor, so `Traffic` needs its own flag (`traffic.ts`).
- An invisible climbable lid would have covered the bed (`physics.ts`).
- Wake-up, sight and passing limits were too short for trucks (`cars.ts`, `perception/cabins.ts`, `traffic.ts`).
- Check 20 assumed a 1,305 kg sedan. Today it is 1,480 kg (`wheels.ts`).
- Electric power is fixed at 300 kW (`vehicle-handling-physics.md`).
- 30 bodies need 66 MB, so I raised the 64 MB cap to 72 MB, chosen.
- The pipeline needs three files per variant (`asset-pipeline/index.ts`).
- Test time now uses the harness's `when` and `seed` (`capture-harness/browser.mjs`).
- The damage model, ambient shading and 11 tests were missing from the lists.

**Low**
- The car-entry range needed no change (`driving.ts`).
- Moving cars draw to 274 m (`traffic.ts`).
- Trucks overhang 5.33 m stalls (`stalls.ts`).
- Check 22's grid left the picture.
- The game sedan's roof is 1.493 m (`road-contact.ts`).

**NEEDS A RUNNING GAME**
- How each view looks, including the follow camera in checks 24 and 28.
- Baseline frame time, triangles and draws at the check 22 and 27 places.
- Real file and memory sizes, and whether the pipeline accepts far files with hidden cabs.
- Door, seat and hand contact at truck height.
- Driving, stopping and collision results.
- Whether detail swaps meet the pixel limit.
- Restoring an old save under a truck.
