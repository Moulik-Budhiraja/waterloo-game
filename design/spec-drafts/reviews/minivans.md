The checker passes ("Spec ready: 12 milestones") and `design/specs/minivans.md` is 9,988 words. All 36 checks, 12 milestones and every hook are kept. I ran only Node map scripts and the checker, with no acceptance check or game test.

**Serious**
- "Get in" already covers the whole sliding door, so the van's door, seat and ramp offers would never have won E. They now have explicit priorities (`main.ts`, `interaction-arbitration/index.ts`).
- The ramp interlock relied on a "Park" gear that does not exist, and `operable` is already taken (`driving.ts`, `damage-model/world.ts`).
- The 14° ramp limit would have refused checks 23 and 24 on the real ground. It is now 16°, measured from the van's floor (terrain trace).
- Eight different-sized bodies cannot share one model manifest, and draws per file are capped (`asset-pipeline/index.ts`, `measure.mjs`).
- Triangles and draws exceed the built new-item allowance (`performance-budget.md`).
- Checks used controls that did not exist: driving, fuel, seat objects, ramp loads (`main.ts`, `car-lab.ts`).
- The changed-files list missed door-cache collisions, van bins and the `Traffic` flag (`cabins.ts`, `motors.ts`, `traffic.ts`).

**Medium**
- 55 accessible stalls pass, not 61. One of the nine vans has no full landing (`stalls.ts`).
- The plaza catering van was missed (`plaza-van.ts`).
- Older crossovers also take body 1 cars, so the draw order is now stated (`compact-crossovers-2008-2018.md`).
- The frozen-door rule used weather history that is not kept (`environment-state/index.ts`).
- Saves hold no body number (`product.ts`).
- Model files hold only PNG, so compressed textures ship separately (`measure.mjs`, `resources.ts`).
- Household children are at least 4, so only boosters appear (`population.json`).
- Check 26 drove two vans at once, and check 28 released its failure too late (`driving.ts`, draft).
- A hit cannot jam a door today (`damage-model/world.ts`).

**Low**
- Beeps are silent events until `vehicle-audio` exists.
- The household count excludes vehicles already drawn as pickups.
- The sedan is 1,480 kg today (`wheels.ts`).
- The 13.5% pickup share is now labelled as an assumption.

My scripts reproduced the draft's parked, traffic and household counts.

**NEEDS A RUNNING GAME**
- How each view looks, including child seats through the glass.
- Baseline and added frame time, triangles, draws and memory, and whether the larger budget share is granted.
- Whether the pipeline accepts the exported bodies.
- Aiming at handles from the follow camera.
- Door, seat, ramp and wheelchair motion and contact.
- Driving, stopping and collision results.
- Whether detail swaps meet the pixel limit.
- Restoring a moved van after a reload.
