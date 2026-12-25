The spec checker passed ("Spec ready: 7 milestones"). `design\specs\tyres-wheels-and-mechanical-damage.md` is 9,996 words, with all 25 checks kept. Everything was traced in code; nothing was run.

**Serious**
- A dead engine brakes the car fully and ignores W/S today; milestone 5 must change that: `src/driving.ts`.
- The fuel tank could never leak, because rear crush is capped at 0.45 m. New formula and check 19: `design/specs/vehicle-damage-and-deformation.md`.
- Runtime fallbacks were impossible: a missing requirement stops the whole game. Removed: `src/things/feature-modules/index.ts`.
- Single-feature restart does not exist; the failure rules and check 23 are rewritten: same file.
- Tyres, radiator and tank cannot be hit separately today: `src/things/physics-and-ragdoll/wheels.ts`.
- `Traffic.guidance` returns a distance, so it cannot cap speed. Milestone 7 adds a cap and `retire`: `src/traffic.ts`.
- Lab cars never save, so checks 3 and 16 use a new `reload()`: deformation spec.
- The draft drew effects to 600 m, but parked cars stop at 206 m and traffic at 274 m; check 24 changed: `src/motors.ts`, `src/traffic.ts`.

**Medium**
- Away time now uses clock jumps; check 23 uses `walk.city.elapse`: `src/things/game-clock/live.ts`.
- Bad saves are repaired row by row, because a rejected save blocks saving: `src/things/feature-modules/storage.ts`.
- Damage batches are limited to one per second, with a retry after refusal: `src/things/damage-model/model.ts`.
- One hit takes at most 50 engine CP, and nothing damages the engine today: `src/things/damage-model/parts.ts`, `world.ts`.
- A tool hit carries no "sharp" flag, so knives must call `puncture`: `parts.ts`.
- Lab curbs must be terrain, not bodies: `design/specs/vehicle-handling-physics.md`.

**Low**
- Test date, seed, night time and wind setup corrected: `tools/things/physics-and-ragdoll/check.mjs`, environment-state.
- Check 21 uses the framework spec's visited pose: `design/specs/vehicle-framework.md`.
- Unknown kinds are refused; loops are capped at 12 of 48 shared voices: audio-system.

To stay under the limit I also shortened prose and removed some worked arithmetic.

**NEEDS A RUNNING GAME**
- Frame cost at PLAZA; the 0.40 and 0.80 ms limits are chosen, not measured.
- Total browser storage used with all features saving.
- Drift, stopping distance and curb bends with the finished handling model.
- Whether smoke stages, sparks, sag and puddles read clearly.
- Pixel match at 10, 60, 120 and 180 m.
- Sound levels and the 12-loop cap.
- GTA V timings, which need footage of that game.
