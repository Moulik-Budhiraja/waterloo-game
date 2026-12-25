The checker passes ("Spec ready: 8 milestones") at 9,959 words. No acceptance check was run, only traced in code.

**Serious**
- The plan fit fails: 4.44 m average miss, 7.74 m worst. Plan widths and depths are now inferred, and misquoted evidence classes are fixed (survey README, `landmark-interior-standard`).
- The surveyed walk cut through Sobeys. It is now ten points, 105.2 m and 54.5 s, not 49.8 s. The "post" at Miga is really a building corner (survey README, `src/physics.ts`).
- The inspection page couldn't work: `insideWorld` is fixed in `src/geo.ts` and imported by 13 other source files. Milestone 1 now makes it a setting.
- `strip-plaza-buildings` can't plan this site, so this item supplies its own plan (that spec).
- Food needs a provider listed in `food-and-drink-items/coverage.ts`, and issue serials must be consecutive (`journal.ts`).
- `exterior-door-family` was missing from `requires`, and `shop` doors have no double leaf (`fit.ts`).
- Backward test dates need `clockQA.pin`; `skip` only goes forward (`game-clock/index.ts`).
- Register `attach` can't supply unit doors or extend hours (`landmark-register`).
- Full inferred rooms conflict with `landmark-interior-standard`; the spec now states which rule applies.

**Medium**
- Staff are not city residents, so they can't talk or gossip; `main.ts` must reserve their places (`crowd.ts`).
- Repairs were saved twice (`damage-model/model.ts`).
- Uncaught errors remove the whole item or stop startup (`feature-modules`).
- Two service doors, three bike racks and the garden centre moved; two cameras re-aimed (outline 9927).
- An all-closed date ends the previous night's hours at 0:00 (`landmark-register`).
- New records also need crosswalk entries (`city.test.mjs`).
- Wind-blown wetness removed (`surface-weather-layer`).
- Performance limits labelled unmeasured; the reference laptop isn't Ralph (`performance-budget.md`).
- Milestone deliveries clarified.

**Low**
- Area is 20,973 m², not 20,975.
- Late-night wording, supported closed dates, Magnussen's hours and the texture-memory check were corrected.

**NEEDS A RUNNING GAME**
- Whether each camera view is clear and matches the photographs.
- Whether the player fits past Miga, with 0.01 m spare on the wall side.
- How much of `main.ts` the inspection page can reuse.
- Baseline and final frame time, draws and memory, including on the reference laptop and phone.
- Whether detail changes stay within 1 of 255.
- Whether the till counts and 1.20 m routes fit the generated rooms.
