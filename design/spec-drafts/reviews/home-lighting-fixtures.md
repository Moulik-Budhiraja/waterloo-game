The checker passed: "Spec ready: 6 milestones". The spec is 9,995 words by its count, with all 16 checks kept. Everything was traced in code; nothing was run in the game.

Spec: `design\specs\home-lighting-fixtures.md`. Proof paths are under `src\`; `nlr` is `things\night-light-rendering`.

**Serious**
- Dark or loaded rooms must send disabled window records, or the 80 cd guess stays lit (`nlr\live.ts`).
- The building seed decides which panes glow and their colour. This is now a milestone 4 change (`city-windows.ts`, `graphics.ts`).
- Rooms without a baked atlas still glow at night, and this item cannot switch that off yet (`lighting.ts`, `nlr\live.ts`).
- Tinted, open, broken and curtained glass did not exist, and QA walls would not have blocked light (`nlr\occlusion.ts`).
- Every light change re-uploads all static lights. Changes are now batched, with timing required first and a moving-light hook added (`nlr\renderer.ts`).
- No resident can enter a generated home or press a switch. Milestone 4 now supplies a QA body (`home-life.ts`, `things\interaction-arbitration`).
- Residents read generated rooms as light 0 (`things\perception`).
- A `setup` error stops the whole game (`things\feature-modules\index.ts`).
- The test clock used UTC (`..\tools\things\capture-harness\run.mjs`).
- A lamp post blocked view O and the 4 m probe (`..\public\assets\campus.json`).

**Medium**
- Off fixtures must keep disabled records (`nlr\material.ts`).
- Light revisions need no saving (`nlr\index.ts`).
- Saves need `version` and `accepts` (`things\feature-modules\index.ts`).
- Named sound events and click recordings do not exist (`things\audio-system`, `things\sound-asset-pipeline`).
- Bulb replacement needs the full repair sequence (`things\damage-model`).
- Detail levels switch on projected pixels, not distance (`things\level-of-detail`).
- The shell kit has no window type (`things\interior-shell-kit\plan.ts`).
- Kitchen, bathroom and dining placeholders have no code (`things`).

**Low**
- The lamp gives 0 lux at 5 m, not 0.84 (`nlr\photometry.ts`).
- `halo` defaults to true (`nlr\photometry.ts`).
- Fabric uses the `upholstery` profile (`things\damage-model`).
- One provider returns all switch offers (`things\interaction-arbitration`).
- Time and draw limits are labelled chosen or untimed.

**NEEDS A RUNNING GAME**
- Time for one light patch, and for 41 in one step
- Frame-time and 8 ms limits
- Views P, S, W and O, including the live camera near Q's east wall
- City objects crossing Q or its support
- Lawn brightness steps during the fade
- Look of unlit glass by day and night
- Pixel match between detail levels
