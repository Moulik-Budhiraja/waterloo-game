The spec checker passes ("Spec ready: 4 milestones") at 7,526 words. Only `design\specs\tree-small-maples.md` changed. Nothing was run in the game.

Source paths below are under the project folder.

**Serious**
- Keys reappeared on 1 January because the seed counter resets. New rule and New Year check: `src\things\seasonal-phenology\curves.ts`.
- The Fence player stood in the rail netting, and the volunteer was too close to the fence. Both moved: `src\rail-bed.ts`, `public\assets\campus.json`.
- Rail volunteers would have grown inside the netting, and fence `w` is height, not width: `src\rail-bed.ts`, `src\site.ts`.
- Volunteers cannot be retired during play. This is now an offline build step: `src\things\placement-data`.
- Fixtures needed this item's own capture adapter: `src\things\capture-harness\thing.ts`.
- A missing required feature or escaped setup error stops the whole game. Optional items are now guarded: `src\things\feature-modules\index.ts`.

**Medium**
- Autumn and spring values and counts were wrong: `src\things\seasonal-phenology\curves.ts`.
- The collision walk was too short, and players slide rather than stop: `src\physics.ts`.
- Built-in records with the same keys were missed, and local ones need unique names: `src\things\seasonal-phenology\municipal.ts`.
- `juvenile` stops seeds only, so this item hides young trees' flowers: `src\things\seasonal-phenology\curves.ts`.
- Checks relied on unbuilt framework and private-tree services. They now state what must exist or use fixtures: `design\specs\tree-framework.md`, `design\specs\private-and-woodlot-trees.md`.
- The draw limit is 36 per detail level, 108 in all: recalculated from the draft's own forms and surfaces.

**Low**
- There is no feature list to edit: `tools\things\feature-modules\catalog.mjs`.
- `npm test` skips this item's tests: `package.json`.
- Fences are railings, not chain-link: `src\site.ts`.
- Branch angles, spray and snow-patch counts differed: `design\specs\winter-trees.md`.
- Added the missing first-stem bearing and a rule for sockets shared by flowers and old keys (gaps in the draft).

**NEEDS A RUNNING GAME**
- Whether species and stem forms are recognisable in the player and wide views.
- Whether the Fence tree shows clearly through the railing and past overhead wires.
- Whether pale winter keys are visible at Lawn.
- How the player slides round a clump.
- Frame times, actual draw counts and full-versus-reduced picture differences.

City diameters, medians, statuses and the 22 walkable rows also remain unconfirmed. They need the city data, which is not stored here, not the game.
