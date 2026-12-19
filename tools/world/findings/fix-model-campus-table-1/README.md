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
| Two Row Path, north side | 90.2, 92 | 119.55, 131.25 | 0.5 to 1.7 m. Replaced by the fitted path below |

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

## Two Row Path paving

`src/two-row-path.ts` holds the path as four joined parts: straight, a bend of 17.9 m radius, straight, a bend of 8.9 m radius the other way. They were fitted to 52 points read off both edges of the 2026 image, with a root mean square miss of 0.18 m and a constant width of 6.4 m. `pathAt` gives distance along and across, `pathPoint` the reverse.

* The university's [photographs](https://uwaterloo.ca/indigenous/community/indigenous-spaces-campus/two-row-path) show courses laid along the path, grey units, runs of two to six cream or ochre units, some darker ones, iron stains on the cream, two or three plain grey courses at each side and a paler border. Layer 8 shows the runs following both bends.
* Both ends are straight joints against plain grey pavers: 14.5, 7.9 to 21.3, 5.1 by Dana Porter and 150.3, 129.8 to 147.5, 135.6 at Ring Road.
* Units are 0.305 x 0.152 m, scaled from the runs in the 7 cm image. No drawing was found. Run lengths and the share of each colour are estimates, and the order is random.
* The ground shader cuts the path edge exactly. Lawns and beds in the land map reach 12 cm under it (`pathEdges` in `tools/surfaces.mjs`), because the map has 17 cm pixels that would otherwise leave a ragged or bluish fringe. Other paver joins around the hall are cut at their middle for the same reason.
* The same paving on the mall beside Dana Porter is painted in `src/commons-paving.ts`. It had a pale palette with no ochre. It now uses the same units and colours, so the two match where they meet.
* The concrete walk from the south ran across the path's east end. It now stops at the path edge, as in the image. The mulch bed south of the path stopped on a straight line at x = 112. It now reaches the walk. The short walk south to the garden loop is one width, 2.9 m, in plain pavers.

## The deep stone

Stone 6 is 1.05 m deep and the others 0.62 to 0.78 m. The 10 cm bank behind the row started at the line of centres, so the ground stood up to 84 mm above the near model of stone 6 and 90 mm above the far one. The bank there now starts at the back of the block and blends into its neighbours within 0.65 m. Grass blades keep off the plan of every stone. `tests/two-row-path.test.mjs` casts a 37 x 37 grid through both models of all 16 against the drawn triangles and the walking height.

### Rear west corner

That check shrank its grid to 0.72 of the block on both axes and missed the rear west corner. Over the whole top the surveyed slope alone, before any bank, was above the block there. `probe.mjs` here casts a 101 x 101 grid through every upward face (world normal y at least 0.97) of both models of all 16 stones.

| Point | Before | After |
|---|---|---|
| 139.215, 128.655, near top | drawn 18.2 mm above, walked 10.6 mm above | both 50.6 mm below |
| 139.215, 128.655, distant top | drawn 33.6 mm above, walked 26.0 mm above | both 35.1 mm below |
| 139.140, 128.635, distant top | drawn 77.2 mm above, walked 73.8 mm above | both 32.4 mm below |
| Stone 6 samples with under 5 mm clear | 121 of 7083 near, 622 of 8682 distant | 0 and 0 |
| Tightest point on the other 15 stones | 50.9 mm clear | unchanged |

`lawnGrade` now takes the terrain. Under the plan of both models of stone 6 as it is turned (`deepPlan`, read from `edge-stones.glb`), and 0.16 m past it, the lawn is held 2 cm below the lowest upward face of either model. It eases back to the surveyed slope and the bank over the next 0.9 m. The lawn 0.4 m behind the block is up to 0.2 m lower than the survey. The cut runs out across the near rear corner of stones 5 and 7. Their far halves keep the 10 cm bank. The ground still rises away from every block and covers every foot by at least 0.15 m, so there is no trench.

The 2023 and 2026 aerials show stone 6 as about 1.4 to 1.46 m long and 1.1 to 1.2 m deep, good to 0.2 m, against 1.5 x 1.05 m in the game. Its whole top is pale in both, with grass up to the rear edge. No close ground photograph of its rear was found, so the height of the lawn against it is inferred from the stones further along in the June 2025 photograph.

A walker coming down the lawn can still step into the plan of a stone and stand on the ground inside it, held by its front face. That was so before this change and is the same after it. The stones stop a walker from the path.

## Inferred or different

* The worn soil on the two eastern sides of the middle lawn is real in both years. Its shape is simplified. It is now the pale tan of the photo, coloured in the ground shader for this court alone.
* The lamp near 121.3, 114.6 is not visible in either image. The game adds it to fill a gap in the mapped lamps.
* South Campus Hall has two tall storeys here with deep recessed windows. The game still has three storeys of plain windows. Only the corner bay, the second door, the brick colour and the white bands follow the photographs.
* The second door sits about 1 m west of its measured place, because the mapped recess does.
* The panorama predates the stone steps or hides them. Their rise, the drop in the lawn, the slope of the bay roof and its ribs are inferred. The doors do not open. No source says what is behind them.
* The boulders by the west door and the rows of blocks in the beds south of the Two Row Path are still missing.
* The path beyond the Dana Porter joint is drawn with the campus paver texture. It is plain grey in the image.
