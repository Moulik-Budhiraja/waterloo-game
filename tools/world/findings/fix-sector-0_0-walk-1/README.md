# Dana Porter approaches

The old audit went straight through the hedge from (19.2, 62.63) to (7.99, 57.74). Turn at the footway crossing (16.68, 62.6), pass between the benches, then turn at (15.31, 54.2). At Physics use (32.09, -55.48) before the canopy. The walker can slide past the support on the old diagonal, but a straight clearance probe hits it at (30.61, -53.39).

Run `node --test tests/porter-approach.test.mjs` for both routes and `node tools/world/findings/fix-sector-0_0-walk-1/audit.mjs` for all measurements. Coordinates are game x and z in metres. Both tests check the walk in each direction and sample the line every 5 cm or less. Restoring the old shortcuts failed both tests. The game geometry is unchanged.

Eight of the original eleven walks pass both ways after correcting the turns. Three hit building walls. Each replacement below passed both ways with a clear line. The last row adds a twelfth walk.

| Entry | Failing waypoint | Use instead |
| --- | --- | --- |
| Graduate House rear | (86.04, 41.49) | From (91.04, 42.8) via (86, 43) and (81, 39) |
| Biology 1 south | (-62.84, -61.59) | (-62.9, -62.9) |
| Biology 1 north | (-86.27, -121.38) | (-86, -125.1) |

All twelve open door centres clear a 29 cm radius over a metre. At the narrowest Physics pair only 11 cm of lateral travel remains each way. Between 24 and 23 cm outside the doors, the visible surface rises 57.5 mm at Porter, 1 mm at the Physics canopy, 144.5 to 145.6 mm at other Physics doors, 147.5 mm at Biology and 149.5 mm at Graduate House. Walking height changes by less than 0.4 mm. The probe takes the highest near-horizontal face within 65 cm above walking height, so it can pick up furniture off the clear line.

The [spring 2026 city aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44) shows a pale bend east of the broad steps and a planted island beside the court. The game follows that bend. Its rough grey deck rises 1.291 m over 17.272 m between silver rails 1.504 m apart on centre. The top tube radius is 44 mm at 1.023 m above the model grade. The deck sits 28 mm above walking height on the lower leg and 28 mm below it on the upper leg. The visible joins rise about 41 and 32 mm. Paver spacing looked consistent through the crossing in both directions. No floating signs or stretched paving stood out in the clear daylight views.

The aerial shows a curved pale walk at Graduate House. The [university guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/graduate-house-gh) identifies a rear ramp. The game shows grass up to a short paved strip and a raised sill. The clear detour crosses grass. Popularity, finishes and rail dimensions cannot be established from the aerial. These measurements describe the game only.

The service junction at (91.04, 42.8) cleared on foot. No street paint vertices appeared within 115 m east or west and 130 m north or south of the origin. The views show decorative pavement markings. No transit lane or track crosses the tested approaches. The previous sector boundary probe found one obstruction in 20 crossings within 2 m of the boundary. The south path near (-73.14, 98.6) clips the Modern Languages wall.
