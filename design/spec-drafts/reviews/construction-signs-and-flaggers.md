The spec checker passed ("Spec ready: 5 milestones"). The draft is 9,980 words, with all 17 checks and five milestones kept. I traced everything in code or Node; nothing ran in the game.

**Serious**
- **Triangle budgets:** the generator refused the old figures at the middle and low levels, so I reset them and recomputed totals. `sign-face-generator/owners.ts`
- **Split threshold:** walking into a stand gives 70 or 141 N·s, so 60 N·s broke it. It is now 120 and 240. `player-controller/moving.ts`
- **Split momentum:** the frame would have left at about 46 m/s. The bags' lost momentum now returns to the car. `physics-and-ragdoll/service.ts`
- **Check 7:** its signs stood beyond the end of Frank Tompa Drive, so I restaged it. `campus.json`
- **Detour labels:** faces exist only once published, so `D-7` could not appear on demand. `sign-face-generator`

**Medium**
- **Lamp light:** each patch restages all fixed city lights, so the fixture now holds a mean level. `night-light-rendering`
- **Wind:** it stops at 25 m/s, so tests inject higher speeds. `wind-field/field.ts`
- **Page unloading:** a 250 m walk never unloads a page. `world-streaming/index.ts`
- **Car strikes:** a saloon hits the frame, not the plate. `road-contact.ts`
- **Locked rotation:** the solver has none, so tests use substitute boxes. `physics-and-ragdoll/solver.ts`
- **Driver sight:** `perception` stops at 40 m, so signs use `liveScene`. `perception/scene.ts`
- **Snow:** none settles on upright faces. `surface-weather-layer/winter.ts`
- **Harness clock:** it stays pinned. `capture-harness`
- **Flagger sight:** the test road is too short for 150 m, so fixtures declare it. `campus.json`

**Low**
- The nearest barrel gap is 0.274 m from the feet and 0.135 m from the collision hull.
- The feet at Seagram Drive differ by 0.10 m in height. `ground.bin`
- An obstacle lies 3.54 m from the Seagram point, so "none within 4 m" was wrong.
- TC-65 lacked a size and a position. `patterns.mjs`
- Speeds of 61 and 95 km/h were not allowed values.
- I added rules for handle names, wear seeds, errors, slow listeners and unknown kinds.

**NEEDS A RUNNING GAME**
- Triangle counts of the new faces, which need a Blender export.
- The cost of one light patch, and this item's frame time.
- How far a pushed stand slides and leans, and whether free strikes settle in 8 s.
- Whether the split launch is accepted beside a moving car.
- Whether the tree at station 54.5 hides the trailer from T22.
- Whether views L, M, D and T frame the signs, and the text is readable.
- Paddle grip, vest fit and night lens appearance.
