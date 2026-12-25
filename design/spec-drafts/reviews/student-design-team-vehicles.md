The checker passes ("Spec ready: 8 milestones"). The spec is 9,979 words. I edited only `design/specs/student-design-team-vehicles.md`. All checks were traced in code or computed in Node; none was run in the game.

**Serious**
- Calendar `register` can't add sessions, and `rain` rows end at once: `src/things/events-calendar/index.ts`, `catalogue.ts`
- West door now uses `exteriorOpening`, with façade, inner-wall and barrier work listed: `src/west-openings.ts`, `src/interiors.ts`, `src/physics.ts`
- Level 1 unloads when the player leaves: `src/interiors.ts`
- `clockQA.pin` doesn't move the clock service: `src/things/game-clock/live.ts`
- Members couldn't be talked to: `src/crowd.ts`, `src/connections.ts`
- Check 14's push test ran the wrong way: `plan.floor` slopes, in Node
- HALL cameras can't see into bays, so new cameras were added and checks 3, 6, 10 and 16 rewritten: `src/eng-foyer.ts`
- Handling fallback knows only bodies 0–3: `src/road-contact.ts`
- Team cars in `Driving.map` would be sold or stolen: `src/connections.ts`

**Medium**
- `access` arguments, one report per id, 13 m witness range: `src/city-state.ts`, `src/connections.ts`
- Door height 3.00 → 2.74 m: `src/physics.ts`, `src/buildings.ts`
- Bay width 5.69 → 5.29 m, with a smaller project limit: `src/eng-foyer.ts`
- Exam weeks come from `game-clock`: `src/things/game-clock/calendar.ts`
- Blood alcohol and weapons don't exist yet: search of `src`
- Named tests didn't cover Engineering 5: `tests/`
- Harness replaces `performance.now`: `src/things/capture-harness/browser.mjs`
- `frame` damage part missing: `src/things/damage-model/model.ts`

**Low**
- `transit.tick`, not `traffic.tick`, empties `phys.vehicles`: `src/transit.ts`
- Small clearances, wall offset and lamp-post count: Node geometry
- Import wording: `src/things/material-library/index.ts`, `src/things/asset-pipeline/index.ts`

**NEEDS A RUNNING GAME**
- Whether the west façade cut, door and ramp look right and walk smoothly
- Whether the hall shows through the open west door
- What the new cameras, the gallery view and the outdoor poses actually show
- Whether guest members stay selected for talking in a crowd
- Frame time, draw calls, triangles and memory, including the hall's baseline
- Detail-switch distances and pixel differences
- How the hand-pushing, sprint and driverless motion looks
- Sound levels and timing by ear
