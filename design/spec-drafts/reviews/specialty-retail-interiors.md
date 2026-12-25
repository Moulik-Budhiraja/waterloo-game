I corrected `design\specs\specialty-retail-interiors.md` in place. The checker passed ("Spec ready: 7 milestones"). The spec is 9,992 words and keeps all 14 checks. Nothing was run in the game.

**Serious**
- Ten or more unbuilt services were described as live. They are now labelled as contracts (`src/things/`).
- One bad `requires` entry or `setup` error stops every feature and the map (`src/things/feature-modules/index.ts`).
- The resolver, not `Life.offer`, picks the target. Hold-to-leaf needs its own repeats (`src/things/interaction-arbitration/index.ts`).
- The lab assumed a separate scene, but only the main scene is drawn (`src/main.ts`).
- Clerks are fixed patrons, and guided bodies only walk (`src/crowd.ts`, `src/room.ts`).
- Without a room light map, clerks see only motion within 4 m (`src/things/perception/scene.ts`).
- A missing ring was reported as theft too early. `Stock.take` now waits until it leaves unpaid (`design/specs/shop-stock-and-assortment.md`).
- No usable bicycle exists; `src/cycles.ts` is a motorcycle.

**Medium**
- Worn glasses are lost on page reload, the mirror always adds its own E action, and its existing size breaks the 32 MiB cap. The new total is 31.51 MiB (`src/optical-frames.ts`).
- "Take off glasses" works anywhere (`src/life.ts`).
- Left click already has a slot (`src/input.ts`).
- There is no spill call (`src/things/surface-weather-layer/service.ts`).
- Gossip carries only the shove story (`src/things/reputation-and-gossip/index.ts`).
- `walk.info()` gives no bytes or per-item time (`src/main.ts`, `src/things/performance-budget/index.ts`).
- Harness date and camera rules were missing (`src/things/capture-harness/browser.mjs`).

**Low**
- The repair stand tips at 40 N·s, not only above it (`design/specs/retail-shelving-and-displays.md`).
- Caller and test lists were wrong (`src/eye-clinic.ts`, `tests/shops-east.test.mjs`).
- The $500 is now set in the Economy purse account.
- Unknown kinds are now refused, and events are queued.

**NEEDS A RUNNING GAME**
- Whether poses V, P, C and M are unblocked and show their objects. `three` is not installed here, so I could not build the rooms. M's chase camera may be pulled in by the checkouts.
- Clear ground for the lab shop.
- Whether baked light at the jeweller's pad lets the clerk recognise the player.
- Real time, calls, triangles and memory, including the mirror's extra pass.
- Whether level-of-detail switches meet the one-code pixel limit.
- How the leaf, clamp and tray timings look and feel.
