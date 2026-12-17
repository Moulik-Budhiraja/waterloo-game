# Benches and tables beside the Pride path

The timber benches between the Arts Lecture Hall and the library are Landscape Forms MultipliCITY pieces. The maker's [project page](https://www.landscapeforms.com/ideas/univsersity-of-waterloo) names them and shows them installed. They are straight. The curve is in the cast aluminium legs, so the "curved seats" in the task were not modelled. The transit bench in `bench.glb` is a different product.

## Sources

* [Data sheet, revised 16 December 2025](https://landscape-forms.files.svdcdn.com/production/uploads/products/multiplicity-collection/resources/LF_MultipliCITY_Collection_ProductData.pdf). Backless 0.584 × 2.413 × 0.457 m, backed 0.610 × 2.413 × 0.838 m, table 0.889 × 2.413 × 0.737 m. The wood weathers to pewter grey.
* [Roof photograph, 2019](https://www.archdaily.com/925888/waterloo-arts-quad-outdoor-spaces-bennet-oh). Yellow legs in the court, silver legs along the walk, concrete under every piece, and which benches have backs.
* [City aerials](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layers 44 (spring 2026), 43 (summer 2025) and 42 (spring 2025). Positions were read in the path's own axes and aligned on the painted path, which removes an offset of 0.3 to 0.9 m between years.

## Mapped candidates

| x, z | Verdict |
|---|---|
| 19.2, 25.57 | Bare pavers, partly under branches. Removed |
| 25.33, 20.06 | A five-sided concrete wedge seat with timber inlays and a yellow panel. Modelled as that |
| 4.6, −36.47 and 8.68, −39.56 | Round paved pads with a low curved edge. No bench can be resolved. Generic bench kept |
| Near 24, 80 | The backed bench on the walk, about 1.9 m off. Replaced |

Do not use this model at the other mapped benches without a photograph of each.

## Estimates

Leg lean, the support inset of 0.81 m, and the back on the northwest bench, which comes from a maker photo and not an aerial. The table centre is within about 0.1 m. The wedge is 0.455 m high, taken from the two on the lawn.

## Seating

The seated player's pack reaches 0.35 m behind the hips and the hands 0.53 m ahead. The first version put the pack 0.08 m into the backrest and the hands 0.12 m into the table. Sitters now sit 0.165 m forward on backed benches and 0.125 m back beside a table. Shoes can sink up to 0.04 m where the court slopes.

## Ground

Shrub beds are baked into `land/0_0.png` and `cover.bin`, so moving a bed in `arts-quad.ts` alone leaves soil under the benches. `repaint.mjs` copies only the pixels those beds change. If another change replaces either file, run it again with `--write`. It can be run twice safely.

## Not done

A second court north of this one has one table set and one bench in the 2026 aerial. The game's beds there do not match the aerial, so it needs its own survey. The small trees and ornamental grasses in the 2019 photograph are also missing.

The leg castings, ground contact, concrete and power posts were rebuilt later. See `../fix-model-campus-bench-1/README.md`.
