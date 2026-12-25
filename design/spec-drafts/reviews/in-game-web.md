The spec `design\specs\in-game-web.md` is corrected. The checker passed ("Spec ready: 5 milestones") at 9,990 words by `wc -w`, with all 26 acceptance checks kept. Everything was traced in code; nothing was run in the game.

**Serious** (paths under `src\`)
- `clockQA.pin` does not move the game clock, so reminder, opening-hours and daily-entry checks could not pass. They now use `phoneQA.advanceTo`: `things\game-clock\live.ts`.
- The capture-harness adapter was unreachable from the checks' setup. Milestone 1 now delivers a `walk.webQA` probe: `things\capture-harness\thing.ts`.
- Only 3 of the 28 sample-week events have a usable map position: `geo.ts`, `things\events-calendar\index.ts`.
- One setup error stops every feature, and features restart only together: `things\feature-modules\`.
- Rejected saves are protected, not replaced: `things\feature-modules\storage.ts`.
- Milestone 1 lacked the business names its own checks need: found in the draft itself.

**Medium**
- Data is charged at `admit`, before `complete`, which can still fail. Usage entries are never trimmed: `things\phone-network-and-numbers\carrier.ts`.
- Refused used-goods searches were invisible behind the phone: `device-services.ts`.
- The map can refuse to open after the phone closes: `main.ts`, `hud.ts`.
- Alderbank Grill's hours stop only one of its two tills: `shifts.ts`, `shops-east.ts`.
- The laptop check had no way to get a laptop: `device-market.ts`.
- `repay()` returns nothing: `city-state.ts`.
- Repeated event names gave duplicate button labels; they now start with day and time: `connections.ts`.
- Empty city-weeks are 3 of 104, not 45: `things\events-calendar\index.ts`.

**Low**
- There is no feature list to edit: `tools\things\feature-modules\catalog.mjs` (under `source\`).
- Web gets no digit key on the phone home: `connections.ts`.
- Corrected the wind units, `subscribe` argument order, parking price key and null course totals: the matching `things\` modules.

**NEEDS A RUNNING GAME**
- Page-opening and frame times, and the cost of 1,000 saved usage entries
- Clear sight and player visibility at poses L, D and T and their wide cameras
- Handset layout, scrolling and text cutting at 960 by 540
- The pin's actual landing offset at Alderbank Grill
- Whether the probe's laptop purchase is accepted
- Whether long `advanceTo` skips return `complete` with the phone still powered
