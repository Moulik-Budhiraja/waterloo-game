# St. Michael's Catholic Church

## Summary

This item replaces a flat grey block at 240 Hemlock Street in Northdale with the real St. Michael's Catholic Church. The building opened in 1965 and has a steep, curved shingle roof, a tall coloured window, fieldstone walls and a low green canopy. It stands on a small lawn between University Avenue West and several student apartment buildings. The player can walk in from either street, enter during church hours and explore the timber-ribbed sanctuary. Doors follow the parish's Mass times, including a Sunday evening student Mass. The site is inside the current playable circle, so every part can be used in the live city.

## References

I looked at the two photographs, the map records and the project files on 24 December 2026. I found no video of the building, so nothing here comes from footage.

### Building

- [Exterior photograph](https://commons.wikimedia.org/wiki/File:St._Michael_Church_-_Waterloo,_ON.jpg) by JFVoll, taken 5 October 2025, CC BY-SA 4.0. The camera was a Sony ILCE-6000 at a 24 mm equivalent focal length, with GPS 43.474440, −80.530020. It shows the front and the University Avenue lawn. It is the main source for shape and colour.
- [Interior photograph](https://commons.wikimedia.org/wiki/File:St._Michael_Church_Interior_-_Waterloo,_ON.jpg) by JFVoll, taken 12 November 2023, CC BY-SA 4.0, at a 27 mm equivalent, with GPS 43.474609, −80.530540. It looks from the middle of the nave to the altar. It is the only interior source.
- [OpenStreetMap way 43250651](https://www.openstreetmap.org/way/43250651), version 15, 25 January 2026, [ODbL](https://www.openstreetmap.org/copyright). It gives the outline, address, two entrances, one storey and stone walls.
- [Wikidata Q131193654](https://www.wikidata.org/wiki/Q131193654) gives a 1965 start. It also calls the style Neo-Gothic. The photographs show a modern building, so ignore that label.

### Parish

- [GCatholic](https://gcatholic.org/churches/canada-ontario/10375), updated 9 November 2026: parish founded in 1962, Diocese of Hamilton, served by the Resurrectionists.
- [Parish Mass page](https://www.stmichaelw.ca/mass-times), [parish weekly page](https://stmichaelw.ca/weekly-mass-intentions) and [parish history](https://stmichaelw.ca/about-us). These sites refused my requests, so I read search summaries only. The summaries give the service and office times used below, a sod turning on 7 June 1964 and an opening on 21 February 1965.
- [Waterloo Public Library record](https://images.ourontario.ca/waterloo/29663/data), also read only as a search summary: built in 1964, opened in February 1965.

### Project files

- `public/assets/campus.json` holds block 43250651, the walks, trees, streets and parking. `public/assets/ground.bin` holds the ground heights.
- `tools/things/landmark-register/city.json` holds this item's register row.
- The five dependency specs, and `design/specs/places-of-worship.md` for shared pews, church hours and block replacement.

### Limits of the evidence

I found no measured drawing, floor plan, seat count, height, architect or picture of the sides, rear, entrance hall, offices, hall or washrooms. Values below are marked as mapped, derived from a photograph or chosen. The two Commons photographs are reference only and must never be pasted into a texture.

## Player experience

The player walks along University Avenue on an October afternoon. Between the apartment towers a dark roof sweeps up from low eaves to a sharp point with a white cross on it. A concrete wall at the lawn edge has gold letters. A walk climbs gently to a deep porch held up by rough stone pillars, with bright flowers between them.

On Sunday evening, the tall front window glows from inside. The player opens a wooden door, crosses a plain entrance hall and enters the nave. Dark ribs curve down on both sides like an upturned boat. Rows of dark pews face a deep blue panel, a carved figure of Christ on a wooden cross and a stone altar. The player can sit, walk the aisles, look closely at the statues or leave. Nothing asks the player to pray, and no message explains what to do.

On Monday the front door does not open. From Hemlock Street the player sees another side of the same place: a small side door, the church car park and tall student buildings on nearly every side. The church feels low, dark and textured beside their flat brick and glass.

## Behaviour and numbers

### Site frame

All parts share one frame. Its origin is the middle of the mapped front edge, at east 940.42, south −493.39. The value `u` is metres to the right of a person facing the church, and `v` is metres into the site.

- East = 940.42 + 0.88177 u − 0.47168 v.
- South = −493.39 − 0.47168 u − 0.88177 v.
- A player facing the church from the front has yaw 0.4912 radians.
- Church floor level, F, is 10.46 m. That is the ground height in `ground.bin` at the main entrance, (940.42, −493.40).

The church has a Hemlock Street address, but its front faces University Avenue. Hemlock Street passes on the player's left. Keep the address and the direction separate.

| Part | u | v | Basis |
| --- | --- | --- | --- |
| Porch canopy | −7.14 to 7.14 | 0 to 3.36 | mapped, 14.29 m wide |
| Front wall ends | ±13.35 | 4.66 | mapped |
| Nave rear corners | ±9.49 | 32.86 | mapped, so the nave narrows |
| Left arm, Hemlock side | −14.61 to −9.4 | 33.5 to 48.7 | mapped |
| Right arm | 9.4 to 16.8 | 32.9 to 46.7 | mapped, widest at v = 37.5 to 41.0 |
| Sanctuary end wall | −3.8 to 5.8 | 45.29 | mapped, 9.6 m wide |
| Rear wing, link | −9.4 to −3.8 | 45.3 to 52.8 | mapped |
| Rear wing, middle | −12.8 to 0.9 | 52.8 to 68.6 | mapped |
| Rear wing, end | −10.7 to 1.6 | 68.6 to 83.3 | mapped |
| Main entrance | 0 | 0 | mapped, node 12808882145 |
| Side entrance | −13.97 | 38.36 | mapped, node 4278558036 |

The outline covers 1,529.7 m². Use it exactly for walls that touch the ground, except across the open porch. The mapped main entrance node lies on the porch edge at v = 0. The front doors themselves stand at v = 3.57, in the wall behind the porch.

### Heights

The game now draws the church 6.34 m high, measured from the block's base of 9.96 m and not from F. This is far too low. I solved one camera for the exterior photograph from the mapped porch and wall corners and the picture's 1,280 pixel focal length at 1,920 pixels wide. The solved camera is at (959.6, −489.2), about 10.7 m from the photograph's GPS point. Every point I could see clearly fits within 30 pixels. The far right eave is hidden by a tree and was not used as a control.

Eye height is taken as 1.60 m above game ground, 9.25 m, so the eye is at 10.85 m. The solved porch ceiling was then 2.16 m above F. I raised every height by 0.34 m so that people have 2.50 m under the canopy. This shift is chosen and is inside the expected error of 1.0 m.

| Feature | Height above F |
| --- | --- |
| Porch ceiling | 2.50 m |
| Top of canopy | 3.34 m |
| Roof edge at front corners | 3.9 m |
| Front window sill and top | 4.2 m and 13.5 m |
| Roof point and ridge | 15.7 m |
| Top of cross | 17.8 m |
| Top of rear chimney | 16.0 m |

The ridge is level: seven points read along the roof's skyline stay between 15.2 and 16.4 m from v = 2 to v = 47.

The two sides of the roof edge gave slightly different curves, up to 2.6 m apart in the steep part. Use their average on both sides:

| u from centre at the front | 0 | 2.2 | 4.5 | 6.7 | 10.75 | 13.95 |
| --- | --- | --- | --- | --- | --- | --- |
| Roof height above F | 15.7 | 12.2 | 8.9 | 6.5 | 4.05 | 3.9 |

Join the points with one smooth curve that always gets flatter toward the eave. Never draw straight segments that the player can count.

Mark all these heights as schematic class C evidence, with 1.00 m allowed error. In milestone 1, repeat the camera solution at full image size with at least eight points. If a point differs from the table by more than 1.00 m, update the table and keep both values in the evidence file. A measured drawing replaces both.

### Roof, walls and front

- **Plan of the roof.** The roof point stands forward at v = 2.2, and the front edge runs back to v = 4.7 at each corner. The edge is a pale metal strip 0.35 m deep. The underside is reddish-brown boards.
- **Along the nave.** The outer half width is 13.95 m at v = 4.66 and 10.09 m at v = 32.86, which is the wall plus a 0.60 m overhang. Scale the curve's `u` values by that width divided by 13.95. The eave and ridge keep their heights. Behind v = 32.86, keep the last scale and cut the roof at the sanctuary walls. The overhang is chosen.
- **Check inside.** The cut curve is about 6.5 m high at u = 4.8, the end wall's corner. Less 0.30 m of roof depth, this gives 6.2 m. The interior photograph gives about 6.8 m at the same corner, so the two pictures agree within 1.0 m.
- **Front window.** It stands at v = 3.57, is 4.6 m wide at the sill and follows the roof to a point. Dark metal bars split it into four uneven columns and six rows of panes. Its leaded coloured glass sits behind clear outer glass. The original picture must suggest a tall robed figure with wings and pale mountain shapes, but it must not trace the photograph.
- **Beside the window.** Plum-brown metal boards run diagonally, rising toward the window. Beyond them is stone.
- **Stone.** Large rounded fieldstones, 0.15 to 0.60 m across, in pink, grey and charcoal with raised pale mortar. These sizes are derived by eye from the pillar width.
- **Narrow windows.** Each front stone wall has three windows, 1.10 m apart. Each is 2.2 m high, 0.28 m wide at the top and 0.50 m at the bottom, with a rough concrete cap. The sizes are derived from the photograph.
- **Porch.** Four stone pillars, each 1.30 m square, stand at u = ±6.4 and ±2.4, centred at v = 0.75. That line is chosen. It leaves 3.35 − 1.40 = 1.95 m between the pillars and the front wall. The middle opening is 3.50 m wide and the two beside it are 2.70 m wide. The canopy needs its own ceiling collision at 2.50 m. Around the top is a sloping green metal band with ribs every 0.65 m and a dark cap. Five small square lamps sit under its front edge, chosen because at least three are visible and the ribs hide the rest.
- **Front doors.** Two pairs of varnished wood doors stand in the front wall at v = 3.57, u = ±1.6. Each pair is 1.80 m wide and 2.10 m high with one narrow dark pane. The photograph shows wood doors in shade, but not their size. The number and size are chosen. Each pair spans 0.70 to 2.50 m from the centre, so its outer 0.75 m stands behind a pillar when seen straight on. The 1.40 m of wall between the pairs is solid, so a person walking straight up the centre must step aside to a door.
- **Sides and rear.** No photograph shows them. Continue the stone. Repeat one group of three narrow windows in each 6.0 m bay, chosen to match the front. The arms and rear wing have flat roofs 3.6 m above F, chosen to stay under the eaves and match the single mapped storey. The brick chimney is 0.90 m square at u = 0, v = 45.9. Its position is derived from the skyline view. That point is outside the mapped outline, in the notch behind the end wall. The chimney therefore stands against the outside of the wall, reaches down to the ground at about 9.07 m and has its own collision. Mark these parts inferred.
- **Cross.** A plain white cross, 2.1 m of it above the roof point, with a smaller length running down inside the gable.

### Ground, lawn and signs

The ground at the front is close to F. At the right corner it is 9.08 m, and beside the right arm it is about 8.6 m. The lowest point on the outline is 8.38 m, at the rear corner of the right arm, (13.37, 46.70) in the site frame. The building shows 10.46 − 8.38 = 2.08 m more wall there. Outside the walls keep the existing ground.

- **Floor.** Inside the outline, lower the drawn ground wherever it is above F − 0.10 m, since today it reaches 10.63 m at the front left of the nave and 10.86 m at the rear left of the site. Leave lower ground as it is. The raw ground is 9.74 m at P6, 9.80 m at P7 and 9.52 m at P8, so the level floor at F stands above open space across most of the nave. Reach the full cut 0.30 m inside the outline, a chosen distance that hides the cut behind the wall. Add a level floor at F.
- **Porch edges.** The porch floor is also at F. Its front right corner is 0.33 m above the lawn and its right rear corner is 0.56 m above it. Close those sides with a stone face to the ground, and put the black railing along the right side except at the stair opening. Slope only the last 0.50 m of ground at the side door, which is 0.05 m above F.
- **Main walk.** Keep the mapped walk from (945.68, −483.43) to the door, 3.71 m wide. It rises from 9.83 to 10.46 m in 11.27 m, a slope of 5.6%. Keep the two other mapped walks to Hemlock Street.
- **Outside stair.** A railed concrete stair runs down along the front right wall from u = 7.5 to u = 12.0. It starts from a landing level with the porch floor, joined to the porch's right side at u = 7.13. It has eight 0.17 m risers and 0.30 m treads and ends at a closed lower door. The seven treads take 2.10 m, and the rest of the 4.50 m is the two landings. The photograph shows the stair and black railing. The count and the closed door are chosen from the 1.38 m drop between F and the corner: 8 × 0.17 = 1.36 m.
- **Sign wall.** A grey concrete wall starts at u = 13.4, v = −7.0 and runs toward u = 17.3, v = −3.9, a length of 5.0 m. Its top is 0.2 m above F, about 1.3 m above the ground. The start and height are derived, and the length is chosen. Raised gold letters read "ST. MICHAEL R.C. CHURCH", with a small sun symbol before them. The photograph stops during "R.C.", so the last word is inferred.
- **Outreach pole.** A square brown post, 0.20 m wide and 3.7 m tall, stands at u = 4.1, v = −4.0. White letters read down one face: "NOTRE DAME CHILDREN OUTREACH · KENYA". It has red and white bands near the top, and yellow, green, red and black bands near the foot.
- **Beds.** Put low shrubs, hostas and purple and white flowers between the walk and pillars. Follow the season service.
- **Trees.** Keep the mapped trees. The one at (918, −498) stands in front of the left wall and the one at (940, −524) beside the right wall.

### Student housing around the church

The wish asks for a church surrounded by student housing. The player must see this from the site. These buildings already stand on the map and stay where they are:

| Building | Block | Size | Distance from (920, −515) |
| --- | --- | --- | --- |
| Brick apartments, number 86 | 438272088 | 6 storeys | 54 m |
| Apartment tower | 438272087 | 12 storeys, 39.7 m | 104 m |
| Apartment tower | 438272086 | 12 storeys, 39.2 m | 107 m |
| Sage 6 | 563363874 | 6 storeys | 116 m |

Keep the houses 219960285 and 219960286 and the church car park, way 431328113, behind the rear wing. This item does not remodel its neighbours. It protects the gaps between them and checks that they remain visible at every detail level.

### Entrance hall, nave and sanctuary

- **Entrance hall.** It runs from the inside of the front wall to v = 8.8. The front wall is 0.50 m thick, so the hall starts at v = 4.07 at the centre and v = 5.16 at the ends. No picture shows it. Make it plain cream walls, grey tile and one bulletin board without readable notices. Two pairs of open wood doors lead on at u = ±1.6, each 1.80 m wide. Mark everything inferred.
- **Nave size.** The floor runs from v = 9.0 to 33.5. Clear half width is the outer half width less a chosen 0.50 m wall.
- **Pews.** Use the shared kit's 0.914 m row pitch, 0.508 m seat and 0.45 m seat height. The centre aisle is 2.60 m wide. The photograph gives 2.7 m if its eye height was 1.6 m. Side aisles are 0.95 m, chosen to pass a wheelchair.
- **Rows.** There are 23 rows from v = 10.5 to 31.52. Pew length is clear half width − 0.95 − 1.30, measured at the narrower end of the row. The first row has floor(9.67 ÷ 0.508) = 19 seats a side, and the last has 13.
- **Seats.** The rows hold 19, 18 × 4, 17 × 4, 16 × 4, 15 × 4, 14 × 4 and 13 × 2 seats a side. That is 19 + 72 + 68 + 64 + 60 + 56 + 26 = 365 a side, or 730.
- **Wheelchair places.** Leave four places of 0.90 by 1.50 m in the rear row, one at each pew end. Each removes two seats, so the final count is 722. This is derived and is not a published capacity. Each place reaches 0.586 m into the 1.50 m cross aisle, which leaves 0.914 m.
- **Ceiling.** Brown horizontal slats, 0.06 m high at a 0.10 m pitch, follow the roof curve 0.30 m below it. Dark curved beams, 0.35 m wide and 0.60 m deep, stand at v = 9, 15, 21, 27 and 33. The photograph shows at least three pairs. The spacing and sizes are chosen.
- **Platform.** Four 0.17 m risers and three 0.35 m treads lead up from v = 33.5 to a level 0.68 m above the floor. The riser count is from the photograph, and the sizes are chosen to keep a safe step.
- **End wall.** The mapped wall is 9.6 m wide. In the photograph it is 570 pixels wide with a 1,440 pixel focal length, so the camera stood 9.6 × 1,440 ÷ 570 = 24.3 m away. That puts it at v = 21.0. Its GPS point gives v = 22.7, which supports the scale.
- **Blue panel.** A woven-looking deep blue panel, 3.0 m wide, rises to the ceiling between grey-violet strips that make it 4.8 m wide in all. Cream walls stand on both sides, with a wood panel 1.7 m high along the bottom.
- **Figure and altar.** A robed wooden figure of Christ with open arms stands before a plain wooden cross 3.0 m wide. The top of the cross is 5.6 m above the nave floor. The altar at v = 40 is 1.65 m wide and 0.95 m high, with a wood top on dark stone sides.
- **Left side.** Make a wood chair with a high back, a small black stool, and a gold tabernacle with a pointed lid before tall wood panels. A small red lamp hangs beside it.
- **Right side.** Make a dark stone reading desk with a framed icon and a short railing, a Canadian flag, a bracket with two carved figures, and a grand piano under a quilted black cover.
- **Banners and candles.** Two green banners, 1.08 by 3.4 m, hang beside the blue panel. Six candles stand near the altar.
- **Floor.** Pale grey tile with a dark centre strip and two diamond patterns. Leave out the blue footprint stickers, because they are likely temporary distancing marks.
- **Rear of the nave.** No picture shows it. Build the doors, a plain wall and the inside of the coloured window above. Do not add a loft, organ or confessional.

### Room access

| Space | State |
| --- | --- |
| Porch, lawn and walks | public at all times |
| Entrance hall and nave | public during church hours |
| Altar platform | staff during a service, otherwise physically open |
| Side door lobby, 3.0 by 3.0 m | public during office hours, inner doors closed, asked for as route `side-lobby` |
| Offices, rear wing, lower level, rooms beside the sanctuary | closed, no floor plan found |

A search summary says that the staff offices and board room are barrier-free and that the Parish Centre has a kitchen. That proves the rooms exist but not where they are. Keep their doors closed and do not create a guessed plan.

### Hours

Times are local. Unlock 30 minutes before the first service and lock 45 minutes after the last, as in `places-of-worship`. Saturday and Sunday Masses last 60 minutes. Weekday Masses last 30 minutes, because Tuesday prayer begins at 19:30 after the 19:00 Mass.

| Day | Services | Church open |
| --- | --- | --- |
| Monday | none | closed |
| Tuesday | confession 18:15, Mass 19:00, adoration 19:30 to 20:30 | 17:45 to 21:15 |
| Wednesday and Thursday | Mass 12:15 | 11:45 to 13:30 |
| Friday | Mass 8:00, confession 8:30 to 9:00 | 7:30 to 9:45 |
| Saturday | confession 16:00 to 16:45, Mass 17:00 | 15:30 to 18:45 |
| Sunday, first period | Mass 9:00 and 11:00 | 8:30 to 12:45 |
| Sunday, second period | confession 18:15, student Mass 19:00 | 17:45 to 20:45 |

The side lobby is open Monday to Friday from 9:00 to 16:30, the listed parish office hours. I read all these times in search summaries without a document date, so store them as `summary` evidence. Milestone 1 must try the parish pages again and record the newer result. No holiday schedule was found. Use the weekly times on holidays, marked `inferred`.

The register now says Sunday 9:00 to 11:00, copied from another church. These sourced times replace it through this `opening_hours` tag on the register row, which the register already reads before its default:

`Tu 17:45-21:15; We-Th 11:45-13:30; Fr 07:30-09:45; Sa 15:30-18:45; Su 08:30-12:45,17:45-20:45`

The register labels any tag as an OpenStreetMap source and no longer marks the hours as inferred. This item's `evidence.json` must therefore record that the tag came from search summaries.

### People, light and sound

- **People.** `worship-and-congregations` owns attendance. Until it is installed, bring in up to 40 existing residents on Saturday and Sunday and 12 on weekdays. On mobile the first limit is 20. These limits are chosen so that a service is not empty. They count everybody drawn for the church, walking or seated, because `src/crowd.ts` draws at most 43 people on desktop and 26 on mobile, less those reserved by other features. When fewer places are free, bring fewer people. At 19:00 on Sunday choose residents aged 18 to 25 first. They walk in during the 20 minutes before Mass and leave during the 10 minutes after it.
- **Lights.** Two rows of hanging lamps and small angled spots light the nave at 3,000 K. Lamps are on while the church is open. The red lamp stays on. Porch lamps run from sunset to sunrise. The colour and the schedules are chosen.
- **What residents can see.** The church is not a `Room`, so `perception` uses daylight for a person inside it, halved in shadow, and ignores the nave lamps. After dark a resident in the nave can then see only movement within 4 m. Accept this limit. No rule or check in this item depends on a resident seeing something indoors.
- **Glass.** At night, the front window glows outside only when nave lamps are on. By day it puts soft colour on the rear floor when the sun is high enough. The front faces roughly south-south-east, so this happens in the morning and around noon.
- **Sound.** Play original quiet piano music during Mass, because the photograph shows a piano. Speech is a low, unclear murmur. No source mentions a bell, so ring none. The empty nave has a chosen reverberation time of 1.8 seconds, reduced to 1.6 seconds with 40 people. Use 1.8 seconds below 20 people and 1.6 seconds from 20 upward, a chosen single step, because an audio profile cannot be changed in place.

### Budgets

| Group | Triangles at levels 0, 1, 2 | Draws at levels 0, 1, 2 |
| --- | --- | --- |
| Church exterior | 96,000 / 24,000 / 6,000 | 24 / 12 / 6 |
| Hall, nave and sanctuary | 160,000 / 40,000 / 10,000 | 64 / 24 / 8 |
| Lawn, stair, signs and pole | 24,000 / 6,000 / 1,500 | 8 / 4 / 2 |

The first two rows use the limits in `places-of-worship`. The third is chosen. The largest view is 96,000 + 160,000 + 24,000 = 280,000 triangles and 24 + 64 + 8 = 96 draws, below the ceiling of 448,000 and 384 in `landmark-interior-standard`. Residents and trees use their own budgets.

One pipeline asset of class `section` may hold 32,000 triangles at level 0, 8,000 at level 1 and 2,000 at level 2. The exterior therefore needs at least 3 sections, the interior 5 and the grounds 1.

These are design limits, and nothing has been timed or measured for this site. The `performance-budget` service has no calibrated limits until a session records them. Milestone 2 must first record frame time, draws and texture memory at P1 and P2 with the old block, and store them as the baseline. The 4 ms preparation limit in check 17 is chosen, not timed.

Use one 2,048 pixel compressed three-map set for the exterior, one for the interior and one 1,024 pixel set for the grounds: 2 × 16.777296 + 4.194384 = 37.748976 MB. The present loader cannot read compressed textures, so this total holds only after milestone 2 adds that support.

The church must now show in the distance. This item draws its own level 2 to 800 m and adds no part to the shared skyline. The range matches what `src/city-skyline.ts` would give a block of this size: the roof top is 26.16 − 9.96 = 16.2 m above the base and the longer side is 84.98 m, so 582 + 16.2 × 10.6 + 84.98 × 0.54 = 799.6 m.

## States and edge cases

- **Locked with the player inside.** Outside handles lock. Every inside handle still works. Lamps dim to half for 60 seconds and then turn off, chosen as a clear warning.
- **Two Sunday Masses.** The first period is continuous. Doors must not lock between 10:00 and 11:00.
- **Time skip.** Set doors, lamps, music and people from the new time. Do not replay old arrivals.
- **Closed door used.** The handle moves slightly and stops. No message or map marker appears.
- **Seat conflict.** A resident walking to a seat that the player has taken uses the next free one. The player cannot take a seat within 0.494 m of a person, because the existing sit action in `src/life.ts` refuses it. Keep that rule.
- **Panic or fire.** The game has no building evacuation or fire event today. This item supplies `evacuate(reason)`. People leave by every open door. The service stops and does not restart before the next listed service. Until another item calls it, only the capture adapter does. `crowd.flee` still handles one frightened person at a time, and a person it has claimed is not given a seat again during that service.
- **Broken glass.** This item registers each pane once with `damage-model` under a fixed key. `damage-model` stores the exact pane. The hole stays after reload and does not change nearby panes.
- **Failed exterior load.** Keep the old block, its walls and its rigid body. Never show both buildings, and never remove collision first.
- **Failed interior load.** Keep the outside complete and the nave doors closed. Retry after 10 seconds or when the player returns.
- **Late result.** Discard a loaded part that belongs to an older revision.
- **Player inside during replacement.** Delay the change until every player and vehicle is at least 5 m outside the outline, a chosen clearance.
- **Lower ground.** The right wall must reach the ground everywhere and show no gap under the building.
- **Rain and snow.** Snow slides from the steep upper roof and rests near the flatter eaves. None appears under the porch or indoors, and no rain falls there. This needs the shelter link described under Interfaces.
- **Closure phase.** When `landmark-register` closes the site, stop services and lock the outside. Keep the building.
- **Missing dependency.** The fallbacks in the next section apply. A name in `requires` that is not installed stops the loader, and an error thrown in `setup` stops every feature and the map. Load files after `setup` returns, and catch every failure of a file, a registration or an attachment inside this item. After a caught failure, release what that step registered, keep the old block or the closed doors, and write one console error.
- **Restart or reload.** Doors and broken panes are saved by their own services. Bookings are saved by this item as owner, start and end. The feature needs `version`, `accepts` and a `save()` that returns them, and it calls `ctx.checkpoint()` after each change. The release function does not survive a reload, so `reserve` called again with the same owner and times returns a new release function for the saved booking. Hours, lamps, music and people are worked out again from the clock. Register bindings and pane registrations are not saved, so make them again at every setup.

## Interfaces

Runtime code goes in `src/things/st-michaels-catholic-church/`. Blender recipes, evidence and commands go in `tools/things/st-michaels-catholic-church/`. Exports go in `public/assets/things/st-michaels-catholic-church/`. `thing.ts` exports `setup(ctx)` and releases everything through `ctx.onCleanup`. List only installed features in `requires`, because one missing name stops the loader.

### Data and commands

Keep `site.json`, `services.json`, `evidence.json` and `interior/plan.json`. Each value stores its source, date, evidence class, status and error. Provide `node tools/things/st-michaels-catholic-church/church.mjs check|build|services --date DATE`. `check` tests the outline, seats, doors, hours, licences and budgets. `build` calls the asset commands. `services` prints the open periods for one date.

### Test adapter

The capture harness starts a case at `when`, pins the clock there, and has no fields for wind, people or this item's state. Milestone 1 registers one adapter, `registerCapture('st-michaels-catholic-church', …)`, with `prepare`, `ready`, `target`, `observe` and `dispose`. It works only in capture and `?qa` runs. It rejects an unknown setting with an error. Each milestone adds its own settings:

| Setting | Milestone | Effect |
| --- | --- | --- |
| `review` | 1 | shows or hides the plain massing; from milestone 4 it can also unlock the doors |
| `clock` | 1 | `run` calls `clockQA(ctx.city).unpin()` after the case has settled, so 60 ticks pass as one game second |
| `fail` | 2 | makes one named file fail, wait 10 seconds or return an old revision |
| `detail` | 2 | forces full detail or the normal choice |
| `people`, `owner`, `panic` | 5 | fixes who attends and where, adds a test owner, calls `evacuate` |

`observe` returns the door, lamp, service, swap and room states, resident IDs and drawn costs. Snow and wind come from the existing adapters `surface-weather-layer`, `weather-system` and `wind-field`.

### Existing systems

- **`landmark-register`.** Keep row `st-michaels-catholic-church` and both entrances. In `tools/things/landmark-register/city.mjs`, `policy()` gives every place of worship the service `worship`, the role `caretaker` and `Su 09:00-11:00`. `hours()` prefers the row's `opening_hours` tag when it can read it. Put the tag given under Hours in this row, rebuild the data and update `tools/things/landmark-register/city.test.mjs`. A second file with that name in `tests/` tests something else. Runtime `change` accepts only phase, close and clear, so it cannot fix hours. Ask with `status('st-michaels-catholic-church', 'worship', t)` and `access(place, route, actor, t)`.
  - `expand()` makes the whole floor one public zone, so the register alone cannot separate the side lobby. In milestone 5 call `attach(provider, version, bindings)` with version 1 and two bindings for a service `parish-office`, both Monday to Friday 9:00 to 16:30. One has no route and carries the posted hours. The other has `route: 'side-lobby'` and `entrance: 4278558036`. A bad binding throws, so catch it and leave the side door locked.
  - `subscribe(filter, listener)` runs inside the clock's own update, and a slow listener delays every other one. The listener may only set a flag. Do the work in this item's next `update`.
- **`game-clock`.** `service.now()` gives the instant and `subscribe` reports changes. Do not read `Date.now`.
- **`asset-pipeline`.** Build with `asset.mjs build` and `check`. Load with `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor`. Split the nave roof and walls into bays within the 32,000 triangle limit. The current loader has no compressed texture support, so use the one delivered by an earlier landmark or add it in milestone 2.
- **`material-library`.** Use wood, metals, glass, concrete, brick and fabric through `bind`. There is no stone family. Register fieldstone, dark altar stone, floor tile and brown shingles as named finishes with `registerFinish(id, parent, overrides)`, using concrete as the parent. It throws on a repeated ID or an unknown parent, and it cannot carry a pattern, so stones, tiles and shingle tabs come from geometry and this item's own texture maps. `bind` needs an open `openMaterials` lease.
- **`level-of-detail`.** Register the roof, walls, window, porch and grounds with `registerPart`, and the doors and clear glass with `registerOpening`. Request the interior by 74 m and have it ready by 60 m.
- **`landmark-interior-standard`.** It has a spec but no installed code. Use its plan format now. If its loader is missing in milestone 4, use a small loader here that reads the same file. Delete that loader when the standard takes over. Never set `visit` on this block while the small loader is in use. `visit` makes `src/interiors.ts` build a generic `Room`, makes `planEntries` add its own doors, and makes `Plan.floor` return 9.96 m, which is 0.50 m below F. `tests/city.test.mjs` also fails when a city block has `visit`. The interior is instead part of the street world, with this item's own floor, walls and ceiling.
- **`places-of-worship`.** It has a spec but no installed code. Use its pew kit and service rules when built. Otherwise make only the pew needed here, with the same sizes and names.
- **Doors.** `exterior-door-family` accepts only the fixed sizes in `select()` in `src/things/exterior-door-family/fit.ts`, and throws `Unready or unsafe reservation` for any other opening. It has no 1.80 by 2.10 m wood pair. Milestone 2 adds that stock size and its door asset there, and draws the doors shut and locked. Then `bind(owner, revision, records)` places them. It loads all records or none, and each revision must be higher than the last. Milestone 4 gives the review mode an unlock control. Milestone 5 answers `authorize(actor, side)` from the register for the outside, which is side above 0. The inside is always allowed. The door family saves door positions itself.
- **Signs.** Model the sign and pole letters as geometry. The owner list in `src/things/sign-face-generator/owners.ts` is closed, so this avoids editing it.
- **Seats.** The sit action exists in `src/life.ts` through `Activity` points with a `seat`. Give it this item's seats in milestone 4. Do not write a second sit action.
- **`damage-model`.** Register each pane with `registerPart(definition, {clear, project})`, as `src/things/exterior-door-family/damage.ts` does. Only panes of ordinary buildings and rooms are registered automatically.
- **`audio-system`.** Use `profile(owner, key, contains, {delay, decay, wet, priority})` for the echo and `register(owner, key, source)` for music and murmur. To change the echo, release the profile and register it again.
- **`night-light-rendering`.** `register(owner)` returns `replace(revision, records)`, `patch` and `dispose`. Each revision must be higher than the last.
- **`navigation`.** `registerNetwork(owner, batch)` adds the routes inside, and `registerGate` closes them with the doors. Its clearance test reads `Plan.floor`, `Physics.blocked` and `Physics.roof`, so indoor routes work only after this item's floor, walls and ceiling are in those three.
- **`weather-system`.** Rain and snow are stopped by a depth picture of a fixed set of scene groups, made in `src/shelter.ts`. A new group outside that set gives no shelter. Milestone 2 adds the exterior group to the set, `worlds.get(ctx.city).groups` in `src/things/environment-state/geometry.ts`, removes it on cleanup, and forces one `Shelter.update` after the swap, because that picture otherwise changes only when the camera has moved 13 m.
- **`interaction-arbitration`.** E uses doors and seats. Left click punches or uses the held item.
- **Residents.** `src/crowd.ts` has no source for a building that is not a `Room`. Milestone 5 adds one small general source that gives the crowd numeric city IDs, places and the `seated` action, inside the crowd's own limit. `resident-model` profiles hold an `age` in years, which the Sunday evening choice uses. People made outside that list could not be talked to.

### Replacing the current block

`src/buildings.ts` draws block 43250651 through `citySkin`. `lobbyDoor` in `src/city-entries.ts` adds a 3.50 m wide door face at its front point. `src/physics.ts` adds its wall lines, and the rigid-body copy comes from the same data. At 6.34 m it is below the 12 m limit in `src/city-skyline.ts`, so it has no skyline part. A code search found no file that names this block.

No hook can hide one block today. `places-of-worship` plans one for First Baptist. Use it if it exists. Otherwise milestone 2 adds one general hook that hides the drawing, wall lines and rigid body in the same update and returns a rollback function. The drawing is in `Architecture.live`, the walls come from `shells()` in `src/physics.ts`, and the rigid body goes through `solver.replaceWorld(id)`, which returns its own release function and throws `already replaced` when called twice. `places-of-worship` can then use the same hook. `plan.at` must keep returning the block, because that is what keeps grass and street objects out of it.

The present walls follow the whole outline from 15 m below the base to 1.7 m above the top, so the porch is solid today. This item supplies new wall lines that leave the porch open, go round the pillars and chimney, and leave gaps only at the doors. `Physics.roof` reads a fixed list of places, so the hook must also accept this item's canopy and nave ceiling.

Keep the block record in `campus.json` unchanged, because address search, routes and the map read it. Keep its height at 6.34 m as well. A greater height would make the fallback grey block 16 m tall, add a second distant shape through `src/city-skyline.ts`, and be lost at the next run of `tools/map.mjs`, which writes the file. Milestone 2 lists every other reader of the block height, starting with `src/aerial.ts`, and reports those that still see 6.34 m. Delete no code, since the shared functions still draw other buildings.

The floor also needs a small hook. `auto-repair-and-tire-shops` specifies `slabs`, a list of floor shapes read by `Plan.floor`, but no code has it yet. Use it if installed. Otherwise milestone 2 adds it for the porch, landing and stair, and milestone 4 adds the inside floor.

Lower the drawn ground with a `Grade` record in `src/height.ts`, which holds `box`, `at(x, z, y)` and `fine(x, z)`. Add it to the one list passed to `terrain.grade` in the `Plan` constructor, because each call to that function replaces every earlier grade. `at` returns the smaller of y and F − 0.10 m inside the cut and returns y unchanged everywhere else. This grade is part of the loaded map and is not undone by the rollback. If the exterior fails, the old block's walls still cover the cut.

### Hooks for other items

None of these exists today. Milestone 4 delivers the seat functions and milestone 5 the rest. Each throws an error that names the bad value when it receives an unknown owner, kind, time or count.

- `serviceAt(instant)` and `nextServices(instant, count)` return the service, start, end and evidence state. The count is 1 to 50, chosen to bound a request.
- `seats()` and `accessiblePlaces()` return fixed names, positions and routes.
- `reserve(owner, start, end)` books the nave for a wedding, funeral or event. It rejects an overlap with a service period and returns a release function.
- `claimCongregation(owner)` hands attendance to `worship-and-congregations`. The fallback stops in the same update.
- `evacuate(reason)` empties the building and stops the service, as described under States.
- `subscribe(listener)` reports door, service and room changes. It delivers them in this item's own `update`, one listener at a time, and a listener that throws does not stop the others.

The expected users are `worship-and-congregations`, `social-religious-services`, `social-weddings` and `social-funerals`.

## Coverage

| Wishlist words | Delivered by |
| --- | --- |
| The Catholic church | Exterior in milestone 2, sanctuary in milestone 4 and real services in milestone 5 |
| 240 Hemlock Street | Milestone 1 address, both entrances and the site frame; milestone 3 walks to Hemlock Street |
| In Northdale | Milestones 2 and 3 in the live city, at the mapped position |
| Surrounded by student housing | Milestone 3 view checks for four named buildings; milestone 5 repeats them at every detail level |

Milestone 5 finishes the coverage. Its report must list the closed rooms and every inferred part.

## Art direction

The building should feel heavy, handmade and warm, and a little worn. It is an ordinary parish from 1965, not a Gothic church and not a ruin. The roof curve is the most important shape. It must read clearly from University Avenue, from Hemlock Street and at the lowest detail level.

| Surface | sRGB start | Note |
| --- | --- | --- |
| Roof shingles | #4A3B31 | mixed browns, small tabs |
| Roof edge | #C9CCCB | pale metal, slightly stained |
| Roof underside | #7A4A3A | reddish boards |
| Diagonal boards | #4B2E31 | plum brown |
| Canopy band | #5E8A72 | chalky green, uneven fading |
| Fieldstone | #A58479, #7E7B78, #3E3F43 | pink, grey and charcoal mixed |
| Mortar | #B9B2A6 | raised joints |
| Doors and sanctuary wood | #8A4B25 | clear varnish |
| Ceiling slats | #5A4A3E | matt |
| Pews | #2A1B15 | glossy tops, worn ends |
| Plaster | #D8CDB8 | warm cream |
| Blue panel | #1B2F8F | darker streaks from top to bottom |
| Altar stone | #4A4C55 | blue grey |

I chose these colours by eye from two photographs. Adjust them beside the material library's reference board, not from one sunlit pixel.

Each fieldstone needs its own rounded shape near the player. A flat stone picture on the pillars is not enough. Keep the ribs on the green band and the diagonal joints as real geometry at level 0. Avoid visible repeats on the roof.

Make original statues, icon, banners, coloured glass and tabernacle. Keep the place, size and general subject seen in the photographs, but do not trace them. The banners are green in ordinary weeks, as photographed. Leave out hymn numbers and private notices.

Inside, let the ceiling stay dark while light falls on the altar and pews. Avoid fog, strong light shafts and gold glow.

## Milestones

```json
[
  {
    "title": "Record the church, its real hours and a review model",
    "goal": "Correct the register's hours, store all evidence, refit both photographs, add the test adapter and show plain massing at the true position in a review mode."
  },
  {
    "title": "Replace the grey block with the complete exterior",
    "goal": "Record the performance baseline, then finish the curved roof, coloured window, stone walls, open porch, locked doors, arms and rear wing with three detail levels, collision, rain shelter, the ground cut, the block and floor hooks and a safe swap of the old block."
  },
  {
    "title": "Build the lawn, walks, signs and Hemlock Street side",
    "goal": "Finish the front walk, planting, outside stair, sign wall, outreach pole and side approach, and keep the student housing around the site visible."
  },
  {
    "title": "Build the entrance hall, nave and sanctuary",
    "goal": "Finish the level floor, 722 seats, ribbed ceiling, altar platform and furnishings, with unknown rooms closed."
  },
  {
    "title": "Open the church on its schedule and finish the site",
    "goal": "Add the crowd source and side lobby hours, connect doors, lamps, music, residents, bookings and damage to game time, then pass every full-site detail, performance and coverage check."
  }
]
```

## Acceptance checks

I worked these checks out from code, map data and photographs. I have not run any of them.

**Fields.** Unless a check changes them, use Chrome at 960 by 540, pixel ratio 1, seed 17, sky `Clear`, zero wind and `when` `2026-10-04T15:00:00-04:00`, a Sunday. Wait for `game`, `fonts`, `terrain`, `pose` and this item's adapter. Fixed cameras have a 56° vertical field, and one case holds at most eight. Positive pitch looks down. When a check uses only fixed cameras, the player stands at P4. A player pose inside the church works only from milestone 4, because the harness rejects a blocked pose. `when` must be a whole minute, and the clock stays there unless the check says that it runs. The clock then moves one second in 60 ticks. The capture harness replaces `performance.now`, so measure time outside it with `?qa`.

| Pose | East | South | Height | Yaw | Pitch |
| --- | --- | --- | --- | --- | --- |
| P1, photograph view | 959.55 | −489.22 | eye 10.85 | 1.0290 | −0.310 |
| P2, wide front | 988.10 | −467.86 | eye 18.46 | 0.9851 | 0.014 |
| P3, wide rear from Hemlock side | 865.36 | −538.30 | eye 24.46 | −1.7406 | 0.157 |
| P4, normal front walk | 945.61 | −483.69 | feet on ground | 0.4912 | −0.100 |
| P5, normal side walk | 900.40 | −515.19 | feet on ground | −1.0560 | 0 |
| P6, interior photograph view | 930.51 | −511.91 | eye F + 1.50 | 0.4912 | −0.141 |
| P7, wide nave | 935.23 | −503.09 | eye F + 1.60 | 0.4912 | −0.041 |
| P8, nave looking back | 925.80 | −520.72 | feet at F | −2.6504 | −0.200 |
| P9, right side | 965.95 | −541.07 | eye 20.46 | 2.0620 | 0.111 |
| P10, at the right front door | 940.70 | −496.26 | feet at F | 0.4912 | 0 |
| P11, hall, inside that door | 939.47 | −498.55 | feet at F | −2.6504 | 0 |
| P12, at the side door | 908.75 | −519.95 | feet on ground | −1.0796 | 0 |
| P13, 74 m from the front | 975.32 | −428.14 | eye 40.00 | 0.4912 | 0.293 |
| P14, 160 m from the front | 1015.89 | −352.31 | eye 40.00 | 0.4912 | 0.141 |
| P15, 400 m from the front | 1129.09 | −140.68 | eye 80.00 | 0.4912 | 0.155 |

P4, P5, P8, P10, P11 and P12 use the normal player camera. P10 is at u = 1.6, v = 2.4, P11 at u = 1.6, v = 5.0 and P12 at u = −15.4, v = 38.36. P13 to P15 are high enough that no mapped building hides the roof point. The farthest pose is 1,141 m from the map centre, inside the 1,300 m circle. P6 has u = 0 and v = 21.0: 940.42 − 0.47168 × 21.0 = 930.51 and −493.39 − 0.88177 × 21.0 = −511.91.

1. **Milestone 1, record.** Query this item in the register. Expect one building, way/43250651, at 240 Hemlock Street, with entrances within 0.25 m of (940.42, −493.40) and (910.01, −520.63). The site frame must turn the first into u = 0, v = 0.01.
2. **Milestone 1, hours.** Pass each time to `status('st-michaels-catholic-church', 'worship', t)`. On Sunday 4 October expect closed at 08:29, open at 08:30, open at 10:30, closed at 12:45, open at 17:45 and closed at 20:45. On Tuesday 6 October expect open at 17:45 and closed at 21:15. On Friday 9 October expect open at 07:30 and closed at 09:45. On Monday 5 October expect the nave closed all day.
3. **Milestone 1, massing.** In review mode, capture P1, P2, P3 and P4 with plain shapes. The roof point, window corners and porch corners in P1 must fall within 1.00 m of the photograph in their own planes. For the edge case, open and close review mode twice and require the old block, walls and ground to return unchanged.
4. **Milestone 2, exterior.** Capture P1, P2, P3, P4 and P9. Compare P1 with the October 2025 photograph. Require the curved roof, forward point, cross, tall window, diagonal boards, stone, three narrow windows, green band and four pillars. P3 and P9 must show both arms, the rear wing and the chimney without open edges. The ridge must be 10.46 + 15.7 = 26.16 m high, within 0.05 m.
5. **Milestone 2, block swap.** Walk around the outline before and after the swap. Require one building, one set of walls and one rigid body each time. Use the adapter to make the last exterior file fail, and require the old 6.34 m grey block to stay complete with every other feature and the map still running. Stand 2 m from the outline and require the swap to wait until the player is 5 m away. Run the swap and its rollback twice and require no `already replaced` error.
6. **Milestone 2, collision edge case.** Walk a 0.30 m radius body between each pillar and the front wall, then along the right side. Require no trap, no pass through stone and no gap below the right wall, where the lowest ground is 8.38 m and F is 10.46 m. The clear strip behind the pillars is 1.95 m. Walk round the chimney and jump under the canopy, and require solid contact at both. Pull both front doors and require them to stay shut. Repeat P2 at 21:00 and require no light at the roof joints. In rain, require a dry porch floor.
7. **Milestone 3, front approach.** Start at P4, facing yaw 0.4912, and hold forward for 900 ticks. The body passes between the two middle pillars, rises from about 9.84 to 10.46 m without a jump, and stops at the solid wall between the door pairs. The walk slope must stay below 6% when averaged over any 2 m. Capture P1, P2 and P4. Require the sign wall, readable gold letters, outreach pole, flower beds and black stair railing.
8. **Milestone 3, Hemlock side.** Capture P5 and P3. The mapped walk must reach the side door with no step above 0.02 m. The car park and its service lane stay clear. For the edge case, repeat P4 and P5 with 0.10 m of snow set through the `surface-weather-layer` adapter, and require clear doors, no snow under the porch and no floating sheet at the outside stair.
9. **Milestone 3, student housing.** Place eight fixed cameras at P4, eye 11.44 m, pitch −0.100, turned in steps of 0.7854 radians from yaw 0.4912. Capture P2, P3 and the normal P4 player view in a second case. Blocks 438272088, 438272087 and 438272086 must each appear in at least one P4 image, and 563363874 in P3. From P4 the new church hides 563363874. The first three have clear lines to their tops from P4 in the map data. Their map records must match the data from before this item.
10. **Milestone 4, sanctuary.** Capture P6, P7 and P8. Compare P6 with the November 2023 photograph. Require the slatted curved ceiling, dark ribs, blue panel, cross and figure, altar, four risers, chair, tabernacle, reading desk, flag, two carved figures, covered piano and green banners. The altar must be 1.65 m wide, within 0.10 m. P8 must show the coloured window and no loft or organ.
11. **Milestone 4, seats and routes.** Count 2 × 365 − 8 = 722 unique seats and four wheelchair places. Unlock the doors in review mode. Sit in one seat with E and stand up again. Move a 0.90 by 1.20 m body from the front walk to all four places. Require no step above 0.02 m and at least 0.85 m of clear width. Walk both side aisles and the centre aisle in each direction without a trap.
12. **Milestone 4, inside edge cases.** Try every closed door. None may open or show an empty room through a crack. Look down at the front left of the nave, at (926.89, −497.49), where the old ground was about 10.6 m and above F, and require no grass through the floor. Use the adapter to hold the interior file for 10 seconds, then return an old revision. The outside stays complete and the old part never appears.
13. **Milestone 5, doors.** Each case starts on the minute with the clock running.
    - Sunday 4 October, P10, `when` 08:29. Press E at tick 3,480, which is 58 × 60 and so 08:29:58, and require refusal. Press E at tick 3,900, which is 65 × 60 and so 08:30:05, and require the door to open.
    - The same day at P10, `when` 10:30. Press E at tick 60 and require the door to open between Masses.
    - The same day at P11, `when` 12:44. At tick 3,900, 12:45:05, require the outside to be locked, then press E and require the inside handle to work.
    - Monday 5 October. At P10, `when` 10:00, require refusal. At P12, `when` 08:59, require refusal at tick 3,480 and an open door at tick 3,900. At P12, `when` 16:29, require refusal at tick 3,900.
14. **Milestone 5, student Mass.** Set 19:10 on Sunday 4 October. Capture P1, P2, P4, P6 and P7. Require a glowing front window, lit porch, quiet piano music, and at least 1 and at most 40 people drawn for the church on desktop, or 20 on the phone setting. Each has a different numeric resident ID and is in `crowd.selected`, so the player can talk to them. The crowd's own limit of 43 or 26 must not rise. In a second case start at 18:39 with the clock running for 3,600 ticks, and require nobody to arrive before 18:40. In a third start at 19:59 and run 12 minutes, 43,200 ticks, and require every seat to be empty at 20:10, tick 39,600. Nobody may appear or vanish in view.
15. **Milestone 5, ownership and damage.** Use the adapter to assign one resident a seat, sit in it before they arrive, and require that resident to choose another. Claim attendance with the adapter's test owner at 19:10, and require the fallback to stop in the same update. Request a booking on Sunday 4 October from 11:30 to 12:30 and require rejection, because the 11:00 Mass lasts until 12:00. Request 14:00 to 15:00 and require success, then reload and require the same booking to remain. Break one pane, leave the area, reload and require the same single hole. Call `evacuate` through the adapter at 19:20 and require every exit to open from inside, all fallback people to leave and no new service that evening.
16. **Milestones 2, 3, 4 and 5, detail comparison.** Milestone 2 uses P1 to P4 and P9. Milestone 3 uses P1 to P5. Milestone 4 uses P6 to P8, and Milestone 5 uses P1 to P9 in two cases, because one case holds eight cameras. Every one of these milestones also uses P13, P14 and P15, which view the front from 74 m, 160 m and 400 m. Capture once with full detail forced by the adapter and once with normal detail. Keep camera, people, light and exposure fixed. In lossless images, coverage must be identical and each colour channel may differ by at most 1 of 255 at every pixel. A reduced level that fails is not used at that distance.
17. **Milestones 2, 3, 4 and 5, performance.** Read triangles, draws and texture memory for each finished group and require the budget table. In Milestone 5, the whole site may use at most 280,000 triangles, 96 draws and 37.748976 MB, with residents and trees reported separately. In `?qa` mode outside the harness, interior preparation may take at most 4 ms in any frame. On Ralph, the median frame time over 600 frames at P2 may be at most 2.0 ms above the baseline that milestone 2 recorded there with the old block. P7 has no baseline, so from milestone 4 its median must be at most 16.7 ms, one frame at 60 per second. The 2.0 ms and 600 frames are chosen. When `performance-budget` has a calibrated session, also report its laptop and phone results.
18. **Milestone 5, final coverage.** Record one continuous walk from University Avenue into the church, out again, past the sign, around to Hemlock Street and to the car park. Require solid walls, correct labels and no visible loading. List every closed room and inferred part. Two clean builds must give identical manifests.

A milestone is complete only when every check that names it passes.

## Out of scope

- Conversation, prayer choices, regular attendance and personal faith. They belong to `worship-and-congregations` and `social-religious-services`.
- Wedding, funeral and holiday stories. This item gives them a room, seats and bookings.
- Offices, the parish hall, its kitchen, the lower level and washrooms, until a dated source shows their layout.
- New models for nearby apartments, houses, streets, buses and general trees.
- A changing letter board. The photographs show only the fixed sign wall. `church-and-school-letter-boards` owns changing messages.
- St. Michael's School and other parishes with the same name.
- A bell, organ, choir loft or confessional without evidence.
