# RCH south entrance, Path 1 East

The lawn side of the stair has an open drop at each landing. At the middle flight, walk across the concrete edge from (115.475, −6.485) to (116.007, −5.410) and back. The game lets you through. You drop 133 mm in one update and climb 134 mm on the return. The rail farther in stops you from either side.

Run `node tools/world/findings/sector-1_0-edges/check.mjs` from the game root. Compare stdout with [measurements.txt](measurements.txt). Add `--strict` to fail on an open crossing with a jump above 70 mm, the existing stair test limit. The normal replay checks the through routes and reports the defect count. Distances are metres. Use the [survey frame](../sector-1_0/plan.json). Increasing u goes downhill and increasing v goes toward the lawn.

## Why it happens

The walking slope extends across both 280 mm concrete edges. It follows the tread centres there, although the sloping edge joins the tops of the nosings. At u 3.316, v 27.34 the visible concrete stands at 1.8073 and the walker stands at 1.7175. Just beyond v 27.48 walking switches to the lower terrain. The replay casts down onto the near stair and terrain and takes the higher surface. It compares points 5 mm either side of that boundary, 5 mm before each flight ends. The visible drops are 214, 213 and 215 mm. These are exposed concrete sides. No hole through the ground was visible.

The [18 November 2026 photograph](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/107/attachments/527) shows three tiers of grey retaining block with a low drain beside the steps. The [5 May 2025 view](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/106/attachments/185) shows a dark rail with level sections and yellow paint on the risers. Both appear in the game. The wall and drain are missing. A strip of paving climbs the lawn in their place. The 4.95 m clear tread width is within 0.10 m of the survey estimate. The game assumes 0.1675 m rises and a 0.95 m rail. The photographs give no exact heights.

Fit the retaining face just outside v 27.48 along the three runs. Use the [model survey](../sector-1_0-model/README.md) for inferred tier ends and leave the drain exposed. Give that face a matching collision boundary that keeps feet off the raised edge. End the boundary with the wall so both courts remain open. Trim the paving mask beneath the wall. Keep the narrow lane at v 26.77 clear and retest the two ends and the lower passage.

## Controls

I inspected the rendered stair from (121, −11.62), (105, −5), (115, −5), (118, −8), the entrance at (99, −4) and the reverse view through the junction from (130, −14). The landing returns stayed level and the signs stayed on the building. The route through (125.70, −12.27) to (133.18, −16.03) cleared both ways. On each of three lines across the stair the largest error among the 17 tread centres, two landings and foot was the 15 mm raised strip at the foot. The through route changed by at most 14 mm per 25 mm move.

In local Chrome free roam with weather stubbed, freeze the QA clock and hold W for 17 updates at 1/24 s from the first point above at yaw −2.682453, then from the second at 0.45914. For a rail control start at u 0.465 and v 25.5 toward the lawn, then v 26.8 toward the building for 20 updates. The walker stops about 0.33 m from v 26.2 on each side. Both lanes cleared uphill and downhill over 220 updates starting at u −8 or 9, v 24.75 and 26.77. The vestibule opened both ways over 50 updates from (101.554, −7.646) and (104.62, −9.161).

The entrance slab also sits above the approach. At (102.200, −7.964), one metre outside, the rendered top is 5.0645 and feet are at 4.9826. The near facade adds a fixed stone box above a graded approach. Align its top with the approach and blend into the sill without changing the opening. The four exterior rays in the replay agree with rays from the live scene within 1 mm.

The [13 November 2025 upper court](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/109/attachments/385) shows square paving near the rack. The game shows long staggered units. The ground shader repeats the sheet every 4.69 by 2.75 m on rotated axes, with a 10 by 20 tint grid. At the foot a dark asphalt strip divides the pale paving where the lower photo shows continuous light pavement. On the steps a metre across changes U by 1 and 0.1 m downhill changes V by −0.1. The concrete grain repeats every 2.44 m and continues across successive treads. The rail uses reflection without a repeating image.

## Perimeter record

The 115 crossings match the earlier [survey](../sector-1_0/joins.json) within 2 mm in plan. There are 41 west, 21 north, 20 east and 33 south. Each join row gives side, collection, building ID or array index, reference or type, mapped material, x, z, then three pairs of terrain height and cover. Read them from west to east or north to south at −0.25, 0 and +0.25 m. Cover codes follow the survey. The two sides differ in cover at 38 crossings, including building masks. These samples describe terrain under walls and bridges. They do not measure deck height.

Keep RCH and SCH whole across the west line and SCH across the south. DWE stays inside. Path 1 East crosses the west edge at z −2.525 with paving on both sides. The east bridge crosses at z −43.637 over asphalt. The utility list includes props and street posts within the 16 m margin. No mapped water, stream, cable or rail crosses the perimeter. Underground services are unknown. From (113, −8) the closest drive and rail segments are 124.89 and 204.21 m away.
