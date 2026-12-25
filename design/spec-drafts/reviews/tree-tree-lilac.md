The checker passed ("Spec ready: 4 milestones"). The spec is 9,086 words. I edited only `design\specs\tree-tree-lilac.md`; nothing was run in the game.

Proof files below are under `src\things\` unless noted.

**Serious**
- **New Year:** phenology's seed value resets on 1 January, so opened capsules would have closed and changed colour. The rule, edge case and check 9 are fixed (`seasonal-phenology\curves.ts`, `calendar.ts`).
- **Missing services:** `asset-pipeline` and `capture-harness` return no service, so their functions must be imported (their `thing.ts` files).
- **Textures:** `loadLevel` cannot decode KTX2 and loads textures separately for each level file. The two maps now load separately. The limit is 44.739 MB until a compressed loader exists (`asset-pipeline\index.ts`).
- **Update timing:** phenology calls listeners every running frame and hides their errors, and `update` never runs in a frozen capture. Rules added (`game-clock\index.ts`, `seasonal-phenology\index.ts`, `feature-modules\index.ts`).

**Medium**
- **Setup order:** the inventory always starts first, so it must restage these trees when the size rule arrives (`feature-modules\index.ts`).
- **Load limit:** the harness replaces `setTimeout`, so the 15 s limit now uses `AbortSignal.timeout` (`capture-harness\browser.mjs`).
- **Forced calendar failure:** it now lasts until cleared, because one date change can cause several reads (`seasonal-phenology\index.ts`).
- **Per-tree date shifts:** the draft missed those in `design\specs\spring-bloom-sequence.md` and `design\specs\fall-colour.md`.

**Low**
- Added the 90 cm growth knot that `design\specs\tree-framework.md` requires.
- Set fork collider centres, with 0.197 m gaps against a 0.6 m walker (`src\physics.ts`).
- Clarified capsule dates, including leap years.
- Named nearby trees 12419 and 183 (`public\assets\campus.json`).
- Noted that the harness rejects undefined or non-finite results (`capture-harness\thing.ts`).
- Flagged that the spring bloom spec counts 30 mapped trees, not 31.

The growth, hash, colour, capsule and trial-fit figures I recomputed match. I did not query the city services again, so their counts are unconfirmed.

**NEEDS A RUNNING GAME** (after the framework, inventory and this item's milestones are built)
- Whether Street, Street Wide, Trunk and Under show the trees clearly, including past tree 12419
- Bark, leaf, plume and crown appearance
- Walking into the fork's colliders
- Stop and restart during a held load
- Reduced-detail image match in flight
- Frame time, draw calls, and mesh and texture memory
