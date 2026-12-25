The corrected spec passes `spec.mjs` ("Spec ready: 5 milestones") at **9,998 words** (`wc -w`). All 15 checks and 5 milestones remain. Everything was traced in code or computed offline; nothing was run in the game.

**Serious**
- Cycling: navigation has no `cycle` mode, and roads don't join its ground network. Milestone 3 now adds both (`tools/things/navigation/pack.mjs`).
- `quote` returns one route, may be partial, and silently ignores unknown fields. Added `overlay`, `features` and continuation rules (`src/things/navigation/index.ts`, `search.ts`).
- An error in `setup` stops every feature, and there is no optional `get` (`src/things/feature-modules/index.ts`).
- Trains have no delay or cancellation field, so check 11 uses a fixture provider (`src/ion.ts`, `src/ion-day.ts`).
- Room registry has no release; a fallback index is specified (`tools/things/campus-room-registry/allocations.json`).
- Residents: only `crowd.selected` can be asked, and the reply is fixed. Milestone 5 adds a hook (`src/connections.ts`).
- Check setup: time comes from harness `when` and clock pins (`tools/things/capture-harness/schema.mjs`, `src/things/game-clock/live.ts`).

**Medium**
- Closures: records are private with no event; added `closures()` and `on('change')` (`src/things/navigation/index.ts`).
- Traffic: cars move only in streamed areas and record no signal wait (`src/traffic.ts`). Signals run 80 s cycles (`src/things/junction-control-and-signal-timing/plan.ts`).
- Phone: accepts only `player`, charges at admission, and data needs 3 bars (`src/things/phone-network-and-numbers/carrier.ts`, `v1.ts`).
- Trail routes and closure recomputed (`public/assets/campus.json`).
- Several camera poses had the wrong yaw or a blocked view (`src/camera.ts`, `src/things/capture-harness/browser.mjs`).

**Low**
- E7 resolves to PSE (`src/things/campus-building-registry/fixed.ts`).
- 321 rooms have no floor (`allocations.json`).
- Subway results are 7 Waterloo, 3 Kitchener (`public/assets/things/landmark-register/`).
- An existing dropped pin was missed (`src/hud.ts`).
- `walk.maps` needs a manual getter (`src/main.ts`).

**NEEDS A RUNNING GAME**
- Whether the computed views are clear of trees, canopies and signs.
- Whether a section near Street goes live within 300 s.
- Closed cycling distance once the real joins exist (estimated 905.1 m).
- Pack size, memory, and search, quote and frame times. All limits are chosen, not measured.
- Whether trip 115 is visibly standing at the platform after the clock pin.

Edited file: `design\specs\maps-app-backend.md`
