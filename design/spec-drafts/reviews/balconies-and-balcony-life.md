**The checker passed: "Spec ready: 6 milestones", 9,990 words.** I edited only `design\specs\balconies-and-balcony-life.md`. Everything was traced in code and nothing was run in the game.

**Serious**
- Doors have no `fit` method. The spec now binds one door at a time and draws its own closed doors between visits (`exterior-door-family/index.ts`).
- Balconies have no walkable floor today; Milestone 2 now adds one (`src/physics.ts`).
- Glass and picket guards would hide residents from sight checks; added a `clear` mark (`perception/scene.ts`).
- The harness pins the clock, which would freeze timed visits; added a pinned-clock rule and test controls (`game-clock/live.ts`, `capture-harness/browser.mjs`).
- One setup failure stops every feature and the map; loading now happens outside setup (`feature-modules/index.ts`).
- Building models and the skyline are never rebuilt; added rebuild calls (`src/buildings.ts`, `src/city-skyline.ts`).
- Heights tower is 43325843; the draft used its garage deck (`src/west-heights-plan.ts`).
- The random draw omitted the hash finishing step its counts depend on (shown by my count script).

**Medium**
- Luther and Heights guard rise is 0.1085, not 0.026 (`west-luther-facade.ts`, `west-heights-tower.ts`).
- Balcony residents cannot be talked to, and no "player is looking" event exists (`src/crowd.ts`).
- Doors ignore this item's residents, so it must hold them open (`exterior-door-family/index.ts`).
- Mid-check weather changes need `replacePins` (`environment-state/service.ts`).
- Triangle totals now depend on detail levels passing their proof; the 450,000 limit is labelled chosen (`level-of-detail/index.ts`).
- Covered points get no snow; the outer strip is now published as open (`surface-weather-layer/service.ts`).
- Guard panes use the `laminated` profile (`damage-model/parts.ts`).
- Added a rule for visits past midnight.
- Rewrote checks 9–12, 18, 20–22 and 26–28 so they can be set up.

**Low**
- Corrected the caller list (`city-lester-front.ts`, `city-facades.ts`).
- The Heights blocked-view test covers the lobby loft, not the loggias (`tests/west-heights.test.mjs`).
- Linked the existing `mid-rise-apartments.md` spec.
- Named `aperture` and `civilDusk` (`src/aperture.ts`, `sun-moon-ephemeris/events.ts`).

**NEEDS A RUNNING GAME**
- Whether reduced detail levels pass the 1/255 pixel limit.
- Frame time, triangles and draw calls in the performance view.
- Cost of 12 bound doors, and of rebuilding a building and the skyline.
- Whether trees or parked cars block the camera views.
- How the door swap and look-back look, and how far murmurs carry.
- Whether window colours stay unchanged at Luther and Heights.
- Whether snow looks right on the outer strip.
