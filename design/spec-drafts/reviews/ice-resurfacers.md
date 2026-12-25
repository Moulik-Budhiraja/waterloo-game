The checker passed ("Spec ready: 8 milestones"). The spec is 9,978 words by `wc -w`, with all 31 checks and 8 milestones kept. Everything was traced in code, plan data and a Node route simulation. Nothing was run in the game.

File: design/specs/ice-resurfacers.md

**Serious**
- A failing `setup` stops every feature and the page, not only this one (`src/things/feature-modules/index.ts`).
- The harness pins the game clock, so slots never began. The lab must call `unpin` (`src/things/game-clock/live.ts`).
- The Icefield exit turn put the tail into the building wall. I recalculated the turn, stop, trip time and check 16, which also looked after the machine had left (`src/west-icefield-plan.ts`).
- Both garages would be undrawn from their yards (`src/interiors.ts`).
- `controls.reconcile` would clear the machine's driver seat every frame (`src/main.ts`).
- `Driving` and `Connections.canDrive` refuse vehicles indoors (`src/driving.ts`, `src/connections.ts`).
- The snow pile sits on stalls 0–2, not 7–9. Cars are now excluded in `src/stalls.ts`, because `tests/city-wmrc.test.mjs` compares the parking data with the survey.
- The calendar has no periods, and matching venue words would catch a cross-country race. Matching now uses exact site and series (`src/things/events-calendar`).

**Medium**
- `coating` accepts only two owners (`src/things/player-controller/requests.ts`).
- The back door can't join `layout.doors` (`tests/west-icefield.test.mjs`).
- Crew can't be theft witnesses or be talked to (`src/things/perception/actions.ts`, `src/crowd.ts`).
- Camera CGATE could not see through to daylight, so I moved it onto the ice.
- The reload check needed a second `when`, and the clock-skip check needed an exact end time.
- Two services expose nothing to `ctx.get` (`src/things/asset-pipeline/thing.ts`, `src/things/material-library/thing.ts`).
- Half-float film times lose precision, so they now restart at each flood.

**Low**
- Added missing `thing.ts`, `index.ts`, callers, tests and `sky` values.
- Added the existing 1.55 m doorway, door ramps and collision gap (0.11 m).
- Corrected the route's end point (4 m past the boards) and the two-machine gap (7.2 m).
- Unknown IDs and kinds are now refused, and each event listener is isolated.

**NEEDS A RUNNING GAME**
- Framing and blocked views for every camera.
- Time taken by `step(660)`, 39,600 updates.
- Processor, graphics, draw and triangle limits on Ralph.
- Look of the wet ice, freezing, gates and the door cut.
- Sound balance and loop clicks.
- Touch button fit.
- Player seat pose and following camera inside the rinks.
