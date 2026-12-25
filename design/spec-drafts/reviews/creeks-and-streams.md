The checker passes (`Spec ready: 6 milestones`) at 9,992 words. I traced everything in code only. All 17 checks and 6 milestones remain, and only this spec was edited.

**Serious**
- Creek ground can't be added at run time: the `Plan` constructor sets all grades once, and unrecorded points throw (`layout.ts`, `height.ts`, `world-streaming/ground.ts`).
- Water ground returns no face, so beds had no slope or slide (`ground-surfaces/index.ts`).
- Park decks: three coordinate limits admit only Silver Lake, and nothing chose deck or bed by height (`decks.ts`, `layout.ts`, `physics.ts`).
- Seven other mapped bridges would have become dams. They are now covered spans (map data).
- A throwing provider rolls back the whole area, and a failed setup stops every feature. Fallbacks and check 5 are rewritten (`world-streaming/index.ts`, `feature-modules/index.ts`).
- Drivers couldn't get out on a bank (`driving.ts` `landing`).
- The wading cap was refused by the controller's owner list (`player-controller/requests.ts`).

**Medium**
- Owners never pause for dogs, which have only walk and stand clips. Check 14 used a place with no path nearby, so it moved to the park riffle (`dog-walk.ts`, map data).
- The old edge stop leaves no trace contact, so check 2 now compares movement (`sweep.ts`).
- The car lab's free body has no gravity or wheels (`car-lab.ts`). Cars restore by parking key (`cars.ts`).
- Kitchener previews and creek budget cases don't exist (`capture-harness/schema.mjs`, `performance-budget/cases.mjs`).
- A crayfish can't use the grip service (`held-props-and-grips/index.ts`).
- Group bodies can't talk or gossip (`crowd.ts`).
- Ripples follow wind (`wind-field/water.ts`). Creek sound has no per-place level (`sound.ts`).
- One weather system serves both cities. Rain now uses `effectiveTotals` (`weather-system/index.ts`).
- `ctx.get` can't find optional features (`feature-modules/index.ts`).

**Low**
- Added the missed climb rule (`physics.ts` line 483) and the pickup rule (`impact.ts`).
- Corrected test paths and the stream count of at least 27 (`audio-system/check.mjs`).
- Fixed three rounding errors.
- The bench is shipped, not approved.
- Budgets are labelled as untimed.
- Check 7 turned towards Westmount Road, so it now goes upstream.

**NEEDS A RUNNING GAME**
- Extra start-up time from creek grading (100 ms is a chosen limit).
- Frame time, draws and memory at the park riffle and University Avenue wall.
- Whether the car settles below 0.05 m/s by 15 s.
- Whether the 39.7° south bank can be climbed after faceting.
- How the water, foam, stones, detail changes and photo comparisons look.

I did not re-query the lidar, survey, gauge or air-photo figures.
