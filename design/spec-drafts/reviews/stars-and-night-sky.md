The checker passes ("Spec ready: 5 milestones"). `design\specs\stars-and-night-sky.md` is 9,994 words, with all 18 checks kept. Everything was traced in code; nothing was run.

Proof files are under `src\` unless noted.

**Serious**
- Optional service lookup and separate failure or restart do not exist. One failing setup stops every feature (`things\feature-modules\index.ts`).
- `performance-budget` returns no service, so it left `requires` (`things\performance-budget\thing.ts`).
- Feature updates stop during snaps, pauses and travel, so the sky now updates on the draw path through a new `companion` hook (`main.ts`, `things\sky-and-atmosphere\thing.ts`).
- The air column would have dimmed stars twice (`things\sky-and-atmosphere\surface.ts`, line 187).
- The capture harness cannot run these checks, so milestone 1 supplies its own script (`things\capture-harness\run.mjs`).
- The camera's pitch is not its view tilt. The top edge is 58.6°, not 49.8°, so player-view pixels were recomputed (`camera.ts`).

**Medium**
- The Library hides Venus in the player view, so check 5 now expects that (`public\assets\campus.json`).
- Cube reflections hold 8 bits, so check 15 uses float targets (`motors.ts`).
- Building windows reflect no stars; Silver Lake does (`buildings.ts`, `graphics.ts`, `park-water.ts`).
- The flight has its own scene and is skipped under reduced motion (`things\sky-and-atmosphere\flight.ts`, `aerial.ts`, `main.ts`).
- Lamp glare indoors needs `environment-state`, because the night-light service knows only registered lamps (`things\night-light-rendering\index.ts`).
- Milky Way uniforms must exist when the sky starts (`things\sky-and-atmosphere\renderer.ts`).

**Low**
- Extinction values corrected (`things\sky-and-atmosphere\optics.ts`).
- Walkable area corrected (`geo.ts`).
- The fixed test camera must set its own field (`things\sky-and-atmosphere\qa.ts`).
- Time limits are marked chosen, not measured.

**NEEDS A RUNNING GAME**
- Actual player-view pixels, and what covers them, on sloping ground.
- How faint stars, twinkle and the Milky Way look after exposure.
- Whether the 0.3 ms and 0.5 ms limits hold, and a night baseline.
- Whether star reflections flash on a parked car.
- How often the reflection cube really refreshes.
- Whether the star material's colour output matches the dome's (three.js source is not installed here).
