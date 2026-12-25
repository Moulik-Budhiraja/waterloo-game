**Checker:** passed ("Spec ready: 5 milestones"). **Word count:** 9,228. Everything was traced in code only; no acceptance check has been run. Only the draft was edited.

**Serious**
- Failure rules were wrong. A setup error stops every feature, and captions permanently drops a signal listener that throws. (feature host, captions `session.ts`)
- Features don't update on snaps, while frozen, or with the map or a lift open. Hiding now uses CSS, and test controls draw by themselves. (`src/main.ts`, `src/main.css`)
- "Clear marks on every snap" would have broken check 1. It is now a position jump over 10 m (chosen). (`src/main.ts`)
- Muted play needs `sound-asset-pipeline`, and a touch `pointerdown` can't start audio. Switching off suspends the engine rather than removing it. (`src/sound.ts`)
- Checks 1, 2, 8, 11, 13, 14, 15 and 17 could not pass or be set up as written, so I rewrote them. (`src/sound.ts`, `src/hud.ts`, mix `qa.ts`)
- `Date.now` alone doesn't set the game clock; `/conditions` must be answered too. (`src/weather.ts`)

**Medium**
- In ordinary walking the mark is always one update behind the picture. (`src/main.ts`)
- Footsteps miss people drawn inside homes, officers, opponents, cyclists and activity bodies. (`src/crowd.ts`)
- An invalid saved record is protected, so later choices last only for the session. (save-state store)
- A host stop removes all registered sounds. (audio-system)
- `reproject()` covers only captioned sounds. (`session.ts`)
- Milestone 4 must add multi-section settings if they are still missing. (`src/map-settings.ts`)
- The travel list has no Kitchener destination. (`src/hud.ts`)

**Low**
- `attach` must come before the sound starts. (captions)
- The horn has no `player` role yet. (`vehicle-audio.md`)
- There is no crosshair entry in `occupied`, and `ui.read()` should be cached. (ui-framework)
- Check 9 said "sirens" for one siren. (the draft's own rules)
- The 0.10 ms limit is now labelled unmeasured.

**NEEDS A RUNNING GAME**
- Real cost of the ring and of one geometry trace.
- Whether a key press starts the engine in Chrome.
- Whether check 7 finds a qualifying resident.
- What the walls do to check 8's walker at Porter.
- Whether `walk.go(3840, 2050)` (Kitchener) is still refused, as other specs report.
- Whether the noon Snow setting puts snow beside the mark, and the measured contrast there and at night.
- Whether all 11 symbols are readable at 22 pixels.
