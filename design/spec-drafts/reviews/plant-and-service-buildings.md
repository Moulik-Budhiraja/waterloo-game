The spec checker passes ("Spec ready: 8 milestones") and `design/specs/plant-and-service-buildings.md` is 9,982 words. All 8 milestones, 30 checks and every edge case remain. I ran no game or browser; everything was traced in code or calculated in Node.

**Serious**
- Buildings without `visit` count as outdoors, with no rooms, ceiling, people or second floor. An owner path now covers this (`src/interiors.ts`, `src/levels.ts`, `src/layout.ts`).
- `Physics.roof` gives the ceiling, not the building top; check 3 rewritten (`src/physics.ts`).
- Staff could not be spoken to; posts are now room patrons with city IDs (`src/crowd.ts`, `src/connections.ts`).
- `room-plates`, the room registry and `openShell` cannot serve these buildings (their `index.ts`, `release.json`).
- "Works with `room-plates` off" was impossible (`feature-modules/index.ts`).
- No fleet round visits these docks; deliveries now lease and command units (`campus-service-vehicles.md`).
- 0.95 × 2.13 m doors would throw (`exterior-door-family/fit.ts`).

**Medium**
- The dock truck overhangs the lane by 0.5 m; it does not clear it by 0.3 m (`campus.json`).
- The pad overlapped a bin and the lane. Two constable stalls and three Plant Operations stalls hit COM's walls (`campus.json`).
- The Service Building door faced water, and Warrior Field's was blocked (`tests/world.mjs`).
- The 6.1 s elevator ride does not exist (`src/lift.ts`).
- Closures come from the clock, not `events-calendar` (`game-clock/calendar.ts`).
- `damage-model` already registers walls, furniture and panes (`damage-model/world.ts`).
- Shared models would be destroyed on detail changes (`src/mesh.ts`), and streamed sheds get new layouts (`world-streaming/local.ts`).
- Rooms need baked light maps (`tools/lightmaps.mjs`).
- A pinned clock stands still (`game-clock/live.ts`).
- Check 28's second walk ran into GSC, and check 22 ignored the second key clerk.

**Low**
- The skyline and map hold no part heights (`src/city-skyline.ts`, `src/hud.ts`), and `src/main.ts` was missing from the change list.
- The box truck is 6.90 m, and no van or pickup bodies exist (`src/stalls.ts`).
- Weapons and a general police reaction do not exist (`src/response.ts`).
- The SHED3 pose could not see its door.

**NEEDS A RUNNING GAME**
- How long building the GSC room takes, plus all frame, triangle and memory limits.
- Whether snow shows as expected after `step(600)` under a pinned sky, and whether cleared aprons stay clear.
- How every view looks, and whether plates read at 3 m.
- The 15 dB sound drop.
- Whether 43 (laptop) or 26 (phone) people is enough for yard and lobby.
