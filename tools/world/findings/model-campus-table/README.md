# Study tables outside South Campus Hall

The mapped picnic table at 129.63, 113.82 is two slatted tables end to end with four backless benches, on a pale concrete strip. They are the Landscape Forms MultipliCITY pieces already used beside the Pride path, so the model, its Blender source and its instancing are shared (`tools/campus-bench.py`, `src/arts-furniture.ts`). Placement is in `src/south-campus-tables.ts`.

## Sources

* [City aerials](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layers 44 (spring 2026), 43 (summer 2025) and 42 (spring 2025). 2026 gives the table and bench tops, the strip and the bare court around it. The years are 0.3 to 0.5 m apart, so positions follow 2026.
* [Maker's project page](https://www.landscapeforms.com/ideas/univsersity-of-waterloo). Ground photographs of the same pieces at the Arts court.
* [Data sheet, revised 16 December 2025](https://landscape-forms.files.svdcdn.com/production/uploads/products/multiplicity-collection/resources/LF_MultipliCITY_Collection_ProductData.pdf). Table 35 × 95 × 29 in, bench 23 × 95 × 18 in. A table is paired with two backless benches.
* [University rack inventory](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0), record 42.

## Measured

Centre 130.17, 114.63, long axis 0.4555 rad, tables 2.524 m apart centre to centre, bench line 0.85 m from the table line, strip 6 × 2.43 m. About 0.1 m either way. Counted in the photographs: nine boards in a table, six in a bench. The outside boards have a crisp top edge and sweep in underneath. The model had that curve on top before. `surface()` returns a point on the boards for books and food.

## Inferred

* Yellow frames. No ground photograph of this set was found, and the aerial does not show the frames.
* The 24 mm radius of the edge, and the two people having lunch.
* The rack of ten places. The map put it against the bench ends, where both years show bare paving. The inventory lists it as sheltered, near 134.7, 109.6, which is inside the game's wall line. It now stands along that wall. Its exact place is unknown.

## Ground

Path strokes left two corners of the court as concrete slabs. The aerials show one even paving. `surfaces.mjs` fills them, and `repaint.mjs` copies only those pixels into `land/0_0.png` and `cover.bin`. Run it again with `--write` if another change replaces either file.

## Other mapped tables

None of these match the model here. They still use the generic picnic table.

| x, z | 2026 and 2025 aerials |
|---|---|
| −29.88, 213.51 and −37.22, 221.82 | Round dark green tables with separate curved seats, on small paved pads. The second is under a tree in 2026 |
| −21.96, 278.91 and −24.26, 280.13 | Two round green tables with curved seats |
| −430.62, 136.04 | Round pale table with curved seats, and a pale rectangular picnic table north of it |
| −233.64, −350.53 | Nothing visible at the point. Rectangular timber picnic tables stand nearby on the lawn |
| 440.36, −242.01 | A planted bed. No table visible |
| −148.63, −104.4 | Hidden by trees in both years |

No umbrella or umbrella fitting shows at South Campus Hall. A round table needs a dated ground photograph before it is modelled.
