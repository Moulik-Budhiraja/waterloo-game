The checker passes ("Spec ready: 7 milestones"), and the spec is 9,998 words by `wc -w`. I traced everything in code and ran nothing in the game. I edited only `design\specs\everyday-pranks.md`.

**Serious**
- No live house door opens, so doorbell checks now use the built test bay (`src/things/exterior-door-family/{index,qa}.ts`).
- Answerers couldn't be talked to. They now need a `crowd.guests` hook and numeric IDs (`src/connections.ts`, `src/crowd.ts`).
- Lamps are ignored at night, so the item registers its own sight world (`src/things/perception/scene.ts`).
- Gossip and `perception.relay` can't carry a prank; resident-model `retelling` observations replace them (`src/things/reputation-and-gossip/index.ts`, `src/things/perception/index.ts`).
- One setup error stops every feature and the map (`src/things/feature-modules/index.ts`).
- Alarm-clocks and elevator cars are unbuilt, so those checks use test owners (`design/specs/alarm-clocks.md`, `src/lift.ts`).
- No chase exists, only flee and fight, so milestone 2 builds a mover (`src/encounters.ts`).

**Medium**
- `retract` can't reverse `warm` or `insult` (`src/things/relationships/index.ts`).
- `feel()` has no prank event (`design/specs/moods-and-emotions.md`).
- The capture harness aborts on reload, and a browser clock doesn't set game time (`tools/things/capture-harness/`, `src/things/game-clock/live.ts`).
- Distances, chase and catch times were recomputed (`src/things/player-controller/drive.ts`).
- Checks 7, 8, 11, 12, 14, 17, 18, 20, 24 and 25 were rewritten; a house blocked check 24's camera (`public/assets/campus.json`).
- Unknown kinds, slow listeners and stale revisions are now handled (`src/things/resident-model/index.ts`).

**Low**
- Storm door delay added (`src/things/exterior-door-family/mechanism.ts`).
- Bells are placed from door frames, because the reserved mount isn't in code (`src/things/door-handling/mounts.ts`).
- An unneeded change to the following warning was dropped (`src/connections.ts`).
- Test controls are assigned to milestones, and unmeasured budgets say so.

**NEEDS A RUNNING GAME**
- Actual light at house H's step and at route point D, in sun and shade.
- Whether trees or terrain hide the door, runner or bell from W1, W2 or check 24's camera. One mapped tree stands about 3.9 m in front of H's door.
- Arrival and catch times with corners and slopes.
- Whether bells sit flush on real walls.
- Probe and update time, draws and triangles.
- Reference footage counts, which need a computer that plays video.
