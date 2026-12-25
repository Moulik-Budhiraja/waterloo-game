The checker passed ("Spec ready: 10 milestones") and `design\specs\motorcycle-riding.md` is now 9,985 words. Everything was traced in code; nothing was run in the game. Paths below are under the project folder.

**Serious**
- Driven bodies feel no forces, and the lab replaces the physics service: `src\things\physics-and-ragdoll\service.ts`, `lab.ts`
- Contacts at 3.2 m/s would knock people down twice, so the machine needs its own group: `falls.ts` (same folder)
- Reload puts the player at the normal start, not beside the machine: `src\things\world-streaming\ground.ts`
- One startup failure stops every feature and the map: `src\things\feature-modules\index.ts`
- Traffic does not follow a player's machine and there is no horn. Check 28 now uses a forced fixture: `src\traffic.ts`
- R mounts today, not E: `src\cycles.ts`
- Check 31 could not pass: free riding exists only in the test lab until Milestone 10

**Medium**
- Licence, helmet, key and fuel are refused at mounting, not purchase; the recovery fee applies only with an empty tank; `cancel()` does not dismount: `src\cycles.ts`
- Missed readers of the ride state: `src\main.ts`
- X, C, V, touch boxes and gamepad do not exist: `src\input.ts`
- The camera has a fixed field and no auto-follow: `src\camera.ts`
- The lab has no mirrors, one resident and a 50 m lane, and does not set the date: `lab.ts`, `car-lab.ts`
- No grip or salt service exists, so check 14 forces gravel
- The performance check now defines what switching the item off leaves drawn

**Low**
- Machine length is 2.205 m, not 2.1: `tests\cycle-geometry.mjs`
- `fleet-route.test.mjs` is unrelated and was removed from the test list
- Jump take-off is 15.6 m/s, not 16.1 (recomputed)
- Check 29 now adds money, because a new player has $45
- The 0.6 ms budget is labelled chosen, with a baseline to measure first

The author's prototype scripts matched the figures I compared. The main results table was only partly cross-checked, because `queue\runs\moto-bench.mjs` is truncated and does not run.

**NEEDS A RUNNING GAME**
- Feel timings against GTA V footage
- Frame-time baseline and the 0.6 ms budget on Ralph
- The trail location and every named camera view, including blocked sight lines
- Whether ground loads fast enough at 230 km/h
- Ragdoll flight, machine slide and contact behaviour
- The pixel difference in check 32
