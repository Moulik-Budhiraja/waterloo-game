The checker passed ("Spec ready: 6 milestones"). The spec is 9,998 words, down from 11,062. Everything was traced in code only; nothing was run. No check, edge case, milestone or hook was dropped.

**Serious**
- The school could never read as open: its zone kind is `conditional`. The register also lacked several parts and dated exceptions (`landmark-register/city.mjs`).
- The capture harness rejects every pose here, so the checks need their own page (`capture-harness/schema.mjs`, `browser.mjs`).
- Rooms would count as outdoors, and rain would fall through ceilings (`src/interiors.ts`, `src/main.ts`, `src/shelter.ts`).
- A slow or failing `stage` holds up or fails the whole area move (`world-streaming/index.ts`).
- Nobody can appear or be spoken to at the school today (`src/crowd.ts`).
- The walk-limit switch missed several callers (`player-controller/sweep.ts`, `physics.ts`, `travel.ts`, `hud.ts`).
- Setup errors stop the whole game; the fallbacks now cover files only (`src/main.ts`).

**Medium**
- Door size, spacing, grants, timing and paint did not match the stock; the buzzer and pixel targets moved (`exterior-door-family/fit.ts`, `mechanism.ts`, `graphics.ts`).
- The check 6 start and reload point stood on the middle railing (spec geometry).
- No room joined the Assembly Area to the cafe, so I added a passage (spec geometry).
- The phone shell exceeded its limit; the phone total is now 34,960 triangles (`asset-pipeline/index.ts`).
- Chime, closure and reload checks misused the clock; they now use `skip` and 1/60 s steps (`game-clock/`).
- Performance checks count only scoped processor time (`performance-budget/pairs.mjs`).
- Fixed lists need new rows (`voice-pipeline/consumers.ts`, `food-and-drink-items/coverage.ts`, `localized-text-system/messages.ts`).

**Low**
- There is no music caption category (`subtitles-and-captions/index.ts`).
- Panes and panels need the known damage kinds (`damage-model/parts.ts`).
- Solid food restores 10 health (`damage-model/body.ts`).
- Night lights need gate `owner` (`night-light-rendering/`).
- `prepare` repeats and does not promise readiness by 60 m (`level-of-detail/index.ts`).
- Budgets are now labelled chosen and unmeasured.

Short names are under `src/things/` or `tools/things/`. The edited file is `design\specs\rockway-mennonite-collegiate.md`.

**NEEDS A RUNNING GAME**
- Computed pixel positions and clear views at all 14 poses
- Likeness to the 2009 photo, including bank and eave height
- Empty-bench and school frame time and memory, on both settings
- Stair, railing, door and folding-wall contact
- Sound levels through doors
- Indoor light and dry floors once the new hooks exist
- Whether detail changes are invisible
