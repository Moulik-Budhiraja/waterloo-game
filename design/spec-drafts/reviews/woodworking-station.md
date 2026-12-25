The checker passes ("Spec ready: 4 milestones"). `design\specs\woodworking-station.md` is 9,970 words. That counts compacted tables, whose rows have fewer spaces. All 15 checks and four milestones remain. Everything was traced in code; nothing was run in the game.

Proof files are under the project folder; feature folders are in `src\things\`.

**Serious**
- Ramps and furniture used the wrong movement code. They are now static physics bodies: `player-controller\`, `physics-and-ragdoll\body.ts`.
- Only `stir` works as a use, and crafting has no permission-grant, break or theft methods. Milestones now build them: `crafting-system\catalogue.ts`, `index.ts`.
- Nothing draws crafted units, and finished parts are not stock. Added drawing and a `build` use: `crafting-system\index.ts`.
- One failed setup stops every feature. Loading now happens later and catches its own errors: feature startup code.
- Checks could not be set up with the crafting probe. They now have their own probe, date, sky and seed: `tools\things\crafting-system\probe.mjs`, `tools\things\capture-harness\browser.mjs`.
- The resident check used an actor with no body. It now uses the laboratory resident, city ID 321: the same `probe.mjs`.

**Medium**
- Shared station owners cancelled each other's jobs, and one bad row lost the batch: `crafting-system\index.ts`.
- Cars would be slowed by solid pieces: `physics-and-ragdoll\wheels.ts`, `body.ts`.
- Closing time would have cancelled running jobs: `crafting-system\index.ts`.
- No player home, street number or home utilities exist. Hanging uses E7 1401 for now, and signs read WELCOME.
- Motors need their own pitch and wind-down: audio feature code.
- The stool exceeded the 0.20 m step limit; it is now 190 mm high: `player-controller\`.

**Low**
- Capsule radius, walking speed, material property names and first-plan order: `player-controller\`, `catalogue.ts`.
- E7 shelf and lamp clearances: `src\project-shop.ts`, `src\eng-plan.ts`.
- The performance baseline cited the wrong source: `tools\world\findings\spec-physics-and-ragdoll\baseline.json`. New limits are labelled chosen, not measured.

**NEEDS A RUNNING GAME**
- Grip fit, arm reach and stroke feel for saws and lathe
- Tool and head clearance under the E7 shelf and lamp
- Prompt aim at F and in E7
- Which E7 1401 walls are clear for hanging
- Whether capture level "1" opens the right room
- Camera views in the 1.969 m aisle
- Ramp walking at 30, 60 and 144 Hz
- Cars passing through breaking pieces
- Sound balance
- Frame time, draw calls, memory and reduced-detail matching
