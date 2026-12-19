# Platform 3 west bend

At v = 1.86 m the old pavement dropped 14.903 mm in 10 mm of travel towards 1260. The rear edge moves 1.29 m sideways in 20 mm along the platform. The old triangles carried that change into the walk. The foot of the slope now crosses the flare independently of the parking edge. The small wedge behind it follows the apron.

## Game measurements

At u = −24, −23.99 and −23.98 m, the original heights at v = 1.86 m were 6.389564, 6.374661 and 6.375093 m. They are now 6.389564, 6.389968 and 6.390373 m. At v = −1.44 m, the 32 mm run from u = −24.024 to −23.992 now rises 0.066 mm. The crossing at (−25, 2.36) stays at 6.343029 m.

Run `node --test tests/terminal.test.mjs`. The west bend check failed at (−23.999, 1.86) before the repair. It checks the indexed concrete every millimetre through the join at −19.23 and bounds the slope of each rear triangle. Across the four lines, both directions and starting offsets of 0, 13 and 28 mm, the largest steps at 30, 60 and 120 Hz fell from 12.669, 14.006 and 14.657 mm to 3.074, 1.537 and 0.769 mm respectively.

A separate 1 mm grid scan across the concrete from u = −25 to −19 m, from the rear edge to 245 mm inside the curb, found a maximum height difference of 0.126 mm between the walking floor and indexed faces. The largest change over 32 mm of travel at v < 3.36 m was 3.833 mm. The walk from u = −64 across the tracks to 1260 and through the central crossing to u = 112 passed in both directions with fixed obstacles.

## Plan

The [City of Waterloo spring 2026 aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537068,4813520,537108,4813552&bboxSR=26917&imageSR=26917&size=1000,800&layers=show:44&format=jpg&f=image) shows pale paving widening between the parking stripes and bus lane before the first canopy. The game keeps that outline. The aerial shows a darker patch beside the striped aisle and a pale transverse mark closer to the rails that the game omits. Neither identifies a warning surface. The vertical levels and the taper are estimates.
