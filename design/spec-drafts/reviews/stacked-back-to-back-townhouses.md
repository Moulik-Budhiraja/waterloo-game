`design\specs\stacked-back-to-back-townhouses.md` is finished. The checker passes ("Spec ready: 6 milestones") at 9,991 words. All acceptance checks remain unrun.

Corrections against the draft, including the earlier agent's (paths under `src\` unless noted):

**Serious**
- The replaced building's invisible walls would block the ramp, patios and doors, and no public hook releases them: `physics.ts`, `things\world-streaming\local.ts`.
- Players ignore `plan/` bodies, so walls must be outdoor barriers: `things\player-controller\cast.ts`.
- `height` takes no feet argument: `physics.ts`.
- Wheels would ride the old grade over holes: `things\physics-and-ragdoll\road.ts`.
- `stageGround` accepts only curb runs, and prepared tiles keep uncut ground: `things\ground-surfaces\index.ts`.
- The portal had no automation, permission (`paired`) or complete occupancy test. Its height is 2.1336 m, not 2.15: `things\exterior-door-family\operator.ts`, `fit.ts`, `index.ts`.
- Feature setup errors stop every feature: `things\feature-modules\index.ts`.

**Medium**
- Running jumps rise 1.264 m and can clear 1.07 m guards: `things\jump-and-landing\arc.ts`.
- Random storm doors hide the main door's prompt, and fixture doors add sample walls: `fit.ts`, `contact.ts`, `index.ts` in `things\exterior-door-family`.
- The old Ivy Towns mass would return at distance: `city-skyline.ts`.
- Road class is dropped from map data: `tools\map.mjs`.
- Rain cover comes from `environment-state`: `things\environment-state\geometry.ts`.
- Snow is no longer forced by pinning: `things\surface-weather-layer\shader.ts`.
- The unload check now travels 805 m, past the 485 m limit: `buildings.ts`.
- Ivy Towns' tail covers rear doors, and 14 trees needed hiding: `public\assets\campus.json`.

**Low**
- Street grade is 16.11 to 16.75 m and the rear reaches 18.07 m: `public\assets\ground.bin`.
- The patio stair foot stays level to respect the 0.20 m step limit: `things\player-controller\support.ts`.
- `floorType` has two callers needing feet height: `sound.ts`.
- Capture adapter registration added: `things\capture-harness\thing.ts`.
- Wording trimmed for length.

**NEEDS A RUNNING GAME**
- Whether cars, signs or props block camera lines.
- Stair, patio and ramp walk timings and stopping points.
- Baseline and added frame time.
- Full, middle and far detail pixel differences.
- Whether the snow, rain and night views read correctly.
