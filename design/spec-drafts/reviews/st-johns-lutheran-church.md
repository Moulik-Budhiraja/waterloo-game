The checker passes (`Spec ready: 6 milestones`). The spec is 9,996 words. All 16 acceptance checks remain. They were traced in code only, and none was run. The spec is `design\specs\st-johns-lutheran-church.md`.

**Serious**
- Door hours used `authorize`, which the pull never calls. They now use `schedule` (`exterior-door-family/mechanism.ts`, `index.ts`).
- The register opens a service only within site hours, and `access` reads only the first service. I added union hours, four services and a working booking method (`landmark-register/operations.ts`).
- `when` rejects seconds, and the harness pins time without moving the game clock. Checks 6 and 11 could not run, so I added a clock control (`capture-harness/schema.mjs`, `game-clock/live.ts`).
- An error in `setup` stops every feature and the map, so asset loads now start after it (`feature-modules`).
- The gallery and stair cannot use `physics.height`, so floors are now static bodies (`physics.ts`, `player-controller/support.ts`).

**Medium**
- Pews break at 100 points, not 80. The masonry rule already exists, at 400 points (`damage-model/parts.ts`).
- The sanctuary exceeded the asset limit, so it is now four sections (`asset-pipeline`).
- The adapter name was invalid (`capture-harness/thing.ts`), and `mask()` serves one house only (`exterior-door-family/qa.ts`).
- The stage object counts were wrong. The stage is now a fixed rectangle at level 12.23 m (`campus.json`, `height.ts`).
- Custom finishes carry no textures (`material-library`). The automatic light gate has no 23:00 end (`night-light-rendering`).
- The front door plane was undefined, and the porch pose faced between the two doors. Both are fixed.

**Low**
- The nearest campus building is 108.19 m away, not 104.18 m (`campus.json`).
- One press opens both front leaves (`exterior-door-family`).
- The `city.test.mjs` counts do not change, but the published catalogue needs rebuilding.
- Fixed cameras now give yaw and pitch angles (`capture-harness/browser.mjs`).
- No approved reference file exists yet (`asset-pipeline/review.mjs`).

**NEEDS A RUNNING GAME**
- Whether the clock skip and unpin run cleanly in the harness.
- Whether every pose is accepted, and how the stage looks with campus groups hidden.
- Door reach, swing direction and clear width.
- Walking the steps, ramp and gallery on static bodies.
- Frame time against the chosen 4 ms limit.
- Whether detail levels match pixel for pixel.
- Stone colour and shape against the photographs.
