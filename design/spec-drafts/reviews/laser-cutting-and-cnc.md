The checker passed: `Spec ready: 6 milestones`. The spec is 9,997 words, trimmed to fit. Everything was traced in code only; no acceptance check was run.

**Serious**
- **Uses:** any use except `stir` throws, so parts wait for `mark`, `hang`, `fit` and `play` (`crafting-system/rules.ts`).
- **Crafting gaps:** machine jobs, supplied run times, remainders, blocked-bed pauses, another beneficiary and resident starting practice don't exist. Each now gates a milestone or check (`crafting-system/index.ts`).
- **Scarcity:** all-common stock broke the quota, so I added uncommon and rare stock (`crafting-system.md`).
- **Card:** 1.5 mm is impossible in whole millimetres. It is now 2 mm, 146 g (`inventory-and-ownership/graph.ts`).
- **Startup:** the fallbacks assumed this feature could fail alone, but a setup error stops everything (feature host).
- **Test stage:** `physics.height` ignores a floor at 120 m, so it is now static bodies above a known landing pose (`player-controller/support.ts`).
- **Router noise:** one event per second would flood residents' memories. It is now one stream (`perception/index.ts`).

**Medium**
- The screen releases focus before `start`, and check sheets sit in the input store (`crafting-system/thing.ts`).
- `select` avoids previewing every drawing (`crafting-system/index.ts`).
- Harness fields, landing pose, 56° cameras and frozen timer corrected (`capture-harness/browser.mjs`, `schema.mjs`).
- `cutQA` needs a `src/main.ts` edit; draw and practice controls come from `runtimes`.
- Pitch needs an `Instrument` (`audio-system/index.ts`).
- The lid needs glass-part registration (`damage-model/parts.ts`).
- Library parts sharing a use now have different targets, and player drawings have separate product IDs (`crafting-system.md`).

**Low**
- Font named; missing glyphs refused (`src/letters.ts`).
- Existing E3 and E5 workshop scenery noted (`eng-three-halls.ts`, `eng-shell.ts`).
- Homes do have hand-held routers (`home-workshops.md`).
- Metal CNC and waterjet have no owner: `metalworking-station.md` assigns them here, but this spec excludes them.

**NEEDS A RUNNING GAME**
- Whether the stage's floor, walls, lighting and following camera work at 120 m, clear of city objects.
- Whether closing the screen and calling `start` in one frame is accepted.
- Whether script timing can resolve 0.30 ms, and the stage's baseline cost.
- Whether the smoke, chips, char and sound mix read clearly.
- Whether reduced detail stays within the pixel limits.
- Which characters the font lacks (its file isn't installed here).
