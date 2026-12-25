The checker passed ("Spec ready: 3 milestones"). `design\specs\moon-and-moonlight.md` is now 8,362 words. Everything was traced in code; no check was run in the game.

**Serious**
- Overcast could still show up to 32% of the moon. The cloud rule now matches the sun disc's (`src/horizon.ts`).
- A leftover horizon fade would have dimmed a low moon twice (`src/horizon.ts`).
- The moon reader gets no visibility value and also runs for flight and distant queries. It must be a pure calculation, publishing through a separately named subscription (`src/things/time-of-day-lighting/binding.ts`).
- Returning beam plus snow bounce is `invalid` today, so the reader and the lighting change must ship together (`src/things/time-of-day-lighting/index.ts`).
- Disc values must be set for each view, and the shared uniforms must exist from the start (`src/things/sky-and-atmosphere/renderer.ts`, `src/park-water.ts`).
- A failed texture load could have stopped the whole map (`src/things/feature-modules/index.ts`).
- The flight check could not pass, because reduced motion skips the flight (`src/main.ts`).

**Medium**
- The game has no UASTC loader. The texture is now 65,536 raw grey bytes, 0.083 MB on every device (`src/things/material-library/resources.ts`).
- The draft missed that snow already raises ground light at night (`src/things/time-of-day-lighting/index.ts`).
- Stopping would have frozen the water glint. A negative default now restores the old formula (`src/park-water.ts`).
- Rebinding after graphics context loss would throw (`src/things/time-of-day-lighting/binding.ts`).
- The list of graders to update was wrong (`tools/things/time-of-day-lighting/reference.mjs`, `grade.mjs`).
- Test setup now uses `when`, `seed`, and a capture token and test adapter that milestone 1 delivers. The 5° lens is not a harness camera (`tools/things/capture-harness/schema.mjs`).

**Low**
- Disc averages now include shading: rising is (0.085, 0.051, 0.0133) (`src/things/sun-moon-ephemeris/orbits.ts`).
- The player lens is 55°, so the disc is 5.1 pixels wide (`src/camera.ts`).
- Field F distances are corrected, and the lake check has a position (`public/assets/campus.json`).

**NEEDS A RUNNING GAME**
- The look of the chosen brightness, glow, earthshine and snow values
- Ground height and slope at Field F
- A room whose window has a clear view of the moon; the spec gives a search method
- Whether the lake camera's view is clear, and how the glint looks
- The snow lit-to-shaded ratio with contact shading and haze
- Frame time, reader time and run-to-run noise, none measured
- Agreement between the three sky materials, and texture recovery after context loss
