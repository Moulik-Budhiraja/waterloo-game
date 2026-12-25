Checker passed: "Spec ready: 7 milestones". The spec is 9,971 words with all 23 checks kept. To fit, I tightened prose and removed padding spaces in tables. Everything was traced in code or calculated; nothing was run.

File: `design\specs\trick-throws.md`

**Serious**
- "Looked up when present" stops startup; IDs must be in `requires` (`src/things/feature-modules/index.ts`).
- T has no key-up, aim does not exist, and `throwItem()` serves only held food (`src/connections.ts`, `src/input.ts`).
- Lecturer throw angle and distance were wrong. Now 4.0 m/s at −14° (`src/math-theatres.ts`, `src/math-plan.ts`).
- Actions are seen to 10 m, so he could not see a hall-pose release; motion is seen to 40 m, not 45 m (`src/things/perception/senses.ts`).
- No class ever runs; Milestone 6 now supplies a lesson (`src/things/uw-course-timetable/release.ts`).
- Ordinary talk cannot reach the lecturer; added an "Own up" action (`src/connections.ts`).
- Lakes other than Silver Lake are painted on uneven ground (`public/assets/ground.bin`).
- Moving bodies cannot have their angle set; tilt is now drawn on the mesh (`src/things/physics-and-ragdoll/service.ts`).

**Medium**
- `hit` takes a contact object, not a flag (`src/connections.ts`).
- Bottle launch ignored its mass centre and had no release height (recalculated).
- Tailwind shortens slow airplane flights (recalculated).
- Ice, camera, wind and bottle checks could not be set up; rewritten (capture harness, physics service).
- Missed MC 2065 attendance (`src/learning.ts`), and `relay` and empty observation actors (`src/things/perception/accounts.ts`).
- Empty bottles cannot be held, and pickup covers only food and the phone (food feature, `src/connections.ts`).
- Added a save version and recorded voice takes (save and voice features).

**Low**
- Bounce cut-off is 0.5 m/s (physics service); glide speed is 4.26 m/s (recalculated).
- Added Clair and Strauss Lakes (`public/assets/campus.json`).
- Corrected the standing-patron files and test names (`src/`, `tests/`).
- MC 2065 lights can block the 8 m/s flight (`src/math-theatres.ts`).

**NEEDS A RUNNING GAME**
- Whether seven of ten bottles stand with the chosen contact values
- Skip, slide and flip timing in the real solver
- Real light in MC 2065
- Camera views, standing poses and arm motion
- Whether stones and distant people are readable on screen
- Slaps, chirps, spoken counts and captions
- Frame cost, triangles and memory on the Mac mini
