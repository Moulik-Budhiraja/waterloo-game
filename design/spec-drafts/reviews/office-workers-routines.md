**Checker:** passed, 5 milestones. **Words:** 9,995. All 19 checks are kept. They were only traced in code; none was run. I cut some reference and scene text to stay under 10,000.

**Serious**
- Workers cannot be talked to today, and "What are you up to?" would give a lab-report line. Milestone 4 now adds the hooks (`src/connections.ts`, `src/crowd.ts`).
- The 60-worker limit was impossible. It is now 43 on desktop and 26 on phone, or 12,240 and 7,380 triangles (`src/crowd.ts`).
- The badge code fits only the PAC desk pads, and the draft hid the files it must change (`door-handling/card.ts`, `admission.ts`).
- Playing half an hour takes 108,000 steps. Checks now jump to a time, then play short parts (`game-clock/live.ts`).
- Unbuilt dependencies are now separated from built ones.
- Test people need registering, and must be registered again after reload (`resident-model/index.ts`).
- A setup error stops every feature and the map (`feature-modules`).

**Medium**
- The arm is down at 700 ms, not 800 (`card.ts`).
- Leaving a seat takes 350 ms, and the seat is released at the end (`smart-object-actions.md`).
- The 3 s door hold is new work; today it is 2 s (`door-handling/residents.ts`).
- Walks must request 1.28 m/s; the default is 1.33 (`navigation/thing.ts`).
- Generated people without shifts were wrongly covered (`resident-model/index.ts`).
- `insurance` has an empty staff room, and coffee needs a second action (`office-interiors-generator.md`).
- Bench lunch is limited to 40 minutes (`smart-object-actions.md`).
- `setSessions` takes a provider (`home-offices-and-study-rooms.md`).
- Checks 1, 2, 3, 5, 9, 16, 18 and 19 had wrong positions, times or limits, or could not be set up.

**Low**
- Added the missing draw names; the author's script reproduces the counts.
- Corrected the stop cause, and stated that nothing is saved after an unknown version (`feature-modules/storage.ts`).
- Unknown adapters now throw, slow listeners cannot block changes, and similar cards never pass.
- Added what happens between milestones.

**NEEDS A RUNNING GAME** (after the dependencies are built)
- Speed of `play` and all performance limits on Ralph.
- Whether the badge arm reaches a wall reader within 5 mm.
- Whether the new coffee camera point (12.65, 60.00) is free and has a clear view.
- Whether walkers arrive within 60 s and smokers return by 11:12.
- What the meeting, smoking and wide cameras really show.
- The pixel difference in check 19, and how the badge and bag look.

Edited file: `design\specs\office-workers-routines.md`
