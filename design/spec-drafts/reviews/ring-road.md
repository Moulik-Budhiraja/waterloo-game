The checker passes ("Spec ready: 6 milestones"). The spec is 9,991 words. All 22 checks, 6 milestones, edge cases and hooks are kept or replaced. Nothing was run in the game: I traced code and used Node only.

**Serious**
- No timetable term is released, so class trips and "cancel a class" could not work (`uw-course-timetable/release.ts`). The sensor table now decides.
- Only 168 residents are students and none has trips (`population.json`). I replaced them with 600 named commuter roles.
- The crowd hook sat after the list is cut, and 120 m exceeded the 107 m range (`crowd.ts`). Body limits are recomputed: 31 on desktop, 18 on phone.
- A navigation gate admits one person at a time, and `pedestrianLimit` is already taken (`navigation/index.ts`, `navigation/thing.ts`). I added a separate `crossingLimit`.
- "Looked up when present" is impossible, and a setup error stops the whole game (`feature-modules/index.ts`, `main.ts`).
- The harness pins the clock, allows no calls mid-take, and its cameras need angles (`capture-harness/browser.mjs`, `game-clock/live.ts`). All checks were rebuilt around this.
- New lot exits would each take 55% of cars, and lanes out would spawn cars (`traffic.ts`).

**Medium**
- There are five loading stalls, not nine (`streets-ring.mjs`).
- The real `Traffic` lap is 358 s and 355 s. The draft's model counted the stop hold twice, so its table is recomputed (12:50 lap: 431 s, not 447 s).
- The clock moves no loop cars (`traffic.ts`).
- The ground has no colour tint, and its revision is only a load counter (`graphics.ts`, `terrain.ts`, `ground-surfaces/index.ts`).
- A rainbow paint fit already exists (`streets-crossings.mjs`), but the flight view draws it white (`aerial.ts`).
- The duty coach follows a fixed line through a parked car (`shift.ts`).
- The `level-of-detail` fixture accepts only seed 37 (`level-of-detail`).

**Low**
- Three of the four "unmatched" path rows already join others (`campus.json`).
- Nine bays are hatched, not ten (`streets-ring.mjs`, `streets-profile.mjs`).
- The curb count now states its rule. Lot EC's extra mouths, missing gate posts and missing test names are listed.

**NEEDS A RUNNING GAME**
- Whether trees or props block any pose or wide camera.
- Lap time with the game's car physics.
- Today's frame cost of `Traffic` and `Crowd`, and whether the budgets hold.
- Whether 31 walkers look like a surge, and whether displaced strolls visibly pop.
- Whether Davis entrances resolve for delivery drivers.
- How the worn bands, asphalt patches, snow and night views look.
