# Wind at the 86 m tree detail change

Three corners of distant leaf cards exceed the 8.15 m local radius. The existing test adds 0.108 m and 0.039 m of sway but omits up to 0.85 m times squared normalized height from weather. Keep the global radius unchanged. Test the weather displacement separately and use directional clearance when deciding whether a particular crown needs pruning.

## Reproduction

From the game root, run the investigation tests and the local Chrome capture. Pass an output directory outside the game source.

```sh
node --test tools/world/findings/weather-tree-clearance/sweep.test.mjs
node tools/world/findings/weather-tree-clearance/frames.mjs ../proof
```

The tests record the current defect. They fail if the shader changes, the bound loses wind, the three reproduced excursions change or any wall loses positive separation. A passing reproduction still leaves the original radius claim false.

The pinned shader is the one used without the wind field. It includes the ice coating, which reads the resting normal and leaves the vertex position alone. With the wind field, `crownMotion` in [foliage.ts](../../../../src/things/wind-field/foliage.ts) stops each leaf at the crown radius.

## Vertex extent

At (-876, 456), species 0 variant 1, vertex 251 reaches 8.266083 m at 90 km/h from 210° and 16479/60 seconds. The ten-minute maxima at 60 Hz are 7.636856 m in calm air and 8.055986 m at 60 km/h from the same direction.

Vertex 10 on the same tree reaches 8.191146 m at 60 km/h from 315° and 18408/60 seconds. It reaches 8.289728 m at 90 km/h one frame earlier. Species 1 variant 0 at (1140.42, 2.36), vertex 155, reaches 8.166950 m at 90 km/h from 21° and 35418/60 seconds. GPU transform feedback from the assembled vertex shader confirms all three. Only these three vertices can exceed their species limit in the independent bound across 18 meshes.

## Signed wall clearance

For each finite wall segment, project along the axis from the trunk to its nearest point. Transform the axis by the transpose of the instance matrix's horizontal part. For each vertex, add the projected sway rectangle and the support of a wind disk with radius 25 × 0.034 × h². Here h is local height divided by ten and clamped to [0,1]. The maximum covers every triangle, wind direction and phase, even if the extrema never coincide. A positive gap proves horizontal separation. A negative bound alone would require a replay.

The smallest lower bounds across all detail levels were +0.0760 m at building 1174907756, +0.3780 m at the garage (-770.85, 1057.52) and +0.7297 m at the house (1074, -643.57). Across 16,192 instances the minimum was +0.0448 m at (-700, 880) by building 1180362719. The scan included exterior and courtyard segments. A wall 6.8 m north of the first trunk intersects the windy card. An 8 m control clears it. The check covers mapped walls and excludes roof projections.

## Visible overlap

The capture writes paired full scenes, isolated crowns and pixels.json. The camera is elevated to see over intervening houses. Horizontal distance drives the game's detail selection. The normal view uses the game field of view. The approach uses 4× zoom. The comparison uses fixed lighting and a synthetic weather report passed through the game.

At 85.9 m and 86.1 m the silhouette changes in calm and windy frames. At 86.1 m, three pixels outside the local radius appeared with opaque cards at 90 km/h from 210°. None survived the game's 0.43 alpha test and coverage. The largest opaque count was nine at 105 m from 315°. All 28 sampled frames had zero surviving pixels beyond the radius and no observed wall penetration. Centroid interpolation keeps the diagnostic position inside thin triangles at multisampled edges. These pixel counts depend on the view and GPU.

The [City of Waterloo spring 2026 aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536132,4812611,536212,4812691&bboxSR=26917&imageSR=26917&size=800,800&format=jpg&layers=show:44&f=image) shows the treed gap between the two houses. The game simplifies the yard and omits the adjacent pool. The 10 cm imagery cannot resolve the 7.6 cm simulated margin or establish wind motion.
