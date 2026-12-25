The checker passed ("Spec ready: 12 milestones"). The draft has 9,982 words, all 12 milestones and all 39 checks. I only traced code and ran Node; nothing was seen in the game.

**Serious**
- The driver's hand misses the narrower door by 43 mm, and the pull-out code must find the crossover's own door (`src/driver-contact.ts`, `src/cabins.ts`).
- `road()` could not work: `spawn` picks a random body, and an empty `tick` never fills `visible` (`src/traffic.ts`).
- `still()` left `crowd.selected` and the distant traffic store in use (`src/crowd.ts`, `src/traffic.ts`).
- Detail levels use pixel limits and proofs, not metres, and are chosen after batches are filled (`src/things/level-of-detail/policy.ts`, `src/main.ts`).
- Fixed cameras had no player position, but parked cars draw around the player (`src/motors.ts`).
- Between milestones 4 and 10, every car is at full detail, up to 704,000 triangles. The draft now keeps them behind `?qa` if that breaks the budget.

**Medium**
- All 32 keyed rack cars have 0.66 m behind them and 25 have 1.17 m, not 28 and 24. Checks 23 and 24 are rewritten (Node trace of `src/physics.ts` barriers).
- `Bounds` has no remove call, and an open rack would become a climbable ledge (`src/physics.ts`).
- Shops budget caps are 1,248 and 1,152 calls. The triangle limits of this item and the sedans do not fit together (`tools/things/performance-budget/ledger.json`).
- Checks 7 and 10 named dents hidden from their poses; both have new poses.
- Check 3 needs a browser script, because the capture harness aborts on held files.
- The QA controls lacked `pose`, `wetness`, `wash`, `repair` and `mount`.
- Check 34 could not run after `still`, and I could not reproduce its 359/17 count. My run gave 320/32.
- Check 32 needed a live player pose.

**Low**
- Added the vision code that uses body 1 sizes (`src/things/perception/cabins.ts`, `population.ts`).
- Added the 1,980 kg traffic mass and the already saved car positions (`src/things/physics-and-ragdoll/cars.ts`).
- Shadows reach 69 m for moving cars (`src/motors.ts`).
- Corrected the test list.

The 433 cars, their class, line, wear and salt counts, and 701 of 3,000 traffic IDs all reproduced exactly. My census recount gave 476 areas, not 473, with the same 274 older ones; I left 473. I did not rerun the handling-bench times.

**NEEDS A RUNNING GAME**
- Which pixel limits pass the 1/255 picture test.
- Frame time, memory and draw calls at FULL, alone and with the sedans.
- Whether full-detail cars fit the budget before milestone 10.
- How many older crossovers pass at check 34 with streaming.
- Hand, door and head clearance.
- Stopping distance with the physics solver.
- How salt, rust and dents look.

---
Added by the worker, from the first (drafting) subagent's reply:
- `src/motors.ts` needs an ordered list of providers, because `compact-sedans-2016-2026` asks for a single field.
- The `compact-sedans-2016-2026` spec's plain FNV-1a draws are correlated (chi-square 144 for line against year, 15 degrees of freedom). It should use the finaliser from `full-size-pickups`. Not changed there.
