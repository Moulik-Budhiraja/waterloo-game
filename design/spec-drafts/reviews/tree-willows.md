**Checker:** passed ("Spec ready: 5 milestones"). **Word count:** 9,470. I traced everything in code and data; nothing was run in the game. I did not recheck the city inventory counts, web sources or the 3-200 cm lean-margin claim.

**Serious**
- Check 1 could not show the lake reflection. It fades in only over drawn frames, and the boardwalk hides most of it at the old camera angle. Shore cases now record at least 120 ticks, and the wide camera pitches down 0.12 (`src/park-water.ts`, `src/park-lake-plan.ts`).
- Check 8 used a test page that does not exist. Milestone 3 now delivers `walk.willowQA.pond` (`design/specs/tree-framework.md`).
- Checks 3 and 8 needed milestone 4 work. Those parts moved to checks 9 and 12.
- "No player input" contradicted checks 3 and 6. Those cases now hold W (`tools/things/capture-harness/schema.mjs`).
- Small willows would still have shown catkins: `juvenile` stops only seeds (`src/things/seasonal-phenology/curves.ts`).

**Medium**
- The Old Willow camera sat 0.7 m from a 3 m butterfly sculpture. The pose moved, and is now 2.6 m away (`src/park-play.ts`).
- Check 9 said shelter could lower a pinned wind; it cannot. I added a separate gust case (`src/things/wind-field/field.ts`).
- `subscribe` needs an owner name, and its errors are swallowed (`src/things/seasonal-phenology/index.ts`).
- `installed(id)` is private to its file. The `requires` list is now stated (`src/things/seasonal-phenology/thing.ts`).
- A startup failure stops every feature and the map (`src/things/feature-modules/index.ts`).
- Performance limits are paper figures. The builder must measure a baseline first.

**Low**
- Boardwalk edge is 8.22 m from the root, not 8.25 (`src/park-lake-plan.ts`).
- `clockQA.pin` takes a time and a sky (`src/things/game-clock/live.ts`).
- "Health unchanged" now names `city.state.health` (`src/city-state.ts`).
- Finish colours are linear RGB (`src/things/material-library/index.ts`).
- Built-in willow keys are named (`municipal.ts` and `catalogue.ts` in `src/things/seasonal-phenology/`).
- Staged trees vanish on reload.

The checked map rows, ground heights, spring and autumn counts, triangle totals and texture size held up. Residents, gossip and saves are not involved.

**NEEDS A RUNNING GAME**
- Framing at all four places, including the butterfly wings at Old Willow and the playground at Young Willow.
- That each player position is free to stand on, and the exact contact times.
- How much of the reflection shows past the boardwalk and its railing.
- Whether viewers recognise a weeping willow, and whether the swing looks natural.
- Baseline and willow frame time, memory and draws.
