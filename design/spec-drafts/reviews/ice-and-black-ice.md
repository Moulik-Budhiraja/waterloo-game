The checker passed (`Spec ready: 6 milestones`). The spec is 9,318 words by `wc -w`. I only traced code and replayed ice amounts in Node; I did not run the game.

**Serious**
- **Car slide:** the draft put it in code that physics skips. It now lowers tyre grip in `request` (`src/things/physics-and-ragdoll/cars.ts`, `wheels.ts`). The turn limit is now 11.0°.
- **Player slip:** coatings cannot be removed singly and drop when the ground part changes. I added a release method and reapply rule (`player-controller/requests.ts`, `controller.ts`).
- **Foot landings:** they come from `plant` markers, not a controller event (`character-animation/feet.ts`, `rig.ts`).
- **Faults:** a setup error stops every feature and the map, and an update error turns this item off until reload (`feature-modules/index.ts`).
- **Test setup:** the harness seed does not reach the weather, and January snow would hide the ice (`capture-harness/browser.mjs`, `weather-system/capture.ts`).

**Medium**
- **Ice amounts:** recomputed after stating the missing sampling, snow and drying rules (`temperature-and-comfort/film.ts`, `air.ts`). Checks 1, 3, 4, 8, 10, 11 and 12 and the seed table changed.
- **Manual sky and live reports:** added the missing rule (`weather-system/index.ts`).
- **Witnesses:** added light, angle and range limits, with no memory or gossip (`perception/senses.ts`).
- **Resident shuffle:** corrected where the slowdown runs, body scale and foot planting (`src/crowd.ts`, `feet.ts`).
- **Ice kinds:** January's shaded-road ice is glaze, not black ice (Node replay).
- **Saving:** added version and refused-record rules (`feature-modules/storage.ts`).
- **Surface layer:** its drawing changes are planned, not built (`surface-weather-layer/service.ts`).

**Low**
- Step sound has no speed setting (`src/sound.ts`).
- `plans` is not a weather service member, and the clock-listener claim was wrong (`weather-system/index.ts`).
- Unbuilt items are now listed, and unknown kinds now throw.

**NEEDS A RUNNING GAME**
- Ground heights and all nine poses, including blocked views
- Road slope on Marlowe Drive, which changes check 18's stopping distances
- Look of black ice, glaze, downspout ice and cracks
- Feel of the slip, the shuffle and the 0.35 rad car limit
- Whether planted feet stay within 0.03 m
- Frame time, replay time per frame and free texture units on Ralph
- Whether suitable walkers and witnesses are near Q wide
- A usable glass wall for check 17

The corrected spec is `design\specs\ice-and-black-ice.md`. My Node replay scripts are in `queue\runs`.
