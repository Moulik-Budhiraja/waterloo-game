I corrected `design/specs/warehouses-and-plants.md` in place. The checker passes: 7 milestones, 9,995 words, all 25 acceptance checks kept. Everything was traced in code and Node scripts; nothing was run in the game.

**Serious**
- Hall floors and ceilings had no way to work; the draft now names the hooks (`src/layout.ts`, `src/physics.ts`).
- Today's ground rises above both hall floors, by up to 0.43 m at 388 Phillip. Added a ground cut (`ground.bin`, `src/excavation.ts`).
- The walker and the physics solver use separate collision. A dock edge would become a slope for vehicles (`physics.ts`, `physics-and-ragdoll/world.ts`).
- Milestone 1 needed a 4.267 m door that milestone 2 built. Moved it, and listed all the door code and rail models involved (`exterior-door-family/tracks.ts`, `commercial.ts`).
- The other sites lie outside the capture harness's 1,300 m limit. Milestone 4 now delivers a page script (`capture-harness`).
- Check 11 could never pass: there is no crouch, and the fence blocked the view. It now uses a perception probe (`perception/scene.ts`).

**Medium**
- Neither live building has a skyline mass (`city-skyline.ts`).
- One bundle stood outside the north fence, and the west fence ran inside the wall. Fence is now 145.78 m (`campus.json`).
- One office block was outside the outline, and the roof cooler straddled two roofs (`campus.json`).
- Door requests toggle, and doors start locked. A broken section jams the door and leaves no loose body (`exterior-door-family`).
- Whole walls are already breakable parts, and car hits already reach doors (`damage-model/world.ts`, `exterior-door-family`).
- A hall is not a `Room`, which affects light, sound and what residents notice (`environment-state/geometry.ts`).
- Detail levels use pixels and run only from the Arts court presenter (`level-of-detail/court.ts`).
- The lamp reading adds every light in the city, so check 19 now compares two readings (`night-light-rendering`).

**Low**
- Overhead clearance is 0.45 m, not 0.48 (`fit.ts`).
- Fixed cameras need angles, and air and wind now have a named fixture (`capture-harness`, `environment-state/thing.ts`).
- Added the service door already painted on 435's south wall (`city-facades.ts`).

**NEEDS A RUNNING GAME**
- The ground cut shows no gaps, including at tile edges.
- Rain and the camera stay out of the halls.
- The walks in checks 1, 4 and 9 finish without snagging.
- Fence, stock and roof parts match the 2026 pictures.
- Sill, plate and door motion look right.
- Every triangle, draw, texture and update-time limit; none has been measured.
