# Waterloo Park creek crossings

The spring 2026 [City of Waterloo orthophoto](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44) shows a brown southeast crossing, a pale southwest crossing and a brown westbound crossing with pale end pads. At 10 cm per pixel the first two exposed bands measure roughly 25 pixels across near midspan. Rail shadows obscure the third edge. The game retains plan widths of 2.48, 2.73 and 3.02 m. Plank spacing, materials, truss details and a straight grade between surveyed landing centres are inferred. The third bridge's pale pads are less distinct in the game.

The terrain test clips each rendered terrain triangle against both triangles of each plank, excluding joints. Positive values mean terrain above wood. Coordinates are east and south in metres.

| Plan width | Previous peak terrain relative to wood | Previous largest absolute walking offset | New largest absolute walking offset |
| --- | --- | --- | --- |
| 2.48 m | +365.8 mm at (376.00, 380.12) | 365.8 mm | 10.002 mm or less at (379.87, 387.50) |
| 2.73 m | +25.6 mm at (516.41, 335.59) | 34.9 mm at (517.02, 336.00) | 10.001 mm or less at (514.22, 335.50) |
| 3.02 m | −12.7 mm at (798.70, 443.30) | 79.7 mm at (794.00, 447.04) | 10.001 mm or less at (792.06, 444.39) |

Every deck now clears terrain by at least 9.998 mm. The largest approach error on the centre and ±0.70 m tracks was 6.1 mm near (368.97, 370.95). The middle crossing's southwest approach passes through the tile boundary at x = 512. The third crossing showed no gray intrusion at (789.93, 446.48), yaw 1.8, pitch 0.12 before or after.

Run `node --test tests/creek-deck.test.mjs tests/park.test.mjs tests/terrain.test.mjs`. The new checks failed on all three original spans. They also reject a synthetic 50 mm peak within a middle plank.

For the animation check, walk both ways at 72 Hz on all three tracks. Every third tick at full walking speed, take the lowest skinned vertex of each stance foot (phase 0 through 0.575) relative to the deck plane, omitting the first and last 0.6 m. The 4,182 samples ranged from −13.4 to +30.4 mm through heel strike and toe-off. The unchanged approach from (364.30, 361.49) toward the first bridge, sampled from 1 m along to 3 m short of the bridge, gave −19.9 to +48.0 mm over 588 samples. These are shoe animation ranges, separate from the 15 mm floor tolerance.
