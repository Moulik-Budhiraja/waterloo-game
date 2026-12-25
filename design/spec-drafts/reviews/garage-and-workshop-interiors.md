`design\specs\garage-and-workshop-interiors.md` passes the checker with 7 milestones. It has 9,996 words and all 18 checks. Everything was traced in code; nothing was run in the game.

**Serious**
- A new player already carries 5,900 g, so wheels and trunks are refused. They now roll or drag (`inventory-and-ownership/providers.ts`, `src/cycles.ts`).
- Household h0001 has a bench, a pegboard and hung tires, not a stack (`population.json` draws).
- The attic roof blocks walking east off the deck, and the 310 mm drop exceeded the 200 mm step limit. I added box steps, a wider raised deck and a northward route (`player-controller/sweep.ts`, `step.ts`).
- The 299 mm drop check would have broken the ceiling. The 3.0 m/s limit is now horizontal only (`jump-and-landing/arc.ts`).
- Speed caps and attic soffits had no usable hook. Both are now milestone work (`player-controller/requests.ts`, `src/interiors.ts`).
- Reloading inside a capture case aborts it; the driver now opens a new page (`capture-harness/run.mjs`).

**Medium**
- Perception is built, but was listed as missing (`perception/senses.ts`).
- Nobody reacts to household theft, and no resident visits garages (`perception/actions.ts`).
- A second E press is refused during timed actions (`interaction-arbitration/index.ts`).
- Taking an object is one issue-and-take request; rolling records no theft (`inventory-and-ownership/city.ts`, `providers.ts`).
- Setup errors stop the whole game (`feature-modules/index.ts`).
- Player views were blocked or too far away; two were added and one moved (`src/camera.ts`).
- The budget tool has no garage or attic cases (`performance-budget/cases.mjs`).

**Low**
- The harness has no temperature field (`capture-harness/schema.mjs`).
- Small-model limits do not cover the long carton or suitcase (`asset-pipeline/index.ts`).
- Three existing garage drawers were omitted (`west-heights-drive.ts`, `west-villa-plan.ts`, `eng-foyer.ts`).
- Manual doors stop, while powered ones reverse (`exterior-door-family/operator.ts`).
- Nearest-object distances and body width (`campus.json`, `player-controller/cast.ts`).

**NEEDS A RUNNING GAME**
- Framing of views P, D, B, W, A and AW, including camera shortening near walls.
- Terrain and grass hidden cleanly under the stages.
- Hand reach to drawers, the chest's top rail and hung wheels.
- Rolling distances, the feel of the speed caps, and the 750 mm roof stop.
- The stack tipping between 255 N and 275 N.
- Pixel differences between detail levels.
- Frame time, draw calls and memory on Ralph.
