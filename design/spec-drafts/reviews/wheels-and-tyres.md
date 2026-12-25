The draft is corrected in place. The checker passed ("Spec ready: 8 milestones"). It has 9,936 words, with all 25 checks and 8 milestones kept.

**Serious**
- In 7 of the 8 player poses the player's own body hid the named wheel. I recalculated all of them (`src/camera.ts`).
- A feature's own `update` would draw wheels one frame late. Posing now happens inside `Motors.update` and `Motors.drive` (`src/main.ts`).
- `still(true)` blocked the seasonal swap that several checks needed.
- Slow or failed wheel files could have stopped every feature and the map (`feature-modules/index.ts`).
- The University Avenue check had no slow or turning cars. It moved to Columbia and Lester (`src/traffic.ts`).
- A loose wheel could never bounce as stated: there is no cylinder shape, and road restitution is 0.14 (`shapes.ts`, `impulses.ts`).
- `census` works only in Node, because the browser holds only loaded pages (`world-streaming/local.ts`).
- The worst view ignored the 78-car limit. I replaced the view and recomputed its triangle counts (`src/motors.ts`).
- Only compact sedans share the winter draws (family specs).

**Medium**
- 12% of parked wheels sit more than 5 mm off their intended height. They now get their own travel values (`src/stalls.ts`).
- Utility wheels turn 10% too fast (`physics-and-ragdoll/cars.ts`), and fallback driving uses the opposite sign (`src/driving.ts`).
- Body height above the ground differs between parked, traffic, fallback and physics cars.
- `driver/<id>` restarts on each load, so it is never saved. One bad saved row no longer locks the record (`storage.ts`).
- `suspension()` returns no offsets (`fleet-grade.ts`).
- Each design is now its own model (`asset-pipeline/index.ts`).
- The sale car and visitors never share a stop (`src/fleet.ts`).
- The failed-file check needs its own script, because the capture harness aborts on failed requests (`browser.mjs`).

**Low**
- Corrected caller and test lists, the weather role, the harness's fixed 56° camera, the four-spoke blur speed (14.1 m/s), and which milestone brings each design.

**NEEDS A RUNNING GAME**
- Signs or trees blocking the new views.
- Draw time and memory. Nothing has been timed.
- Whether reduced levels pass the strict picture rule. The phone has only 1,936 triangles left for moving cars.
- Whether any two designs look alike at 3 m.
- Door copy and wheel swaps without a blinking frame.
- Tyre rubber clearing the arches at 0.20 rad.
- Traffic at the new junction. I counted it in one Node run without physics cars.
