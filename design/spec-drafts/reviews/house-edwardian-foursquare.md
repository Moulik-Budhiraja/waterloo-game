The checker passed ("Spec ready: 6 milestones"). `design\specs\house-edwardian-foursquare.md` is 9,988 words and keeps all 26 checks. Everything was traced in code; no check was run. I cut some explanatory prose to stay under the limit.

**Serious**
- All six player poses looked down; positive pitch looks down. They now use −0.10, and checks 3, 11 and 15 are recomputed (`src/camera.ts`).
- Milestone 1 cannot start until the shell, roof, window and facade kits ship; none has code (`src/things/`).
- Capture and performance features return no service. A missing `requires` ID or setup error stops everything (`src/things/feature-modules/index.ts`).
- Old walls would stay solid 0.45 m outside the new ones (`src/physics.ts`, `damage-model/world.ts`).
- The camera would pass through new walls (`src/buildings.ts`).
- Doors publish themselves, so they now bind last (`exterior-door-family/index.ts`).
- The flight has no lasting mesh to edit (`src/aerial.ts`).
- 137 Albert waits until its stored front door moves; the map rebuild inputs are absent (`tools/city-map.mjs`).
- A stack needs two hits, and a 5 m/s car only marks a support. Part condition was also saved twice (`damage-model/model.ts`, `impacts.ts`).

**Medium**
- Checks now follow the case format: one time and sky each, ticks for duration, and yaw and pitch for wide cameras (`tools/things/capture-harness/schema.mjs`).
- The harness cannot time frames or apply check 18's pixel tolerance, so the item supplies both tools (`capture-harness/browser.mjs`, `compare.mjs`).
- New windows need their own night-light anchors (`night-light-rendering/anchors.ts`).
- Porch widths were wrong, and conflicts at 39 Central and 89 Albert were missing (`porches-steps-and-stoops.md`).
- Unlisted houses wait for `chooseArts` and the Berlin family, which have no code.

**Low**
- Camera distance is 4.85 m, not 4.83 (`src/camera.ts`).
- `districtsAt` is unavailable until loaded (`kitchener-heritage-districts/service.ts`).
- `referenceFor` now names its owner, `art-reference-set`.
- Performance limits are labelled chosen and untimed.

**NEEDS A RUNNING GAME**
- Whether trees, parked cars or later objects block the six poses and wide cameras.
- Frame time, draws and triangles for the old houses at both performance points, then the new ones.
- Whether the 2 ms publishing and 0.5 ms frame limits are realistic.
- Whether detail changes are visible at 40 m and 137 m.
- Night light, rain runoff and soffit shading.
- How falling parts and the car impact behave.
- Whether the swap shows a gap or double wall.
- Likeness to the photographs and the reference bay.
