# William Tutte Way at Ring Road, west approach

The single white line belongs on the southeast half of William Tutte Way, before the west pedestrian crossing as traffic heads northeast toward the tracks. The current line is on the intersection side. Its southwest curb end disappears under stone. Moving it straight to the city image leaves it buried.

For the crossing repair, test **(−4.658, −390.609) to (−3.312, −387.928)** in game metres, from divider to gutter. Retain the 0.39 m paint width. This 3.00 m span stops 0.30 m short of the divider and 0.243 m short of the drawn gutter. Its entire footprint is on asphalt, 20.0 to 20.4 mm above terrain. The nearest projected edge of the measured walk is 1.615 m ahead. The real curb endpoint remains unresolved at this precision. I shortened the photographed span to fit the game and left all game geometry unchanged.

## Evidence

I used the City of Waterloo [spring 2026 image](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537034,4813478,537084,4813528&bboxSR=26917&imageSR=26917&size=1000,1000&layers=show:44&format=jpg&f=image) and [August 2023 image](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537034,4813478,537084,4813528&bboxSR=26917&imageSR=26917&size=1000,1000&layers=show:8&format=jpg&f=image). The older yellow divider meets the inner end. Both views show the outer end against the southern curb. Vehicles obscure the line in the two 2025 views. The [archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) lists 10 cm and 7 cm source resolution. Each export pixel spans 5 cm. I picked the centre of each short end from the upper left at (84,532) and (117,597) in 2026, (86,538) and (118,603) in 2023. The inferred lengths are 3.65 and 3.62 m.

I converted EPSG:26917 to game coordinates, keeping the scale and orientation. I averaged the three translation vectors from the centres of the asphalt edges at the northwest, northeast and southeast landings to the intersections of the mapped walking axes and curbs. The southwest landing was independent. The annotated city view labels these A through D. In 2026 the shift was (+0.045, −0.556) m, the three residuals were 0.21, 2.18 and 2.32 m, and D missed by 1.02 m. In 2023 the shift was (−0.003, −0.839) m, the residuals were 0.24, 2.16 and 2.33 m, and D missed by 1.01 m. Both fits have 1.84 m RMS error. The east curb errors point in opposite directions across the road.

The direct 2026 projection places the centre 7.49 m from the current one. It hides 0.0885 m². After registration the ends are (−4.664, −390.653) and (−3.031, −387.392) in 2026, (−4.614, −390.636) and (−3.031, −387.376) in 2023. The two fits still bury 0.0168 and 0.0226 m². Their agreement reflects shared game controls.

The maximum residual along the road is 0.93 m. Adding 0.20 m for picking a blurred edge gives a 1.13 m sensitivity check. Moving the walk that far toward the fixed proposal leaves 0.485 m. Even D alone misses by 0.43 to 0.47 m across the lane. The largest lateral miss is 2.22 m. This exceeds the gutter margin, so I fixed the lateral limits from the game’s 7.8 m road and actual gutter triangles. These are sensitivity checks, not confidence intervals. Recheck both limits when the crossing and curb are drawn.

## Reproduction

Run from the synchronized source root.

```sh
node tools/world/findings/ring-west-stop-bar-registration/geometry.mjs
node --test tests/ring-west-stop-bar-registration.test.mjs
```

I captured the same cell draw calls as the renderer. The five filtered east bars contribute no geometry. There is no stripe in the west footprint. I used the full quadrilateral around the west ladder, including gaps between stripes, as a separate control. The plan overlay shows this in blue. The green line is the test position. The close views show the original from both directions.

Clipping every original paint triangle against curb faces and their height differences gives 0.08826 m² hidden out of 1.39570 m², with up to 106 mm of stone above it. The full paint footprint overlaps 0.21568 m² of gutter and curb. Of the paint, 0.12809 m² lies outside asphalt on the half-metre surface grid. The centre is 0.373 m toward the curb from the local inbound lane centre.

No simulated traffic route runs down this arm. I placed a 4.824 by 1.930 m vehicle on the road tangent at the stop, centred in the inbound lane. With the front bumper on the original line, it passes the near walk edge by 5.30 m and occupies 2.56 m of the walk along its length (4.75 m²). With the traffic model’s 0.59 m setback it occupies 3.03 m (5.45 m²). The body of a vehicle stopped at the test line occupies zero in either case. Its bumper is 2.00 m before the near edge within the car width. The walk and both lanes were traversable in both directions in the synchronized physics model.
