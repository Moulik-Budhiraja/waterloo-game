The checker passed ("Spec ready: 6 milestones") and the spec is 9,976 words. I edited only `design\specs\pharmacy-interiors.md`. Everything was traced in code; no acceptance check was run.

**Serious**
- Booth decibel values could not be produced; checks 3 and 10 now use audio strength and perception cost (`src/things/audio-system/geometry.ts`, `src/things/perception/senses.ts`).
- The Student Health staff side is open at both ends, so it now gets three closures (`src/student-rooms.ts`).
- Unbuilt providers were treated as optional, but a missing required one stops the map; they now connect later (`src/things/feature-modules/index.ts`).
- Check setup used hooks that don't exist; it now uses harness case fields and a fixture (`src/things/capture-harness/browser.mjs`).
- Chequing starts at 0 and no pharmacy price exists; checks 7, 8 and 11 corrected (`src/things/economy/ledger.ts`, `prices.ts`).
- Room residents stand still, their IDs depend on list order, and Talk finds only `crowd.selected` (`src/crowd.ts`, `src/connections.ts`).

**Medium**
- One drugstore assistant could not keep up with a job every 6 minutes; now three (spec arithmetic).
- The planned money safes cannot serve as the drug safe (`design/specs/back-of-house-rooms.md`).
- Check 9 exceeded the one-hour case limit (`tools/things/capture-harness/schema.mjs`).
- Aiming at the clerk could choose Talk, and presses are not buffered (`src/things/interaction-arbitration/index.ts`).
- Detail levels change by pixels, not metres (`src/things/level-of-detail/policy.ts`).
- The Pharmasave end cap and booth displace existing shelving (`src/shopgoods.ts`).
- Performance limits are now labelled unmeasured (`src/things/performance-budget/index.ts`).
- Check 13's camera faced away from the notice, and the photo area was too small for its kiosks (spec geometry).

**Low**
- `laminate` must be registered (`src/things/physics-and-ragdoll/service.ts`).
- Code and test lists completed (`src/venues.ts`, `src/sound.ts`, `tools/world/findings/contributor-activity-2/replay.mjs`).

**NEEDS A RUNNING GAME**
- Views and blocked sight lines at every camera pose.
- A clear in-world origin for test drugstore D.
- Whether booth speech sounds unintelligible to the player through the closed door.
- Whether the booth door closes in 0.70 s, and stops and reopens on contact.
- Whether aiming at the clerk selects pickup, once built.
- Draw calls, triangles and the 2.0 ms limit on Ralph.
- The detail-level pixel comparison.
- Actual saved job size.
