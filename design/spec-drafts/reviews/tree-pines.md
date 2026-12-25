The draft spec is corrected, and the checker passes ("Spec ready: 5 milestones"). It is 9,979 words by `wc -w`. I edited only `design\specs\tree-pines.md`. Nothing was run in the game.

**Serious**
- **Small Wide camera:** it was underground, at y 12 where the ground is 12.53. It is now at (−413, 15, −595.4), 3.0 m above ground. Proof: `public/assets/ground.bin`, read through `src/height.ts` and `src/layout.ts`.
- **Genus-only pines:** no profile matched the 337 genus-only rows, so they would have been drawn as the general evergreen. Milestone 3 now registers `pinus`. Proof: `design/specs/city-tree-inventory.md`, `design/specs/tree-framework.md`.
- **`infer(record)`:** one record cannot show nearby pines. The inventory must now query 30 m wider and pass those rows in. Proof: the same two specs, and `tree-honey-locust.md`.

**Medium**
- **Small player view:** the chase camera ended about 0.3 m from the crown of row 2800. The player now stands at (−411.8, −603.4), which is unblocked. Proof: `public/assets/campus.json`, `src/physics.ts`.
- **Variant draw:** trees with no map row must use the framework's material hash. The mugo in check 16 changes from B to A. Proof: `tree-framework.md`, `src/things/material-library/catalog.ts`.
- **Stand crowns:** these used `updateTree`, which belongs to the placement or damage owner. They are now passed as dimensions at staging. Proof: `tree-framework.md`.
- **Inventory reading:** `standing` takes a rectangle, not a species, and its handles must be released. Proof: `city-tree-inventory.md`.
- **Phenology subscription:** a repeated owner throws, and listener errors are hidden. Proof: `src/things/seasonal-phenology/index.ts`.

**Low**
- **Clock changes:** dates now use wall clock time, because the phenology day position at noon on 1 November 2026 is 13/25. Proof: `src/things/seasonal-phenology/`.
- **Flight crowns:** they are distorted icosahedra, not plain spheres. Proof: `src/aerial.ts`.
- **Stand count of 313:** it depends on whole-centimetre positions, and the deciding tree is now named. Proof: the city tree data, recomputed.
- **`pineQA`:** it also needs an import in `src/main.ts`.

The species and size counts, the check-tree table values and the other four player standing points held up when recomputed.

**NEEDS A RUNNING GAME**
- Whether all ten views are framed well and unhidden, especially the two new Small views.
- Whether the species are distinct in outline, and whether bark, candles, cones and blight look right.
- Whether reduced and full detail match pixel for pixel, including in flight.
- Frame time, draw calls, texture memory and the 0.5 ms season update.
- Whether restart, held loads and ten page reloads leave one tree and no growth in textures.
