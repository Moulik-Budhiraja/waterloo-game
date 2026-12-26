**Checker:** passed ("Spec ready: 4 milestones"). **Word count:** 9,997, up from 9,987. All 16 checks and 4 milestones remain. I only traced code and ran modules in Node.

**Serious**
- The bay floor and walls never touch the player, whose ground is 0.16 m lower: `interior-shell-kit/qa.ts`.
- `Changes.finish` refuses new wall colours. Only a new plan can recolour: `interior-shell-kit/changes.ts`.
- Wall wetness reads 0 under eaves and dries within 150 s elsewhere. The job now keeps its own damp clock: `surface-weather-layer/film.ts`, `environment-state/geometry.ts`.
- Gossip accepts only fixed acts, so poor work goes to the owner's memory: `reputation-and-gossip/news.ts`.
- Only 1 of 1,602 homes has a household, so each job house now gets an owner: `population.json`.
- Crew and owner cannot be talked to. The job offers its own E: `src/life.ts`.
- Without a `policy`, a held click never gets a release: `interaction-arbitration/index.ts`.
- There is no climbing state or body lean, so milestones must add them: `player-controller/controller.ts`, `character-animation/hands.ts`.

**Medium**
- "Notices within 15 m" could not work. The range is 20 m in sun and 10 m in shade: `perception/senses.ts`.
- The soffit hides the top 0.11 m of house 10's section, so areas, strips and film numbers changed: `src/city-roofs.ts`.
- My rebuilt paint script moved the film averages from 145/113/110/82 to 148/116/113/86 µm.
- 11 walls, not 13, suit a ladder: Node run of the layouts.
- A 20-minute absence brings in relief, so the check uses 10: `work-shifts-and-pay.md`.
- Saved film levels cannot decide thin areas or hold −5 µm, so averages are saved too.
- The harness cannot time frames or set temperature, and the clock never runs back: `capture-harness/browser.mjs`, `game-clock/index.ts`.
- A throwing update also removes dependent features: `feature-modules/index.ts`.

**Low**
- The bay panel is 2.140 m wide, not 2.143: `interior-shell-kit/plan.ts`.
- `Walker.pace` blocks jumping: `src/physics.ts`.
- Five tools that read `homeEntries` were missing.
- The missed stripe spans about 2 pixels at 640 × 360, so that capture is now 1,280 × 720.

**NEEDS A RUNNING GAME**
- What the street, recording and W cameras see.
- How the work view, lean and ladder reach look and feel.
- Whether the player stands properly on the added bay floor.
- Whether the pale stripe shows from the sidewalk.
- Film time, draw calls, memory, and save time with 40 sections.
- Whether detail changes show at 12 m and 60 m.
- Feel timings from game footage.
