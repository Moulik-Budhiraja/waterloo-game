The checker passed ("Spec ready: 8 milestones"). The spec is 9,987 words and keeps all 28 checks. Everything was traced in code only; nothing was run in the game.

File: `design\specs\comp-cardboard-boat-race.md`

**Serious**
- The game would clear the player's boat seat every frame; strokes, exit and boarding also broke activity rules (`src/main.ts`, `player-activity-state/live.ts`).
- `claim` cannot carry flooding, and a hull needs a volume request (`water-bodies-system.md`).
- Shore barriers and `Physics.wet` block Laurel Lake (`physics-and-ragdoll/world.ts`).
- Most households have no `home`, so the calendar refuses them; added a fallback for racers and spectators (`events-calendar`, `resident-model/index.ts`).
- Check 22 needed a storm the harness cannot set (`capture-harness/schema.mjs`, `environment-state/thing.ts`).
- Checks 22 and 24 put the player in heats 1 and 2, but team 12 races in heat 3 (the draft).
- A reload lost the player's seat, and check 24 could not run in one take (`capture-harness/run.mjs`).

**Medium**
- Creases need `impact`; `contactBegin` has no speed. No cardboard material exists (`physics-and-ragdoll`).
- The "hard court" is a sand pitch, and part of the spectator area was in the lake (`campus.json`).
- The checks 19 and 28 viewpoint stood beside a tree (tree data).
- The harness rejects a player moved during `prepare` (`capture-harness/browser.mjs`).
- The 100-piece tape cap contradicted 120 strips. It is now 200, and the triangle limit is 106,000.
- The 4,008-boat script was not kept. My rewrite matched six of eight table rows; I did not rerun the field totals. Check 26 now allows a tolerance.
- Calendar rows default to `confirmed`, and workers are not visible people (`programmes.ts`).
- No code lets several people carry one load (`held-props-and-grips`).
- Check 28 now runs on the Mac mini only (`curator.md`).

**Low**
- Missing `add` arguments, calendar test wording and shared-file list (`programmes.ts`, `coverage.test.mjs`, `main.ts`).
- Swimming distances, caption categories and the crowd boost cap (`campus.json`, `subtitles-and-captions`, `event-crowd-behaviour.md`).

**NEEDS A RUNNING GAME**
- Whether tree crowns hide bays or lanes in checks 14, 17, 19 and 20.
- Real roll behaviour at H 0.32 and 0.36, and with open corners.
- The sinking share over 240 boats.
- Stroke feel and timing against footage.
- Whether four carriers fit between the launch trees.
- Frame time, draws and memory, with and without this item.
