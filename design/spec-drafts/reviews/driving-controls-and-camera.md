The checker passed: "Spec ready: 5 milestones". The spec is 8,307 words, still with 15 checks. I edited only that file. Nothing was run in the game; I ran only `cameraLimit` in Node, on the real map data.

File: `design\specs\driving-controls-and-camera.md`. Proof paths below are relative to `source`.

**Serious**
- Real keys, touches and E never reach a body-lab car. I added a `live(on)` QA hook and moved entry and exit checks to the plaza (`src/main.ts`, `src/things/physics-and-ragdoll/car-lab.ts`).
- Any setup error stops every feature, stop/restart is host-wide, and undeclared services cannot be probed (`src/things/feature-modules/index.ts`).
- W held through entry is cleared, or cancels a takeover (`src/connections.ts`, `src/main.ts`).
- Using `#jump` as throttle would pull the handbrake (`src/input.ts`).
- Mapping in the module's own update would run after physics (`src/main.ts`).
- Travel ends the drive (`src/driving.ts`).
- Handling, vehicle framework, third-person camera and touch layout are unbuilt (`src/things`).

**Medium**
- The map or a hidden tab freezes the car; it does not coast (`src/main.ts`).
- A broken car brakes fully (`src/driving.ts`).
- Exit takes 1.3 s (`src/cabins.ts`).
- Wall check numbers were wrong, and its box ceiling would not block the lens (`src/physics.ts`).
- The entry notice says "Jump to brake" (`src/things/localized-text-system/messages.ts`).
- Lab reset does not set the date (`src/things/physics-and-ragdoll/lab.ts`).
- Time limits relied on another computer's measurements; they are now same-session differences (`design/specs/vehicle-handling-physics.md`).
- Diagonal stick steering and the ignored first mouse move (`src/input.ts`).
- Other input owners can drop driving fields (`src/main.ts`).
- Which cars block the lens (`src/traffic.ts`).

**Low**
- Pitch clamp is 1.23 in `rotate` (`src/camera.ts`).
- Test and caller names corrected (`tests/`).
- Handling's `place` lists no roll, which the rollover check needs (`design/specs/vehicle-handling-physics.md`).

**NEEDS A RUNNING GAME**
- Hood edge and inside faces on detailed meshes.
- Handling's prototype driving figures and air-control signs.
- Frame times on Ralph.
- Whether the car stays occupied through a host restart.
- Touch layout as drawn.
- Moving traffic near the plaza camera.
- Feel of the chosen timings.
