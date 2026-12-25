The checker passes: "Spec ready: 4 milestones". The spec is now 8,685 words. All four milestones and 19 checks remain. I edited only `design\specs\waterline-camera.md`. Everything was traced in code; nothing was run.

**Serious**
- **Missing services:** the fallbacks for absent services could never run, because `ctx.get` throws and stops every feature. The spec now has a start condition and a `body` hook for diving (`src/things/feature-modules/index.ts`).
- **Camera access:** features cannot reach the camera or lens, and an ordinary feature update runs after the camera. The spec now uses hooks (`src/main.ts`).
- **Dive sound:** it would have stayed dry, because the mixer puts the ear at `player.y + 1.6` (`src/things/audio-mix-and-priorities/thing.ts`).
- **Silver Lake's stone edge:** a 0.10 m camera step at 4 m was missed (`src/camera.ts`).
- **Murk:** feeding it in as `input.texture` would turn off all contact shading (`src/things/exposure-and-tonemapping/gpu.ts`).
- **Checks at places that do not exist yet:** each now names the milestone it waits for (`src/physics.ts`, sibling specs).

**Medium**
- The player's lens is 55° outside and 68° indoors, not 56° (`src/camera.ts`).
- Pool walls are invisible to the camera sweep, so an underwater wall rule was added (`design/specs/surface-swimming.md`).
- The PAC start point was too near the wall; it moved 5 m (`src/aquatics.ts`).
- The ear is under for 0.25 s in a jump-dive, not 0.47 s (`src/physics.ts`).
- No indoor reflection probe or room-lamp state was found. A room picture was added, so memory is now 11.6 MB (`src/motors.ts`).
- A taken sound insert throws, and releasing one cuts abruptly (`src/things/audio-system/index.ts`, `graph.ts`).
- Checks 3, 8, 10, 11, 14, 15, 18 and 19 were rewritten with workable steps, controls or limits. Timing now avoids the harness's replaced clock (`src/things/capture-harness/browser.mjs`).

**Low**
- The near-plane crossing time, upper pitch limit and head-in-view angle were corrected (`src/camera.ts`).
- Clair Lake is too shallow to dive (`design/specs/water-bodies-system.md`).
- Unknown water names and failing listeners now have defined results.

**NEEDS A RUNNING GAME**
- Whether the 0.60 m height, 2 m/s crossing and 0.35 s blend feel right.
- Whether the swimmer's head shows when looking up.
- The look of the waterline, murk colours, caustics, specks and the surface from below.
- Whether filter tones and blends sound right, without clicks.
- GPU, CPU and memory costs, starting with a baseline.
- The true PAC depth also needs confirming, but from a real-world source.
