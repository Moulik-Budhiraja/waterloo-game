The draft is corrected in place. `node tools/world/spec.mjs` passes ("Spec ready: 8 milestones"), and the spec is **9,991 words**, down from 10,258. To fit, I trimmed prose and removed spaces around table bars. All 29 checks and 8 milestones remain. Everything was traced in code; nothing was run or seen.

**Serious**
- The strip formula did not give check 6's values. Each lamp is now capped first (`src/things/sign-face-generator/beams.ts`).
- `NightLights.at` returns only a total, so per-lamp lux now has its own steps (`src/things/night-light-rendering/photometry.ts`).
- Check 8's 3 m wall also shaded E, F and G. It is now 0.9 m, with a way to remove it (`src/physics.ts`).
- The hockey bag flow broke Inventory's provider and retired-ID rules. The pads unit now stays and shrinks to a pouch, using a hook on the unbuilt hobby item (`src/things/inventory-and-ownership/index.ts`).
- A pulled goalie bag cannot be a held unit, so it is now `fixed` (same file).
- The wardrobe's `propose` cannot take requested variants (`design/specs/wardrobe-generator.md`).
- A missing lamp service would have stopped every feature and the map (`src/feature-modules/index.ts`).
- Check 20 now uses fixed PAC poses, since the pool can already be entered (`src/union-plan.ts`, `src/aquatics.ts`).

**Medium**
- Added the real headlamp's narrow, tilted, dimmed beam (`night-light-rendering/vehicles.ts`).
- Rangers games are not only on Fridays. Cancellation and Warriors/Laurier fixtures are described (`src/things/events-calendar/rangers.ts`, `catalogue.ts`).
- Check 4 now covers the host-wide restart and timers that need harness ticks.
- Units stay known in saves without this item (Inventory journal).
- Added missed hockey, locker and pool code, and `thing.ts` registration (`src/city-wmrc-puck.ts`, `src/icefield.ts`).
- The setup now says which test tools exist today.

**Low**
- Lux at 20 m is 0.35, not 0.36.
- Follow uses the game's own lens, about 55° (`src/camera.ts`).
- No BC7 or ASTC loader exists in `src/`.
- Bike ownership uses the hobby spec's `hash` (`src/things/material-library/catalog.ts`).

**NEEDS A RUNNING GAME**
- How strips look in Follow, and whether the chosen `G` curve reads well.
- The PAC view: framing, clear standing places and blocked sight lines.
- Follow's exact lens and check 16's number sizes and readability.
- Frame times and lamp-search cost, for which no baseline exists.
- Fit and clipping of cloth, pads, helmets, hair and bags.

File: `design\specs\athletic-wear.md`
