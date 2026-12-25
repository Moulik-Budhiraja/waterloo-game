The checker passes ("Spec ready: 3 milestones") at **9,918 words**. Everything was traced in code; nothing was run.

**Serious**
- The Grove chase camera sat inside a conifer's crown. I moved the pose to (−1224.36, 446.44) (`public/assets/campus.json`).
- Check 5 set a failure before loading, but `walk` exists only after startup. It now stores the choice and reloads (`src/main.ts`).
- Stopping this item alone, and letting it fail alone in setup, were impossible: one setup error stops every feature and the map (`src/things/feature-modules/index.ts`).
- The hum's loading route refuses a 20 s loop, and unreviewed recordings stay silent (`src/things/sound-asset-pipeline/index.ts`).
- No indoor rule lowers the hum today. I added the park bed's factors and a gain of 0.0299 (`src/sound.ts`).
- Hum weather must be read at the tree, because covered points report no rain (`src/things/environment-state/service.ts`).

**Medium**
- Setup now uses real capture fields, one state per case (capture-harness code).
- Fruit release is `seeds[0]`, not `release`. The 24 October row is now 0.25, 0.7125 and 24,142 cymes (`src/things/seasonal-phenology/`).
- The overhead pitch exceeded the harness limit; it is now 1.5707.
- Two bound trees have stems wider than their old colliders (Waterloo inventory, `campus.json`).
- Check 8 now tests cue gain and offline loudness, because no tool records the ambience bus. Its second scent point is in Laurel Creek, so it is now only a query.
- Checks now name the unbuilt framework and inventory milestones they need (`design/specs/tree-framework.md`).

**Low**
- Triangle totals are 8,160 and 1,982, counting the partial spray (`tree-framework.md`).
- I clarified emergence times, Redmond's height limit, the cropped Crescent view, the gap between milestones 1 and 2, and unmeasured budgets.

**Not re-checked:** Kitchener counts, the 44 sprouting basswoods, and the 23 and 306 neighbour figures.

**NEEDS A RUNNING GAME**
- Whether walls, finished ground or the camera arm block any pose, especially Lester, the new Grove and Crescent.
- Species appearance, and whether reduced and full detail match.
- Real frame cost, draw calls and memory.
- How the hum sounds against the park bed, speech and footsteps.
- The blossom handover, once spring-bloom-sequence is built.

Spec: `design\specs\tree-linden-and-basswood.md`
