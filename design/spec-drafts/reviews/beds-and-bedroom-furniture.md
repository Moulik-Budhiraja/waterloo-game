The checker passes: "Spec ready: 6 milestones". The spec is 9,988 words, trimmed from 10,336. All 20 acceptance checks, the edge cases and the milestones remain. Everything was traced in code and data; nothing was run.

**Serious**
- Room F could never pass its level test because the ground varies 7.9 cm (`public/assets/ground.bin`). It now uses the fixture method in `exterior-door-family/qa.ts`.
- One failed setup stops every feature, and optional service lookups don't exist (`feature-modules/index.ts`).
- Several poses were unusable. P1 was inside a king bed, the player hid the mirror, and the daybed opened into the player.
- The bad-data rule contradicted `save-state`, which protects whole records.
- No mirror pool or QA controls exist. The spec now says who delivers them.
- Rig targets move hands only (`character-animation/layers.ts`), so ladder feet use the support probe.

**Medium**
- Mirror targets need 14,155,776 bytes, not 9,437,184 (`bathrooms-generator.md`).
- Residents don't hear audio automatically, and sleep adds 32 m of cost (`perception/senses.ts`).
- Tests now set date and seed through the capture harness. Frame timing runs outside it.
- Dressers are one physics body with shared mass (`physics-and-ragdoll/service.ts`).
- Unknown damage profiles become masonry (`damage-model/parts.ts`).
- Hangers need one bin each (`inventory-and-ownership/graph.ts`).
- Unknown kinds are now refused, and listener errors are isolated.
- Residents have no tidiness value, so the default is 0.5 (chosen).

**Low**
- The reduced-detail limit is 1 of 255, not 2 (`level-of-detail.md`).
- Mirrors in `src/optical-frames.ts` and `src/park-water.ts` were missed.
- `bind` takes three arguments, and textures are BC7 only (`material-library`).
- Daybed quilts were uncounted; all sizes total 1,065,672 bytes.
- Shop counts come from the wishlist, not map data.
- Crib mattresses also exceed the one-person carrying length (`furniture-asset-contract.md`).

**NEEDS A RUNNING GAME**
- Frame time against the 2.0 ms limit, plus real draws and texture memory.
- Whether mirror images are correct, including the 45-degree door, and the cost of whole-scene mirror passes.
- Hand, foot, quilt and body contact within the stated tolerances.
- Whether the loaded 2010 chest stays standing in the physics solver.
- Whether P1, P2, W and the revised mirror and daybed views are clear.
- Whether reduced detail stays within 1 of 255.
- How rumpled quilts, sounds and climbing look and feel.

`furniture-asset-contract` and `furniture-interactions` aren't installed yet, so the checks can't start until they are.
