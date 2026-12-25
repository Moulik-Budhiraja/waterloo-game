The checker passes ("Spec ready: 7 milestones"). The spec has 9,994 words and keeps all 25 checks. Everything was traced in code; nothing was run.

**Serious**
- Glass blocked all sight, and broken panes still blocked it: `perception/scene.ts`
- Residents in a generated office get no indoor light, so notice only motion within 4 m: `scene.ts`, `senses.ts`
- `door-handling` and the shell kit cannot run these doors; this item now delivers them: their source
- Food rejects unlisted owners, and stolen snacks cannot be eaten: `food-and-drink-items/coverage.ts`
- Clock checks could not pass, because `walk.step` does not move a pinned clock: `game-clock/live.ts`
- Panes need solver bodies, nothing sends a shove, and no break sound reaches residents: `connections.ts`, damage model
- Startup errors stop every feature: feature host

**Medium**
- Staged residents are outside `crowd.selected`; gossip carries only the station shove: `perception/population.ts`
- The hand is cut only by the breaking punch: damage model
- Broken parts would have been saved twice, and repair is only a call: damage model
- `pingPong` activities cannot be removed: `actions.ts`
- Harness poses, re-staging after reload, and check 14's door and window were wrong: `capture-harness`, plan arithmetic
- Reception, boardroom and partner furniture did not match the looks: `office-furniture.md`
- The assistants' desk row exceeded its limit: plan arithmetic
- The shared-change list was incomplete: `physics.ts`, `senses.ts`

**Low**
- Lights are now `rectangle` fixtures: `night-light-rendering/index.ts`
- Lobby depth is capped at a third of the building: `suburban-office-buildings.md`
- 338 residents have `office` duty, all `offsite`: `population.json`
- Computers have no idle timer: `home-electronics.md`
- Budgets are now labelled chosen and untimed
- I shortened references and descriptions to fit the word limit

**NEEDS A RUNNING GAME**
- Cost of one light patch, and all frame-time, draw-call and texture limits
- Whether the glass strip, film and people behind glass read clearly
- Player contact with glass, swinging doors and the booth's tight interior
- Whether the punch sweep reliably hits a thin pane from check 18's pose
- Chase camera views in the booth, corridor and at the desks
- Ping-pong play inside the 6.00 × 3.60 area
- How the booth and glass sound to the player
- Visible steps between detail levels, and a person's approval of the look
