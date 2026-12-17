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

## East end of the court and the edging stones

More sources:

* Layer 8 of the same service, August 2023, 7 cm. The sharpest view of the landing, the wall, the steps and the stones. It sits about 0.5 m south-east of the 2026 image.
* [Panorama from Ring Road](https://commons.wikimedia.org/wiki/File:Panorama_UW_south_campus_hall.jpg), uploaded September 2008, CC BY 3.0. The only ground view found of this corner. It shows both doors, the white fascia, the wall and the brown brick.
* [Photograph by JFVoll](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_(Waterloo_Campus)_-_Waterloo,_Ontario.jpg), 20 June 2025, CC BY-SA 4.0. It shows the stones beside the path and the lawn level with their tops.

The canopy in the aerials is the roof of a one storey bay. In `src/south-campus-hall.ts`, u runs along the front from the corner at 137.08, 116.71 and v runs out from it.

| Part | Measured, 2026 image | In the game |
|---|---|---|
| Landing clear of the roof | 1.7 x 1.4 m | 1.7 x 1.5 m |
| Wing wall | 0.33 m thick, ends at 140.88, 120.2 | same, 4.85 m long |
| Bay roof | 2.15 x 5.46 m | same |
| Bay door | 1.4 m wide, fascia from 2.8 to 3.6 m, scaled from a 2.2 m door in the panorama | 1.42 m, 2.74 to 3.6 m |
| Second door | 1.44 x 2.2 m, with a small slab over it | 1.45 x 2.2 m |
| Edging stones | 16 from 134, 131.6 to 150.4, 129.4 | same, all within about 0.2 m |

The stones come from `tools/edge-stones.py`: four shapes, 170 triangles each near and 10 far, in at most eight instanced meshes. `EdgeStones.set` takes one away. The lawn edge behind them was up to 1.6 m too far north and is traced again. Its tile and footsteps are repainted by `repaint.mjs`.

The wing wall shades only its east side in 2023, 2025 and 2026, so the ground is lower there. `hallGrade` drops it by about 0.4 m at the building. The stone steps have their own walking height in `hallTread`.

The bay roof sits inside the plan of the upper floors, which still use the full outline. The low roof and the walls above it are a separate mesh that hides while the player is upstairs.

A conifer in the tree survey at 148, 126 is not there in 2023, 2025 or 2026. It is left out.

## Inferred or different

* The worn soil on the two eastern sides of the middle lawn is real in both years. Its shape is simplified. It is now the pale tan of the photo, coloured in the ground shader for this court alone.
* The far side of the Two Row Path is up to 1 m too wide near 111, 132. It was not traced here.
* The lamp near 121.3, 114.6 is not visible in either image. The game adds it to fill a gap in the mapped lamps.
* South Campus Hall has two tall storeys here with deep recessed windows. The game still has three storeys of plain windows. Only the corner bay, the second door, the brick colour and the white bands follow the photographs.
* The second door sits about 1 m west of its measured place, because the mapped recess does.
* The panorama predates the stone steps or hides them. Their rise, the drop in the lawn, the slope of the bay roof and its ribs are inferred. The doors do not open. No source says what is behind them.
* The boulders by the west door and the rows of blocks in the beds south of the Two Row Path are still missing.
* The path's own long plank pavers and their grey border, visible in the [university's photographs](https://uwaterloo.ca/indigenous/community/indigenous-spaces-campus/two-row-path), are drawn with the campus paver texture.
