# Stair below the upper entrance of J.R. Coutts

Built 17 December 2026 from the survey in ../sector-1_0. Path 1 East now drops to the Engineering 2 court in three flights with two level landings. Rebuild the model with `blender --background --factory-startup --python-exit-code 1 --python tools/coutts-steps.py -- public/assets/coutts-steps.glb`. `node --test tests/coutts-steps.test.mjs` checks size, contact, ground, both lanes and the rails.

Positions use `couttsWorld(u,v)`. `src/coutts-steps.ts` places the model, trims the earth and sets the walking height.

## Sources

- [18 November 2026 photograph](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/107/attachments/527) and [5 May 2025 photograph](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/106/attachments/185).
- [City archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44 of spring 2026 and layer 8 of August 2023, resampled at 11 mm a pixel.

## What the second look added

| Feature | Evidence | Model |
| --- | --- | --- |
| Rail on the building side | Both aerials show a second rail and its shadow at v 21.9 to 22.4 | v 22.11, on the cheek |
| Rail ends | u −4.85 to −5.27 and 3.73 to 3.89 | −4.95 and 3.74 |
| Last yellow line | The 2025 photo has a seventh line at the foot of the lowest flight, level with the court | Flush strip to u 3.80, 15 mm proud |
| Paint on the riser | The lines are still about 60 mm tall near eye level | 55 to 60 mm on both faces, with flakes missing |
| Smooth cheeks | The 2025 photo shows one about 0.3 m wide, flush with the nosings, with a square end a riser high | 0.28 m, both sides |
| Pale top slab | Both aerials, u −6.1 to −4.6 | u −6.05 to −4.63 |

Inferred: every riser (0.1675 m), the 0.95 m rail (the photo suggests 0.8 to 0.97), post positions, base plates, bolts, bottom rail, the cheek on the building side and all colours. The position of each paint flake is random.

## Size

8.10 m between the first and last nosing, 3.35 m of fall, 20 risers, treads 4.95 m wide, 5.51 m with cheeks. About 21,600 triangles within 34 m and 1,500 beyond with the lawn-side tiers, in two draws. Concrete and steel are separate objects. Nothing moves or burns.

Feet follow the middle of each tread on a smooth slope, so they match at every tread centre and are up to 84 mm off at a nosing, like other stairs in the game.

## Lawn-side retaining tiers

Added 18 December 2026 after review found a 133 mm drop and 134 mm climb across the lawn edge at all three flight ends, and feet 90 mm inside the cheek at all 17 tread centres.

Three level tiers of grey split block now stand at v 27.50 to 30.00, from u −6.00 to −2.85, 0.67 and 3.83. Each cap is 0.15 m above the landing at its head. Collision follows the same four faces of each tier, so the body (0.3 m) stops at v 27.20 and feet never reach the cheek. The lawn behind is cut below each cap and banks back to the surveyed ground within 1.2 m. Nothing blocks past either end.

Measured: tier ends along u and the v extent from the spring 2026 aerial, three tiers and the drain from the 18 November 2026 photograph. Inferred: the 0.15 m kerb, 0.2 m courses, 0.4 m blocks, 60 mm cap, soil beds and all colours.

`node --test tests/coutts-wall.test.mjs` checks the crossings, the 17 tread centres, the face against collision, the lane, rails and entrance. `node tools/world/findings/sector-1_0-model/crossing.mjs` prints the walk.

## Still missing

The building side has matching tiers from the rail at v 21.9 to the wall, ending at about the same three stations. The game still has a paved strip there.
