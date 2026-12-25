The checker passes ("Spec ready: 5 milestones"). The spec is 9,983 words. I traced code and ran the weather modules outside the game; no acceptance check was run. All paths are under the project folder.

**Serious**
- **Fixtures:** the July storm and broken-cloud draws gave the wrong weather. All were rewritten, and SEP was added (`src/things/weather-system/plan.ts`).
- **Check setup:** pinning a named sky hides natural weather, and `prepare` runs too early to build the sky (`src/things/game-clock/live.ts`, `src/things/capture-harness/thing.ts`).
- **Checks 1, 2 and 6:** unfinished storm or upper cloud would have kept the legacy sky on screen (`src/things/weather-system/sample.ts`).
- **Drawing order:** rain and snow share the solid scene's render, so the hook moves into `scenePass` (`src/lens.ts`).
- **Sky hook:** `replaceClouds` is only 0 or 1, and reflections would have lacked clouds (`src/things/sky-and-atmosphere/renderer.ts`, `src/horizon.ts`).
- **Flight:** holds draw no frames, so closing the banks needs a new loop (`src/aerial.ts`). With exposure active, nothing can be drawn after the views mix (`src/things/exposure-and-tonemapping/binding.ts`).
- **Startup:** a `setup` error, or requiring the unbuilt `cloud-shadows`, stops the whole game (`src/things/feature-modules/index.ts`).

**Medium**
- Background cloud and humidity are not published; manual skies still return hidden natural weather (`src/things/weather-system/sample.ts`, `index.ts`).
- Pulls are eased, so layer entry is 31, 204, 225 and 244 ms (`src/aerial.ts`).
- Drawing sizes were wrong. Memory at 1280 × 720 is now 12,593,798 bytes (`src/main.ts`, `design/specs/performance-budget.md`).
- Check 17 asked for fog at 13:00, but it ends by 09:00 (`src/things/weather-system/sample.ts`).
- Small forward clock pins now count as ordinary steps (`src/things/wind-field/thing.ts`).

**Low**
- Seasonal shares recounted (`src/things/weather-system/plan.ts`).
- Direct light dims by cloud squared (`src/things/time-of-day-lighting/index.ts`).
- Cleanup runs in reverse order (`src/things/feature-modules/index.ts`).
- `walk.travel` needs an index (`src/main.ts`).
- References and descriptive text were shortened to fit the limit.

**NEEDS A RUNNING GAME**
- Time cost of the clouds, second scene render and extra depth resolve on both budget devices.
- Whether the gate loop draws smoothly while `arrive()` loads.
- Reading resolved depth while drawing to the multisampled buffer.
- Whether each cloud type is recognizable, and that all poses have clear views.
- Flight brightness, bank closing and reduced against full detail.
- Whether an indoor "no sky visible" test is reliable.
