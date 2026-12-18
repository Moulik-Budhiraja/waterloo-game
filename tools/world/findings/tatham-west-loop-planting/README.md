# West loop at Tatham Centre

[Spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537140,4812932,537190,4812982&bboxSR=26917&imageSR=26917&size=1000,1000&layers=show:44&format=jpg&f=image)
and [summer 2025](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537140,4812932,537190,4812982&bboxSR=26917&imageSR=26917&size=1000,1000&layers=show:43&format=jpg&f=image).
Use the 50 m square north up. Pixel (i,j) is (537140+i/20,4812982-j/20)
in NAD83 UTM 17N. Convert to lon/lat then to ((lon+80.542)×80920,(43.47-lat)×111110).

Matching alternate green-channel pixels by normalized correlation, the summer
image sits right of spring by 10 px at the drive crossing (150,290 to 380,475),
9 px at the stone rows (510,190 to 790,385) and 11 px at the west bend
(314,456 to 429,630). Vertical shifts were −1, +3 and 0 px. Use spring as
the reference and allow about 0.2 m for edge reading and local registration.

At spring row 555 the path spans roughly columns 324–373, x=110.33–112.78
at z≈158. Summer at the same z gives x≈110.85–113.25 before correction.
At z=163 spring spans x≈111.2–113.9 on an oblique cut. The summer crown
near (341,674) after alignment suggests a tree around (111,164), uncertain
by at least a metre. Neither flight fixes the stem or individual roots.

The retained game tree at (112.8,163.3) would stand in that trace. Carry
the mapped garden connection around it about 2.2 m east of the photo at
z=158, hold roughly 2.55 m across the path, then widen into the existing
south transition. The south edge reaches z=170.4 against about 170.3 in
spring. The mulch end follows the existing lot survey at v=43. The real
bed looks narrower. The game lacks the rows of stones in the garden.

The westLoop polygon paints the land tile and half-metre cover. The drive
shader and driveGround use the same two edge lists for precise contact.
After a map rebuild run node --test tests/tatham-*.test.mjs.
