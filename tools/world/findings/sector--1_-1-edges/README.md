# SLC east atrium paving and sill

Run `node tools/world/findings/sector--1_-1-edges/check.mjs` from the game root and compare stdout with [measurements.json](measurements.json). All lengths are metres unless marked. In the entrance rows, out increases toward Alumni Lane and along increases toward the MC bridge. The door centre is (0, 1.247) in these axes, world XZ (-257.6001, -258.7943). Look down from 5.4 m out, then walk to 1.9 m out to see the sill with both leaves open.

## The visible step is 136.5 mm

At XZ (-257.3918, -258.9009), the steel top is at 3.7065 and the walker stands at 3.6398. Two millimetres farther out, at (-257.3900, -258.9018), paving is at 3.5700 and walking height is 3.6397. The walker therefore cuts 66.7 mm into the lip and then floats 69.7 mm above the paving. The same change occurs 0.697 m and 0.703 m either side of centre. At 0.75 m out the difference is still 53.9 mm. It vanishes at 2.5 m.

The floor calculation blends the door datum of 3.647 down to the ground over 2.5 m. The actual terrain stays flat there. The shared steel strip adds 59.5 mm to the 77 mm difference between the datum and paving. The surround has a backing below the strip, so there is no open view into the room. All three cuts across x = -256 retain opaque paving at 3.570 on both tiles.

The replay casts down onto the near building, fitted surround and triangulated terrain, using the nearest land-mask texel for coverage. The RGBA columns are mask bytes before filtering. Independent rays in the running game with the leaves open and closed confirmed the steel at 0.20 m out and bare paving at 0.30 m. Routes exercise the walker with outdoor obstacles and room transitions in both directions from beyond Alumni Lane, both ends of the colonnade and the adjoining bridge door. All eight passed. A pass checks access, not visual foot contact.

## Finish at the crossing

The [5 November 2025 south view](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/133/attachments/370) and [open door](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/132/attachments/369) show staggered rectangular pavers approaching the doors and a thin sill. The [13 November view](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/132/attachments/424) confirms continuous paving along the piers. The [spring 2026 aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44) shows the crossing and route across the green. It cannot resolve the sill height or joint dimensions. Exact real block size and grade remain unknown.

The 4.17 m approach defaults to concrete in the life-centre map generator. The blue mask cuts across the green paver mask at the colonnade. At 3.505 m out, samples along -0.75, 1.538 and 3.5 switch from paver to concrete to paver. The game shows diagonal 405 mm squares through the centre. Six squares span the 2.428 m texture repeat. Adjacent staggered blocks measure 470 by 138 mm in game, ten by twenty per 4.696 by 2.755 m repeat. Both textures use global XZ so neither restarts at the terrain seam.

## Local repair to test

Limit the change to SLC edge 23. Bring the steel top down to the door datum, then give the rendered apron and walker one shared slope from the outer lip to existing grade at 2.5 m. Blend laterally before the returns, preserve their ground contact and check the backing and both leaf sweeps. Use staggered courses along the approach and turn them into the existing colonnade bond at the lawn corners. Clip the finish to the photographed junction. Changing the whole mapped line would also repaint the far side of Alumni Lane. Recheck the two lip samples on all three traces, the tile seam and the eight walks.

## Shared boundaries

The replay reproduces all 103 survey crossings including 21 north, 25 south, 33 west and 24 east. The four owned buildings remain whole. The recorded heights are ground samples, including beneath the west upper link at z = -214.754 and the south creek bridge at x = -267.810. Keep deck, curb and water heights separate. Ring Road curbs 305 and 336 continue from west to south. Strauss Lake crosses both cuts and Laurel Creek crosses south twice. The east cut includes the quad, garden holes and Two Row Path. No mapped cable crosses a cut and no street-plan post falls in the cell or its 2 m margin. Buried services are unknown.
