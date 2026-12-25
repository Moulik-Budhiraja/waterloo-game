**Checker:** `node tools/world/spec.mjs` passes. The draft is 9,966 words, still with 31 checks and 11 milestones. Only the draft file changed. Nothing was run in the game.

**Serious**
- An error in `setup` stops every feature and the map, not just this item (`src/main.ts`, `feature-modules/index.ts`).
- The clock can't go back from May to February. Those checks are now separate cases, and `reset`, `step` and `skip` follow the real clocks (`game-clock`, `capture-harness`).
- Traffic measures to an obstacle's middle, so cars would drive into the 80 m site. Milestone 10 now includes the `src/traffic.ts` change.
- Arm parts are never stopped by walls, and wall contacts are ignored (`impacts.ts`, `impulses.ts`).
- Repeated hits could remove a wall's collision while it stays drawn (`damage-model`).
- Check 7 asked the small excavator to dig 7 m away, but it reaches 5.51 m (Node calculation).
- Ground patches don't exist. Changed ground needs new face IDs (`ground-surfaces`, physics `world.ts`).
- Stand-in crews can't be witnesses, and unseen theft carries no fine (`perception`, `city-state.ts`).
- Milestone 3 now waits for the unbuilt `vehicle-framework`.

**Medium**
- Knock-down starts at 2.91 m/s, not 0.75 (`falls.ts`).
- `Cars.useWheels` isn't built (`cars.ts`).
- Cars can't show a sunken roof (`damage-model/catalogue.ts`).
- Drivers can't turn round after waiting (`src/traffic.ts`).
- Walking steps are 0.20 m and slopes 40° (`player-controller/support.ts`).
- There is no horn key or gamepad code, and touch has one stick (`input.ts`, `touch-hud-layout`).
- The CWIDE camera view passed through trees (`campus.json`, `ground.bin`). It is moved.
- `requires`, refusal reasons and unknown event kinds were missing.

**Low**
- The save now fits: 4,802 characters of heights per tile.
- The `constructionLab` getter and `Chase.zoom` limit were unlisted (`main.ts`, `camera.ts`).
- The yard fences have no gates (`construction.ts`, `city-lot-a.ts`).
- To stay under the limit I trimmed background text, including the paving-day paragraph and some source figures already in the machine table.

**NEEDS A RUNNING GAME**
- All views, especially CWIDE, CWALK and foliage.
- Traffic passing the 80 m site and the lane hole.
- Resident hits, knock-downs and witness sight in winter daylight.
- Whether changed ground agrees for feet, tyres and drawing, and its cost.
- All time, memory, draw and detail-distance limits.
- Skips of 1 and 10 hours without interruption.
- How the machines feel and sound.
