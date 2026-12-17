# Silver Lake pier seating • Waterloo Park

Research only, reviewed 17 December 2026. From the upper WATERLOO PARK fountain, look down the cascade toward the silver mist trees. The **left** row on that approach is the east (+u) row beside the spray control. Both rows run along the lakeward axis (+v). Each has **two low, backless benches followed by one backed bench**. Four false backs and six pairs of slab legs make this the most conspicuous repeated furniture mismatch in this view. Keep the two end backs. The timber seats up at the lettering are a separate family.

## What survives a cross-check

* The [city plan, p. 62](https://www.waterloo.ca/media/lv5llhjf/waterloo-park-master-plan.pdf#page=62) describes a pier and a lower terrace in 2009. The [city amenities map](https://www.waterloo.ca/media/nknnyxzi/waterloo-park-map.pdf) locates Silver Lake opposite Perimeter Institute. Read the printed revision (6 April 2022) despite the 2025 PDF metadata. Neither resolves this installation. The [2022 capital report, p. 11](https://www.waterloo.ca/media/x2npn4nh/capital-report-2022.pdf#page=11) separates the 2021 lake rehabilitation and December 2022 north shore opening from planned spring 2023 commissioning. [Crystal Fountains](https://crystalfountains.com/projects/waterloo-park/) describes July 2023 reopening. These dates need not denote the same milestone.
* [19 August 2023, Image14](https://d2q6z78khxmx42.cloudfront.net/2024/03/Image14-2048x1944.jpg), crop x735–1685 y1005–1210 at original 2048 × 1944, shows the backs at the two outer ends by the trees. The four seats nearer the cascade have clear space above the seat between arms. People face both ways. There are open legs, small flat feet, dark ribs, a pale upright near each end and a handrail at each beach stair. The [project gallery](https://int.design/en/project/waterloo-park-improvements-waterloo-ontario-canada) credits McNeill Photography and Wilson Costa / DesignSQ.
* [21 September 2023, Crystal IMG_9287](https://crystalfountains.com/wp-content/uploads/2024/02/IMG_9287-scaled.jpg), x0–920 y1127–1417 at 2560 × 1707, resolves the +u row at pedestrian height. Look across the jets toward the grist mill and red bridge. The middle bench has a thin turned-down seat edge and pinched leg profiles continuous with rounded end loops. On the backed version the ribs turn up, the rear uprights rake, and the thin arms reach forward. A pale column with an inset panel stands beyond. Footplates are visible. Anchor count, material spec and branding are unresolved. No dated pier Street View could be retrieved.
* [24 September 2023, Image19](https://d2q6z78khxmx42.cloudfront.net/2024/03/Image19-2048x1534.jpg) looks inland, reversing screen sides. Check the two rows against the beach stairs and low perimeter lamps. At the inland end of the +u side, a small two-post notice has blue borders, light field and coloured marks. [21 September, reverse](https://crystalfountains.com/wp-content/uploads/2024/03/IMG_9166-scaled.jpg) shows a pale rear face and wooden backs on the upper wall. Dates here are EXIF DateTimeOriginal, not upload month. No legible copy, reliable fading, rust or current sign condition. Do not fabricate text, peeling paper, a plaque or a manufacturer. The [city's fountain guide](https://www.waterloo.ca/parks-and-trails/waterloo-park/waterloo-park-splash-pad-and-fountains/) confirms paved routes and room for mobility devices at seating and shade. Its rules do not establish the sign wording or guarantee a firm path across sand.

## Independent scale check

[Waterloo municipal archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) • [Aug 2023 crop](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=538120,4812718,538148,4812746&bboxSR=26917&imageSR=26917&size=400,400&layers=show:8&format=png32&f=image). Use layer 43 for summer 2025 and 44 for spring 2026. For context use bbox 538072,4812690,538192,4812790 at 1200 × 1000. All three show the rounded pier between seven west and five east blue canopies. The tree shadow crosses the west row in summer 2025. Spring 2026 still shows three narrow marks per side. Aerials alone do not resolve backs or replacement dates.

For replication rotate the 28 m crop 34.78° clockwise about centre without expansion, bicubic. Pixel size 0.070 m, native only for 2023 (later 10 cm data resampled). Use top-left origin. In Pillow L average five columns centred at the indicated x, keep runs darker than threshold in y=145…272. Ranges below exclude their upper bound.

| Layer | x west / east | Threshold | West runs | East runs |
|---|---|---|---|---|
| 8 | 103 / 277 | 110 | 167–194, 204–231, 240–268 | 167–194, 201–228, 237–265 |
| 44 | 102 / 275 | 140 | 161–186, 197–222, 234–260 | 162–187, 195–221, 231–258 |

2023 dark lengths 27–28 px (1.89–1.96 m), widths about 7–8 px (0.49–0.56 m at y170–189), pitches 34–37 px (2.38–2.59 m), row separation about 12.2 m. Backless ends leave roughly 0.5–0.7 m between units. The east inner seat edge near x274 and spray rectangle edge near x239 leave roughly 2.45 m of paving before local obstructions. Do not interpret this as certified clear width. Changing 2023 threshold to 140 gives 28–30 px lengths. Spring 2026 gives 25–27 px at 140 and 27–29 px at 160. Allow at least ±0.2 m for shadow, contrast and sampling. Do not infer shrinkage or movement from registration differences. No measured heights, shop drawings or survey-grade anchors.

## Game baseline and reference construction

Use fountain(u,v) in src/park-lake-plan.ts, Y = quay = −4.821. East first bench near 43.466569 N, 80.528522 W by the project conversion. These are game centres in metres, rounded.

| v | East u=6.324 (x,z) | West u=−6.004 (x,z) | Photo variant |
|---|---|---|---|
| 31.824 | 1090.651,381.204 | 1080.484,388.177 | open |
| 34.346 | 1092.077,383.284 | 1081.911,390.257 | open |
| 36.845 | 1093.491,385.344 | 1083.324,392.318 | backed |

In src/park-terraces.ts, fountainWalls calls sittingWall with metal=true six times. Inward yaw 0.6012 ∓ π/2 (east minus). Each has 14 longitudinal bars on both seat and back, square arms, pedestal webs and skids. Seat span 1.826, top 0.4645 above quay, back top about 0.856. Pitches 2.522 and 2.499, row separation 12.328. Existing collision is a 1.846 × 0.478 perimeter, base quay−0.117, height 0.958, edge radius 0.010. Retain the two sit anchors ±0.455962 along each seat, stand returns and current facing. Keep upper timber seats and beach wall pads separate. The six grey posts behind the benches have no clear one-for-one photo match. Check the paired pale columns at the lake ends before reusing them. Preserve perimeter lamps and src/park-fountains.ts playPlate, drains and button (3.395,32.604). Game plate edge u=3.2145 to inner box u=6.085 leaves 2.871 m before button or avatar clearance. The rectangular blank sign rear is missing from this procedural terrace pass. Beach stairs in src/park-beaches.ts lack the photographed handrails. The cascade stairs already have rails and marker bands.

Run from the repository root in a fresh Blender session.

```sh
blender --factory-startup --python tools/world/findings/contributor-details-3/pier_bench.py
```

Hide the default cube and frame the two Pier objects. The script creates two mesh studies, no exports. X spans the seat, −Y faces the basin and +Z is up. Origins are at pavement under centre. Ignore display offsets. For future glTF placement map −Y to game +Z before yaw. Set the feet on the rendered pier top (quay+0.030 on the straight section), then check thighs and shoes against sit poses. Each component is closed and joints overlap.

**Estimated construction**, all metres. Span 1.84 across end frames, 1.878 over four 0.080 × 0.084 pads. Arms reach 0.630, seat 0.459, back 0.848. Depth 0.520 open or 0.584 backed. Bent straps 0.034 wide at 0.059 pitch, count 30 by visual approximation, rounded front and open gaps. Graphite coating, roughness 0.53, metallic 0.22. Use a 1 mm edge highlight on close shots. Keep the waist and uninterrupted air under both seats at distance. Use linked meshes with one shared finish, simplify distant ribs before changing the outline. Pad ends exceed the current collision box by 16 mm each. Check gap traversal before any collider changes. No gameplay changes here.

## Repeatable checks

Run npm run build and node --test tests/park-lake.test.mjs. For local ?qa use walk.freeze(), walk.go(...fountain(u,v),yaw,0.21) for setup with fountain as above, then normal keys, walk.update(1/60) per tick and walk.render(). Inspect the +u row from (3.98,30.24), eye 1.38 above quay, toward (6.324,32.55) at 0.42. Reverse from (1.71,39.98) and compare the opposite row. Look for the missing open skyline between arms, slab legs, continuous paving and visible jet control.

* Face the east first bench from (5.25,31.824), yaw 0.6012−π/2. Press E, advance 32 ticks, E again and advance 18. Repeat at (−4.93,36.845), yaw 0.6012+π/2 on the adjacent west backed seat. Observed sitting v=32.280 and 37.301 respectively, returning unblocked to both starts.
* Walk W from v=28 along u=4.70 and −4.38 with yaw 0.6012+π for 340 ticks. Both reached v=38.784 at quay height. Scanning v=27.50…39.00 by 0.01 with phys.blocked at floor+0.14, radius 0.299, height 1.56 found both lanes open.
* Extra case, cross from (5.25,33.085) toward +u, W for 60 ticks at yaw 0.6012−π/2. Reached u=7.027. At u=6.324 the first free sampled window is only v=33.06…33.11. The two physical box gaps before radius are 0.676 and 0.653. Preserve this sensitive passage and keep mobility space on the broad paved side. This is player collision evidence only.

For the context camera use (0.16,20.15) at 7.25 above quay, targeting (0.16,35) at 2.05. In this game view the paving meets dark wedges beside both beach transitions. Check those joins separately. No clear bench clipping, stretched seat textures or invented lettering seen in these views. Define fountain locally for the QA console because the TypeScript export is outside global scope.

```js
const c = Math.cos(0.6012), s = Math.sin(0.6012)
const fountain = (u,v) => [1067.435+c*u+s*v, 358.537-s*u+c*v]
```

Validation on 17 December 2026 passed the build and six lake tests. Blender 5.3.1 generated the two meshes (2,624 and 2,292 triangles), passed face orientation and manifold edge checks per component, and rendered both together. Only the existing game was replayed. The Blender studies remain outside the runtime.
