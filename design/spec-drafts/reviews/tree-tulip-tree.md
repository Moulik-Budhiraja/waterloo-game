The checker passes ("Spec ready: 5 milestones") at 9,989 words. I edited only `design\specs\tree-tulip-tree.md`. Everything was traced in code; no check was run in the game.

**Serious**
- **Check 15:** the flight pitch looked down, and `travel` returns nothing. The pitch is now −0.10 and arrival is read from `walk.info()` (`src/camera.ts`, `src/main.ts`).
- **Check 10:** the calendar failure proved nothing, because both date sources gave G = 0.5. With a 4-day shift it now compares 0.4 (115 sprays) with 0.5 (144) (`src/things/seasonal-phenology/thing.ts`).
- **Interfaces:** asset-pipeline has no service. Its functions, `registerFinish` and `registerCapture` are now direct imports. `requires` adds spring-bloom-sequence only when installed (each feature's `index.ts` or `thing.ts`).
- **Crown camera:** it sat below most cups on the 41 cm tree. I added Crown High for checks 8 and 11 (the spec's own growth table).

**Medium**
- **Setup:** `run.mjs` cannot make timed calls or reloads. Checks now follow `baseline.mjs`, and fixtures and the clock pin are set again after a restart (`tools/world/findings/spec-tree-framework/baseline.mjs`).
- **Poses:** pitch signs are explicit, and East gained its missing pitch (`src/camera.ts`).
- **Load limit:** the 15-second limit passes in the harness only if the driver advances 900 ticks (capture-harness).
- **Cultivar key:** `fastigiatum` would resolve to the plain tree, so the key is now `fastigiata` (seasonal-phenology).
- **Inventory order:** it starts first, so it must wait or restage these trees (`city-tree-inventory.md`, `tree-plane-and-sycamore.md`).
- **Check 13:** framework limb numbers are 6 to 11, and the restart now pins a date with cones (`tree-framework.md`).
- **Listener errors:** phenology swallows them, so this item reports its own (seasonal-phenology).

**Low**
- A late-spring cone is under 7 percent of full size, not 6.
- The 25 Waterloo rows are those inside the walkable boundary (`src/geo.ts`, city data).
- Check 4 names its collision call (`src/physics.ts`).
- Check 16 says no baseline was measured and 10 percent is chosen.
- I shortened some prose and source notes to stay under the limit.

**NEEDS A RUNNING GAME**
- All views, especially the four close cameras and whether the cups' orange bands are visible.
- Camera room at Westmount, where the arm is about 4.5 m by hand calculation.
- Traffic or parked vehicles at the Larch standing point.
- Measured shade, and L1 and L2 use during the flight.
- Frame time, draw counts and memory.
- Restart, abort and held-load timing.
