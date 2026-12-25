The checker passes ("Spec ready: 8 milestones"). The spec is 9,996 words, after I trimmed wording to fit. All 24 checks remain, and only that file was edited. Everything was traced in code; nothing was run or seen.

**Serious**
- A setup error stops the whole game, so loading now starts after setup, with errors caught per block (`feature-modules/index.ts`).
- Replacing a tower missed the near-model rebuild (`buildings.ts`), flight view (`aerial.ts`) and streamed walls (`physics.ts`, `world-streaming/local.ts`). The caller list was also wrong.
- `ctx.controls.capture` is not a test switch (`main.ts`). The gate is now loopback plus `?qa`, with `registerCapture`.
- The harness holds one instant per take (`capture-harness`). Checks 6, 13–15 and 24 now use ticks, separate takes or a forward-only `skipTo` (`game-clock/index.ts`).
- Lobby doors are fixed and locked today (`city-entries.ts`, `door-handling`). `DoorHandling.access` holds one reader for the whole city.
- The guard needs tracking, lamps and a clear view, and cannot converse (`perception`, `Connections.talk`).
- Poses B and M stood in roadways, so I moved them, and E as well (`campus.json`).

**Medium**
- Twilight numbers were wrong: 0 windows are lit at 18:00 on 6 October and about 106 at 19:00 (`time-of-day-lighting/index.ts`).
- The "unlocated" basketball court is probably the mapped Phillip court pitch (`campus.json`).
- Existing noise-based window glow was missed (`graphics.ts`).
- The room lift fallback cannot work here (`interiors.ts`).
- `walk.info().ms` is rounded, so check 23 now times frames itself.
- Five owners' status was wrong or missing, including mid-rise apartments and elevators (`design/specs`).
- Added rules for stale batches, slow listeners, unknown kinds and repeated `prepare` calls.

**Low**
- Blair's shop height, 203 Lester's tower area and the Fergus/Hespeler body levels (`campus.json`, `city-facades.ts`).
- Rent in cents (`building-occupancy-registry.md`) and door closer timing (`door-handling`).
- 251 Lester's door is an existing test fixture (`exterior-door-family/qa.ts`).
- Budgets and the 0.001 m overlap are now labelled as unmeasured or chosen.

**NEEDS A RUNNING GAME**
- Triangles, draws and memory of the 15 original towers, before the budgets are fixed.
- Whether trees or props block the EW, SW and LW views, and whether the moved poses are clear.
- Lobby light and guard visibility at 8 m.
- Whether uncapped frame timing works and repeats within 0.3 ms.
- Whether adoption leaves no double wall, gap or skyline copy, including in flight view and with distant harness cameras.
- How the window glow and the 600 s term change look.
