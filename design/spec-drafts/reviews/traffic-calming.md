**The spec checker passed** ("Spec ready: 8 milestones"). The spec is 9,947 words and still has 8 milestones and 25 checks. Everything was traced in code or run in Node; the game was not run. Only `design/specs/traffic-calming.md` was edited.

**Serious**
- **Raising the road:** `stageGround` can't do it (`ground-surfaces/refresh.ts`). Milestone 1 now adds its own pass in `Surfaces.compile`.
- **Vehicle handling:** `walk.handling`, `useWheels` and the car rows are not built. Driving checks 7–12, 17 and 18 now depend on specific handling milestones.
- **Places:** "eighteen devices" is now fifteen. Three have no road in the game, and one is in review (`campus.json`, ground pages).
- **Checks 13, 14 and 19:** the player stood in lane 25, so cars would stop for them (`traffic.ts`). They now stand on the path.
- **Failure:** an error in the first tiles or in `setup` stops the whole game (`main.ts`, `feature-modules/index.ts`).

**Medium**
- **Existing cushions:** ten painted pairs were missed (`west-villa-gardens.ts`).
- **Old paint:** the yellow line would be buried under the hump (`streets-paint.ts`).
- **Survey rise:** the 60 mm rule could leave a step between strips. It now applies per device; MidCampus Drive already rises 0.106 m.
- **Speeds:** check 13 ignored speed lag (`traffic.ts`).
- **Coach:** it crosses all four Ring Road humps (`shift.ts`).
- **Triangles:** recounted on real ground; limits are now 12,000 per tile and 20,000 nearby.
- **RUN test device:** it overlapped a median, so it is now 6.0 m wide.
- **Test date and view:** these now use the capture harness fields (`schema.mjs`, `browser.mjs`).
- **Tile edits:** stale or unloaded tiles are now handled (`refresh.ts`, `ground-surfaces/index.ts`).

**Low**
- **Hump width:** 8.03 m, not 8.15 (`streets.ts`).
- **Steepest walked slope:** 23.6%, not 7.9%.
- **Detail settings:** there are two, not three (`level-of-detail/index.ts`).
- **Traffic claims:** `Traffic` has no buses, cyclists or fleeing drivers.
- **`Driving.step` limit:** corrected (`driving.ts`).

**Not re-checked:** aerial measurements, web sources and the handling prototype's tables. My Kitchener match gave 55 extra places against the draft's 56, probably because I placed OSM ways differently. I kept 56.

**NEEDS A RUNNING GAME**
- Frame time, wheel and foot query cost, and page preparation time.
- How the hump, tint and paint look, and whether cracks show.
- Whether today's car body touches a device when squashed.
- Whether leaves, grass or parked cars block the cameras, and the view from the new standing point P.
- Whether the rises at MidCampus Drive and node 1863661141 are the devices themselves (needs photographs too).
- Jolts, bottoming out and launches, once handling is built.
