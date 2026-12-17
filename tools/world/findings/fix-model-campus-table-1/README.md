# Paving and lawns at the South Campus Hall court

The strip of paving between the table pad and the lawn was 2.6 m wide. It is 1.2 m in the city's spring 2026 image. The same tracing error ran along all three paths that meet here, so the whole junction was traced again. The tables, benches and pad did not move.

## Sources

* [City aerials](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44), spring 2026, 10 cm. Positions follow this one.
* Layer 43 of the same service, summer 2025. Same shapes, 0.3 to 0.5 m further east. It separates the edge of the pavers from the worn soil beside them.

## Measured in 2026, in game metres

| Edge | From | To | Moved |
|---|---|---|---|
| Court to east lawn | 136.02, 114.52 at the wall | 127.75, 118.55 | 1.3 to 1.4 m toward the pad |
| South path, east side | 127.05, 119.6 | 122, 132.8 | up to 2.7 m west |
| South path, west side | 124.15, 118.1 | 119.55, 131.25 | up to 1.5 m west at the foot |
| West path, north side | 107.2, 116.65 | 114.5, 113.2 | about 1.5 m south |
| Two Row Path, north side | 90.2, 92 | 119.55, 131.25 | 0.5 to 1.7 m, tapering to the old edge at the north end |

Edges are good to about 0.2 m. The south path is 2.65 m wide and the west path 2.55 m. Both were stroked at 3.45 m over wider mapped outlines.

The traced shapes are `southCourt` in `tools/surfaces.mjs`. `repaint.mjs` here copies only those pixels into `land/0_0.png` and the matching cells into `cover.bin`, which sets footsteps and grass blades. Run it with `--write` if another change replaces either file.

The walking line of the south path ran onto the new lawn near the Two Row Path. It has one more point at 121, 131.9. `bends` in `tools/survey/walks.json` keeps it through a map build. Adding a point does not change how many random numbers the lamp and walker code draws here, so nothing else on campus moves.

## Inferred or different

* The worn soil on the two eastern sides of the middle lawn is real in both years. Its shape is simplified and the game's dirt is darker and greener than the pale tan in the photo.
* The far side of the Two Row Path is up to 1 m too wide near 111, 132. It was not traced here.
* The lamp near 121.3, 114.6 is not visible in either image. The game adds it to fill a gap in the mapped lamps.
* The photo shows a canopy over a door at the south corner of the east wing, a small landing outside it and boulders by the west door and along the Two Row Path. The game has none of these.
