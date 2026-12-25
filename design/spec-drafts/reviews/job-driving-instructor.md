The checker passed ("Spec ready: 8 milestones"). The spec is 9,109 words. Everything was traced in code; nothing was run in the game.

**Serious**
- **Freeze:** it held the brake yet kept the speed. The learner is now back on the gas at 20 km/h (the draft's own arithmetic).
- **Check 11:** with no input, the learner stopped just short of the other car. I added a 1.25 s late reaction and recomputed the contact (`campus.json`, `traffic-driver-ai.md`).
- **Passenger seat:** Space is dropped, support is overwritten, and the player still walks (`input.ts`, `main.ts`, `player-activity-state`). Following traffic would also brake for them (`traffic.ts`).
- **Lesson car:** it would be forgotten, and there is no separate brake command (`physics-and-ragdoll/cars.ts`).
- **Fallbacks:** a missing required module stops the map, so fallbacks are now chosen when building (`feature-modules/index.ts`).
- **Harness setup:** ready gate, starting poses and camera values were invalid (`capture-harness`).
- **Say:** the car's own body hid stop lines, and windows have no open state (`perception`).

**Medium**
- Fallback stops used the traffic brake limit (`road-contact.ts`).
- Wet stops used a driver-request limit (`vehicle-handling-physics.md`).
- Yield line moved to s 466.95; the other dependency's `freeze` holds the car at the line (`roundabout-driving.md`).
- The click also swings a fist (`main.ts`).
- Subtitles need text keys and cues (`subtitles-and-captions`).
- Seated learners are outside `crowd.selected` (`crowd.ts`).
- Gossip cannot carry a lesson story (`reputation-and-gossip`).
- Skills are now saved only in this module (`resident-model`).
- Check 22's camera could not fit the ring; checks 13 and 17 lacked exact places (`campus.json`).

**Low**
- V does nothing today (`input.ts`).
- The burnout reason was wrong (`vehicle-handling-physics.md`).
- The 0.300 s reach is chosen, not counted (`work-task-kit.md`).
- Full-control places have no "player's priority" (`traffic-driver-ai.md`).
- Seven dependencies are wishlist entries without specs.
- Performance limits are labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Feel of the squeeze, stamp, hand, tell and freeze, and whether half of first-time players save it.
- Real stopping distances, and contact time in check 11.
- Whether the lot, Karen Walk and the standing poses are clear.
- Whether the RING, PHILLIP and Hagey/Graham cameras show what the checks need.
- Whether the learner's face, left mirror and road can be seen from the seat.
- Frame time, draws and triangles at LOT and RING, before and after.
- The 25 m reduced-detail comparison.
