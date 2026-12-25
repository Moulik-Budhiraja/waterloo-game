The checker passed ("Spec ready: 6 milestones") at 9,919 words. Everything below was traced in code only. Unless noted, files are under `src\things\`.

**Serious**
- Roofs and sails are not in physics queries; the spec now reads `environment-state` exposure (`environment-state\geometry.ts`).
- The fallback entry speed was always 0 vertically; it now uses `onMotion` `before.velocity` (`jump-and-landing\flight.ts`, `player-controller\controller.ts`).
- `contribute` replaces the rain wetness, allows one writer and has no `{draw:false}` option; that is now a listed change (`surface-weather-layer\service.ts`).
- Residents and cars do not react to wetness today (`physics-and-ragdoll\cars.ts`, `src\crowd.ts`).
- Harness cases cannot call page functions; the test controls now also use `registerCapture` (`capture-harness\thing.ts`).
- Check 13 expected 60 active pad paths, which happens only during a button run (`src\park-splash.ts`).

**Medium**
- Wrong physics calls: `cast` does not exist, and `knockDown` needs a bound body and one large impulse (`physics-and-ragdoll\service.ts`, `falls.ts`).
- Buses are not physics cars (`src\shift.ts`).
- `surfaceAt` cannot take a physics hit (`material-library\index.ts`).
- Drag lowered the pad jets; launch speeds are now re-solved (`src\park-splash.ts`).
- Player entry figures now use 15.8 m/s² gravity.
- `splash` has no body id or depth (`design\specs\water-bodies-system.md`).
- Saves must be text (`save-state`).
- Check 12 needed 72,000 ticks; it now ages only this item's timers.
- Check 21's next hydrant was 182 m away (`public\assets\campus.json`).
- Check 14 had four sails; there is one, without a collider.
- Check 22's save test could fail on rounding.
- Unknown presets are now refused, and slow listeners reported.

**Low**
- `splashHours` is in `src\park-season.ts`.
- `reach-and-press.md` never mentions `splashButton`.
- Pad test line references were corrected (`tests\park.test.mjs`).
- `yard-and-driveway-work` owns the visible sprinkler (`design\specs\residential-lawns.md`).
- `src\main.ts` was missing from the changes.

**NEEDS A RUNNING GAME**
- The cost of one obstacle refresh (up to 128 rays and 128 exposure reads), and all frame, memory and draw limits.
- Whether the view is clear from each named camera and player pose.
- Whether column water at H reaches the drain within 60 s.
- Whether the sail reads `covered` at check 14's socket.
- Whether the player can walk from the Lake bank into swimming.
- Whether exactly 174 hydrants are placed.
- Whether a jet knockdown and recovery look right.
- All chosen looks, timings and sound gains.
