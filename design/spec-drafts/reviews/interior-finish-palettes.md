The checker passes ("Spec ready: 3 milestones"). `design\specs\interior-finish-palettes.md` is now 9,663 words. Everything below was traced in code or calculated in Node. Nothing was run in the game, and the kit's tests cannot run here because `three` is not installed.

Paths are under `src/things/interior-shell-kit/` unless given in full.

**Serious**
- One setup error stops every feature, so the "missing hook" fallback could not work: `src/things/feature-modules/index.ts`
- Repainting lost holes, burns and door positions: `changes.ts`
- Different eras on each side of a wall need far more kit changes than listed: `plan.ts`, `fit.ts`, `index.ts`, `detail.ts`, `selection.ts`, `inventory.ts`
- Shag strands would be hidden inside the floor solid: `coverage.test.mjs`, `fit.ts`
- A shared physics service refuses the second floor body during a swap: `physical.ts`, `qa.ts`
- `checkpoint()` returns nothing, and closing the page saves again, so check 9's failure test was wrong: `src/things/feature-modules/index.ts`, `src/things/save-state/service.ts`
- Check 12 needed seven room generators that do not exist: `src/things/`
- Check 10's limit of three failed; the calculated maximum is four: `public/assets/campus.json`

**Medium**
- New finishes defaulted to wood for damage and sound: `changes.ts`
- "At most five shader programs" was false: `finishes.ts`
- Check 4's image limits did not match the kit's proof rule: `index.ts`
- Shag cannot sound soft yet: `src/sound.ts`
- The two linked homes have no authored rooms, and generated families carry placeholder incomes: `population.json`, resident model
- Check 1 used a finish already registered: `finishes.ts`
- Check 13's call count included shadow and reflection passes: `stress.ts`

**Low**
- Caller list, missing types and dependency: `selection.ts`, `inventory.ts`
- Same-set homes are 267, not 242, and mixed homes 911, not 936: `campus.json`
- Free wall is 2,140.2 mm; worst case is 49,536 triangles: `plan.ts`
- The palette time limit is now 500 ms, still a chosen figure. My Node prototype took about 180 to 220 ms here.

**NEEDS A RUNNING GAME**
- Whether views G, `door` and `back` are clear
- How shag looks, and its fade between 5 and 6 m
- Whether each new finish passes the kit's reduced-detail proof
- Whether reviewers can name the decade
- Frame time, draw calls, shader program count and palette time
- Kit tests and bill digests before and after the hook
- Floor swaps with the player in the room
