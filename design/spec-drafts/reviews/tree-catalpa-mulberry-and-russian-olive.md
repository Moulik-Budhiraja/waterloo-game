**Checker:** passed ("Spec ready: 6 milestones"). **Words:** 9,957. Everything was traced in code and data only; none of the acceptance checks has been run.

**Serious**
- Growth tables lacked the knot required at 90 cm (`design/specs/tree-framework.md`).
- `plant` needs the owner-prefixed key; a bare key throws (`seasonal-phenology/profiles.ts`).
- The shared White Shield record can still seed, and trees that cannot seed return `[0]`, which looks like a full crop (`municipal.ts`, `curves.ts`).
- Mapped trees blocked three wide cameras, so I moved them (`campus.json`).
- `groundChanged` passes part IDs, not tiles, and tile arrival sends no notice (`ground-surfaces/index.ts`, `refresh.ts`).
- Harness `record` cannot call functions mid-case. Milestone 1 now adds a driver (`capture-harness/run.mjs`, `schema.mjs`).
- A restart clears pins and fixtures. I rewrote the failure and interrupted-start steps in checks 3, 9 and 12 (`feature-modules/index.ts`).

**Medium**
- Check 8 ruled out stain at 98 cm, but that crown reaches ten asphalt squares (`cover.bin`).
- Snow depth comes only from `sample(hit)`, which can return null (`surface-weather-layer/service.ts`).
- The harness replaces `setTimeout`, so load limits need `__take.advance` (`capture-harness/browser.mjs`).
- The bloom spec has no size limit, so saplings would flower at handover (`spring-bloom-sequence.md`).

**Low**
- Flight distance is 1,161.3 m and its uncapped height 555.8 m; the 545 m cap still applies (`src/aerial.ts`).
- Check 6 now states the −4 day shift and pod fall from 6 March (`seasonal-phenology`).
- Surface codes 2 and 5 were misdescribed (`ground-surfaces`).
- Inherited record names and sources would be false, so each record needs its own (`profiles.ts`).

I also shortened prose and merged table columns to meet the word limit. No check, edge case, milestone or hook was dropped.

**Not rechecked:** the city tree counts were not queried again. Surface codes come from the base cover map because the loaded ground tiles were unavailable here.

**NEEDS A RUNNING GAME**

All of these also need tree-framework, city-tree-inventory and this item built first.
- Whether the player and wide views are clear; row 10695's crown may cover the upper Bauer player view.
- Whether stained squares and fruit positions match the loaded ground tiles.
- How the stain, leaves, bark and silhouettes look.
- Whether reduced detail matches full detail, including in flight.
- Frame times, memory and draw counts.
- Load failure and interrupted restart behaviour.
