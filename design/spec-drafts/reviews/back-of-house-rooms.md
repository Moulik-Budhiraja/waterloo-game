The checker passes ("Spec ready: 6 milestones"). `design\specs\back-of-house-rooms.md` is 9,980 words, with all 17 checks and 6 milestones kept. Everything was traced in code only; no check was run.

Paths below are under `src\things\` unless noted.

**Serious**
- A `setup` error stops the whole game, and later items had no way to connect: `feature-modules`
- The damage model has no minimum dose, so punches could open the safe: `damage-model`
- The player's punch hits residents only: `src\encounters.ts`
- A pinned clock never advances, so timers now use frame time plus clock jumps: `game-clock\live.ts`
- The resident model refuses the player, so known safe codes go in this item's save: `resident-model\index.ts`
- Envelope accounts opened above $0 create money, and a cashier cannot spend from the till: `economy`
- `walk.go` leaves the player on the ground below the stage: `movement-test-courses\sites.ts`

**Medium**
- Door profile, 3.00 s wait, retry and pushing objects did not match the code: `door-handling\hinge.ts`, `impact.ts`
- Detail limits are pixels, not metres; check 16 was recomputed: `level-of-detail`
- Clear windows block sight, and rooms without a light map read as dark: `perception\scene.ts`
- Only one resident has a shop job, so there are no real rosters: `public\assets\population.json`
- Comfort has no indoor input: `temperature-and-comfort\index.ts`
- The checkout spec has no owner-side transfer: `design\specs\checkout-counters-and-tills.md`
- Checks 5–11, 13, 14 and 16 were rewritten or clarified

**Low**
- Envelope size: `design\specs\container-contents.md`
- Shelf depth and tiers: `design\specs\storage-and-shelving-home.md`
- Microwave contact time: `design\specs\reach-and-press.md`
- Material names: `material-library\catalog.ts`
- `campus-bench` is not supplied: `public\assets\things\asset-pipeline`
- Two lamps near the stage were missed: `public\assets\campus.json`
- Eight locker files and a second staff door were missed: `src\city-wmrc-gym.ts` and others
- Carry limit is a per-actor total: `inventory-and-ownership\graph.ts`

**NEEDS A RUNNING GAME**
- Whether player and wide views are clear, including the chase camera in small rooms
- Whether the player stands and walks properly on the raised stage
- Door feel, bracing, sound and pushing objects aside
- Whether detail changes are invisible
- Frame time, draw counts and camera-picture cost
- Whether the bank-run clock skip is accepted; I did not confirm a maximum skip length
