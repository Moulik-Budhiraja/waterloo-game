The checker passed ("Spec ready: 3 milestones"). `design\specs\tree-sugar-maple.md` is 9,971 words by `wc -w`, and all 13 checks are kept. Corrections were traced in code, not seen in the game.

**Serious**
- Tree-framework, city-tree-inventory, private-and-woodlot-trees and fall-colour were described as working. They are specs only (`src/things/`). The spec now says so and names what must ship first.
- Four check dates used 13:00, but calendar dates fall at noon, so counts failed. They now use 12:00 (`seasonal-phenology/calendar.ts`).
- Falling keys read `release`, an intensity. They now use `seeds[0]` (`seasonal-phenology/curves.ts`).
- Passing a tree ID to `identify` returns the generic record; black maple's flower and key dates also differ (`seasonal-phenology/identify.ts`).
- An error or slow load in `setup` stops or stalls the whole game. Failure handling is rewritten (`feature-modules/index.ts`).
- Fall-colour claims the same colours. The spec now states which item decides (`design/specs/fall-colour.md`).

**Medium**
- The inventory's estimated heights would have bypassed the height curve; an `infer` hook is added (`city-tree-inventory.md`).
- The test setup now uses `when`, fixtures, one case per date and a capture adapter (`capture-harness/thing.ts`).
- Ready and failed "events" had no event bus. They are now a promise and a listener (`feature-modules/index.ts`).
- No woodlot interior class exists; an optional `growth` field replaces it (`private-and-woodlot-trees.md`).
- The flight check needs reduced motion off and native timers (`src/main.ts`, the framework's `baseline.mjs`).
- Timing needs the original `performance.now` (`tree-framework.md`).

**Low**
- There is no leaf rustle sound today (`src/sound.ts`).
- The Grove is 49 m west of the schoolhouse, not beside it, and a tree stands between player and subjects (`public/assets/campus.json`).
- The 4.8 percent autumn draw covers broadleaf trees only (`src/trees.ts`).
- The `vegetation` recipe's own roughness is 0.68 (`material-library/catalog.ts`).

City inventory totals, family and form counts, and canopy height medians were not recounted; that needs the city downloads.

**NEEDS A RUNNING GAME**
- Whether the Grove subjects are visible in the chase, Wide and Stem views.
- Whether Park Ring has a clear view of the trunk.
- Whether `walk.travel` accepts the Grove landing point.
- Grove baseline frame time, draw calls and triangles.
- How the chosen colours, bark, leaf density and crown shapes look.
- Whether lower detail levels match full detail within one colour code.
