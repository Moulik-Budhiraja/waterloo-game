**Checker:** passed ("Spec ready: 9 milestones"), with all 35 acceptance checks and 9 milestones kept.

**Word count:** 10,997, or 10,386 without table bars and symbols. This is still over the 10,000 limit; further cuts would start removing rules or checks.

Only `design\specs\backyard-features.md` was edited. Everything was traced in code, not run.

**Serious**
- Players cannot enter pools today; milestone 2 now waits for `water-bodies-system`: `src/physics.ts`, `player-controller/sweep.ts`, `jump-and-landing/arc.ts`.
- Trampoline bounces were impossible; a new `registerMat` hook is specified: `jump-and-landing/landing.ts`, `flight.ts`, `player-controller/step.ts`.
- Night sightings could not work: windows count as walls, there are no lamps, and homes have no observers. Milestone 8 now delivers these: `perception/scene.ts`, `senses.ts`.
- Setup failure stops every feature, and terrain is cut only once: `feature-modules/index.ts`, `src/height.ts`, `src/layout.ts`.
- Deck dives, crouching and saved player positions were assumed but do not exist: `surface-swimming.md`, player and save code.

**Medium**
- Wall burst takes 22.4 s, not 20: `water-bodies-system.md`.
- Check 4 reaches the edge at 0.67 s, not 0.52: `player-controller`.
- Missing `wet` callers and a direct `streams` reader: `physics-and-ragdoll/world.ts`.
- Flat water is baked into ground pictures: `tools/surfaces.mjs`.
- Harness fields corrected; it has no temperature or wind: `capture-harness/schema.mjs`.
- Gossip and police cannot carry the alert: `reputation-and-gossip`, `src/response.ts`.
- Smoke cannot be smelled: `perception`.
- Campus pools have no IDs; four await review: `public/assets/campus.json`.
- Check 2's 14 models overlapped, so they are now staged in two sets.

**Low**
- Yard life has four mowers and one car wash: `src/yard-life.ts`.
- `compareReference` is not in code: `asset-pipeline/court.mjs`.
- Frame and memory limits are now labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Whether a player can stand on the 0.30 m pool rail.
- Whether the raised stage and its pool hold the player.
- Feel of the mat, swing and cover timings.
- Check 8's real pool view, camera and tree clearance.
- Readability of the pool at night.
- Actual frame time, memory and draw counts.
- Appearance of the reduced detail levels.
