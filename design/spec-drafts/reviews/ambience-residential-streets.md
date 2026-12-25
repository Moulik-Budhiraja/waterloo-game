The draft is corrected in place. `spec.mjs` passes with 6 milestones, and the spec is 9,994 words. All 27 checks remain. Everything was traced in code or computed from map files; nothing was run in the game.

**Serious**
- Director one-shots cannot fade or stop (`ambience-director.md`). Started takes now finish. Porch talk uses its own `AudioService` sources.
- `loader` refuses 8 s loops (`sound-asset-pipeline/index.ts`), so loops are now 4 s.
- `select` stalls unless the whole set is loaded (`variations.ts`). Sets and the memory budget were rebuilt, with separate limits at rest and during bed changes.
- The car check used banks at 64.6 and 69.6 m, inside the spec's own 70 m limit (`campus.json`). Three banks now qualify.
- The time-changing checks and the porch-shift check could not work: the harness clock is held and household time never runs back (`game-clock/live.ts`, `household.ts`). They now use clock pins and `walk.homes.s.time`.
- The bell check had no reachable setup. It now has an exact pin computed from `ion.ts`.
- A director failure also releases this Thing, and a throwing `setup` stops everything (`feature-modules/index.ts`).

**Medium**
- Six crossings have `road`, and two of those have no gates (`rail-line.ts`). The spec now reads `transit.lights`.
- Things are found automatically, so the `catalog.ts` edit was wrong (`tools/things/feature-modules/catalog.mjs`).
- `pack.mjs --generate` covers only the five inherited files, so check 24 now has its own packer.
- The Sunview permit point is inside the old house, which would always hide its own crew (`campus.json`).
- "Both visible" was not enough for porch talk, because the working housemate stays visible elsewhere (`neighbours.ts`).
- `parking-search-and-lots` does not exist. It is now `parking-manoeuvres` (`design/wishlist`).

**Low**
- 762 houses are inside the playable edge, not 703 (`geo.ts`).
- Mower and window distances, mower frequency and the second porch gain were recomputed.
- The existing station chime is now mentioned (`transit.ts`).
- To stay under the limit, I cut the Seattle bell reference and the distant-mower recording row.

The counts from city data and the grid-point totals were not rechecked, because the source polygons are not in the project.

**NEEDS A RUNNING GAME**
- Whether audio muffling matches the outline test at each pose, including terrain and roof heights.
- Whether the Seagram alarm starts about 8 s after the pin and lasts about 24 s.
- Evaluation cost, decoded memory and voice counts.
- Whether the built director applies the indoor factor to pack beds and loads sets for `trigger`.
- All listening judgements and wide-camera views.
