I've corrected `design\specs\title-screen.md`. The spec checker passes ("Spec ready: 5 milestones") at 9,986 words by `wc -w`. All 20 checks, the edge cases, milestones and hooks are kept. Everything was traced in code only; nothing was run in the game.

**Serious**
- Live sky: the saved clock, chosen sky and simulated weather would have overridden it (`game-clock/live.ts`, `environment-state/service.ts`).
- `p.elapsed` is not free to run, because bicycle hire is charged by it (`cycles.ts`).
- Crowd: search grids and culling are measured from the player, so a wider range alone fails (`crowd.ts`, `paths.ts`).
- Shadows: the wider area would be cut off by the light's planes, and bias scales by square root (`atmosphere.ts`, `main.ts`).
- Write gate: it missed savers and sat in the wrong layer (`main.ts`, `cycles.ts`, `feature-modules/index.ts`).
- Input: P, E, Escape and M would still act, and closing framework pages unblocks the controls (`input.ts`, `ui-framework/thing.ts`).
- Test surface: `walk` exists only after loading, so `window.titleQA` replaces `walk.titleQA` (`main.ts`).
- Saved life A: `?qa` pins the clock, which cannot go backwards (`game-clock/live.ts`).

**Medium**
- The mixer has no `title` fact, and ambience is mixed only in the held `sound.tick` (`audio-mix-and-priorities/index.ts`, `sound.ts`).
- `settings-menu` has no code, so its row and check 15 now say so (`src/things`).
- Check 4 used an expired report (`weather.ts`).
- The student stood in shot, and the exposure cut was missing (`main.ts`).
- Moving `#audio` would stop every feature (`ui-framework/thing.ts`).
- Check 12's tab needs earlier history. This rests on my knowledge of browser rules, not on code.
- Phone ceilings were added, and the flight's cost is marked unmeasured (`performance-budget.md`).

**Low**
- Waterloo Park does have a building nearby (`campus.json`).
- "186 files" became 271, from a fresh search of `tests` and `tools`.
- White contrast is 10.52, and eye-to-aim distance is 97.48 m (recalculated).
- Overcast was missing from check 19 (`weather.ts`).

**NEEDS A RUNNING GAME**
- Frame time, draw calls and triangles for the flight, including its shadow and crowd, on laptop and phone.
- Whether Continue reaches play within 250 ms, and the first flight frame's cost.
- Whether the crowd limit, parked cars or mirrors visibly pop during a lap.
- Whether the 300 m light distance and 500 m far plane give clean shadows.
- Which candidate modules can run in the preview without changing saves.
- Whether the views at all ten destinations are clear and look good.
- Which test runners open without `?qa`.
