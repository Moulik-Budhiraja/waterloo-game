The checker passed ("Spec ready: 4 milestones"). The spec is now 8,346 words. I traced everything in code; nothing was run in the game.

**Serious**
- `vegetation-placement-rules` was required but isn't built, which would stop every feature and the map. Milestone 4 now waits for it: `feature-modules/index.ts`
- A failed model load inside awaited setup would also stop the game: `main.ts`
- Bare `bed-…` keys throw: `seasonal-phenology/profiles.ts`
- Growth values reset to 0 on 1 January, erasing lavender, dry grass and mats: `seasonal-phenology/index.ts`
- Old flower groups cover whole gardens and reset their visibility every frame: `park-planting.ts`
- Snow is only colour, so it cannot cover stalks: `surface-weather-layer/shader.ts`
- Features cannot reach the site, dogs or wheels. Hooks are now specified: `main.ts`, `resident-model/bodies.ts`

**Medium**
- The adapter needs village coordinates; world rings give different clump counts: `west-luther-plan.ts`, `west-luther-sun.ts`
- Small planters get 0 or 1 clumps, so they keep their old plants: `west-luther-garden.ts`, `west-villa-court.ts`
- Merged beds can already be removed, but the whole cell must be rebuilt at once: `site.ts`
- Three shapes per kind and separate shadow meshes raise the budget from 46 to 100 draws and from 591,600 to 679,200 triangles: `wind-field/foliage.ts`
- Capture setup, fixture order and the Wide camera were wrong: `capture-harness/thing.ts`, `schema.mjs`
- The cut, contact, override and blocked-file checks could not be set up as written: `game-clock/live.ts`, `crowd.ts`, `browser.mjs`
- Slots come from a query handle that must be released: `vegetation-placement-rules.md`

**Low**
- Old-flower visibility rules were incomplete: `park-planting.ts`
- Garden clump maxima are now 477, 863 and 3,390, measured from bounding-box centres: `campus.json`
- Near's farthest clump is 11.03 m, and its camera sees only middle detail: `west-luther-plan.ts`, `camera.ts`
- `tools/west-luther.mjs` was missing from the bed readers.

**NEEDS A RUNNING GAME**
- Ground heights and clear views at Near and Wide.
- Frame time, memory and the cost of 100 draws, on computer and phone.
- Cost of rebuilding a site cell, and whether neighbouring props blink.
- Whether the weather layer's snow whitening looks right on the new models.
- Whether all nine kinds are recognisable and detail changes are invisible.
- Whether walking speed stays unchanged through a bed.
